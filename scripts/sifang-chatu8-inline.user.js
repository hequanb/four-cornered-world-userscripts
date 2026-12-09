// ==UserScript==
// @name         四方世界 · 智绘姬正文插图适配
// @namespace    four-cornered-world/chatu8-inline-illustration
// @version      1.2.6
// @description  缩放和恢复正文插图，在新楼层延迟渲染时补触发智绘姬的自动生图。
// @match        https://play.four-cornered.world/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const floorSelector = '#chat > .mes[is_user="false"]';
  const buttonSelector = 'button.st-chatu8-image-button[data-request-id], button.image-tag-button[data-request-id]';
  const regenerateSelector = 'button[data-fcw-regenerate-image]';
  const pictureSelector = 'span.st-chatu8-image-span';
  const groupSelector = '.fcw-chatu8-inline-illustration';
  const mediaSelector = '.st-chatu8-image-container > img';
  const relatedSelector = [buttonSelector, pictureSelector, groupSelector, mediaSelector, '.st-chatu8-image-container'].join(', ');

  function setStyle(element, property, value) {
    if (element.style.getPropertyValue(property) !== value || element.style.getPropertyPriority(property) !== 'important') {
      element.style.setProperty(property, value, 'important');
    }
  }

  function fit(span) {
    const images = [...span.querySelectorAll(mediaSelector)];
    if (!images.length) return false;

    setStyle(span, 'display', 'block');
    setStyle(span, 'max-width', '100%');
    for (const image of images) {
      const frame = image.parentElement;
      setStyle(frame, 'box-sizing', 'border-box');
      setStyle(frame, 'max-width', '100%');
      setStyle(frame, 'min-height', '0px');
      setStyle(image, 'box-sizing', 'border-box');
      setStyle(image, 'max-width', '100%');
      setStyle(image, 'height', 'auto');
      setStyle(image, 'object-fit', 'contain');
    }
    return true;
  }

  function indexById(elements) {
    const matches = new Map();
    for (const element of elements) {
      const id = element.dataset.requestId;
      if (!id) continue;
      if (!matches.has(id)) matches.set(id, []);
      matches.get(id).push(element);
    }
    return matches;
  }

  function syncFloor(floor) {
    for (const group of floor.querySelectorAll(groupSelector)) {
      if (!group.querySelector(buttonSelector)) group.replaceWith(...group.childNodes);
    }

    const spans = [...floor.querySelectorAll(pictureSelector)];
    const imagesById = indexById(spans);
    const buttonsById = indexById(floor.querySelectorAll(buttonSelector));

    for (const span of spans) {
      if (!fit(span)) continue;
      const id = span.dataset.requestId;
      const image = span.querySelector(mediaSelector);
      const details = recoveredPrompts.get(image);
      const exactButtons = buttonsById.get(id);
      const matchingButtons = exactButtons || (details ? elementsFor(buttonsById, details.candidate.ids) : []);
      const previous = span.previousElementSibling;
      const button = matchingButtons.includes(previous)
        ? previous
        : matchingButtons.length === 1 && imagesById.get(id)?.length === 1
          ? matchingButtons[0]
          : null;

      if (details) {
        const regenerate = span.querySelector(regenerateSelector);
        if (matchingButtons.length) regenerate?.remove();
        else if (!regenerate) span.prepend(createRegenerateButton(image, details));
      }

      if (!button || !button.closest('.mes_text') || span.contains(button)) continue;
      if (button.parentElement.matches(groupSelector)) {
        if (span.previousElementSibling !== button) button.after(span);
        continue;
      }

      // 四方为每个顶层节点单独定位。共用按钮所在的节点，让成图沿用已匹配的正文锚点。
      const group = floor.ownerDocument.createElement('span');
      group.className = groupSelector.slice(1);
      setStyle(group, 'display', 'block');
      setStyle(group, 'max-width', '100%');
      setStyle(group, 'box-sizing', 'border-box');
      button.before(group);
      group.append(button, span);
    }
  }

  const checked = new WeakMap();
  const metadataReads = new WeakMap();
  const recoveredPrompts = new WeakMap();
  const pendingRegenerations = new Map();
  const regeneratePrefix = 'fcw-chatu8-regenerate-';
  const imageResponseEvent = 'generate-image-response';

  const recoveryDbName = 'fcw-chatu8-inline-illustrations';
  const recoveryStore = 'images';
  let recoveryConnection;

  function recoveryDb() {
    recoveryConnection ||= new Promise((resolve, reject) => {
      // 顶层页面使用浏览器的 IndexedDB，酒馆插件房间使用四方代理的 IndexedDB。
      const open = window.indexedDB.open(recoveryDbName, 1);
      open.onupgradeneeded = () => open.result.createObjectStore(recoveryStore);
      open.onsuccess = () => {
        const db = open.result;
        db.onversionchange = () => {
          db.close();
          recoveryConnection = undefined;
        };
        resolve(db);
      };
      open.onerror = () => reject(open.error);
    }).catch(error => {
      recoveryConnection = undefined;
      throw error;
    });
    return recoveryConnection;
  }

  async function withRecoveryStore(mode, run) {
    const db = await recoveryDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(recoveryStore, mode);
      const result = run(tx.objectStore(recoveryStore));
      tx.oncomplete = () => resolve(result?.result);
      tx.onabort = () => reject(tx.error);
    });
  }

  async function recoveryKey(tag) {
    const digest = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(tag));
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function imageBlob(value) {
    const header = /^data:[^,;]*;base64,/i.exec(value);
    if (!header) return null;
    let bytes;
    try {
      bytes = Uint8Array.from(atob(value.slice(header[0].length)), char => char.charCodeAt(0));
    } catch {
      return null;
    }
    const mime = imageMime(bytes);
    return mime ? new Blob([bytes], { type: mime }) : null;
  }

  async function preserveResponse(candidate, blob) {
    const key = await recoveryKey(candidate.key);
    await withRecoveryStore('readwrite', store => store.put(blob, key));
  }

  async function importRecovery(file) {
    const pack = JSON.parse(await file.text());
    if (pack?.format !== 'fcw-chatu8-inline-recovery-v1' || !Array.isArray(pack.images)
      || !pack.images.length) throw new Error('无法识别这个插图恢复包。');

    const images = new Map();
    for (const entry of pack.images) {
      if (!entry || !/^[a-f0-9]{64}$/.test(entry.key) || typeof entry.data !== 'string' || images.has(entry.key)) {
        throw new Error('恢复包包含无效或重复的图片记录。');
      }
      const blob = imageBlob(entry.data);
      if (!blob) throw new Error('恢复包包含无效或重复的图片记录。');
      images.set(entry.key, blob);
    }
    await withRecoveryStore('readwrite', store => {
      for (const [key, blob] of images) store.put(blob, key);
    });
    return images.size;
  }

  function galleryRead(room, key) {
    return new Promise((resolve, reject) => {
      const open = room.indexedDB.open('chatu8_gallery');
      open.onupgradeneeded = () => open.transaction.abort();
      open.onerror = () => resolve(undefined);
      open.onsuccess = () => {
        const db = open.result;
        try {
          const tx = db.transaction('tupianhuancun', 'readonly');
          const get = tx.objectStore('tupianhuancun').get(key);
          get.onsuccess = () => { db.close(); resolve(get.result); };
          get.onerror = () => { db.close(); resolve(undefined); };
        } catch (error) {
          db.close();
          reject(error);
        }
      };
    });
  }

  function imageMime(bytes) {
    const starts = prefix => prefix.every((byte, index) => bytes[index] === byte);
    const label = offset => String.fromCharCode(...bytes.subarray(offset, offset + 4));
    if (starts([137, 80, 78, 71, 13, 10, 26, 10])) return 'image/png';
    if (starts([255, 216, 255])) return 'image/jpeg';
    if (label(0) === 'RIFF' && label(8) === 'WEBP') return 'image/webp';
    if (label(0) === 'GIF8') return 'image/gif';
    if (label(4) === 'ftyp' && ['avif', 'avis'].includes(label(8))) return 'image/avif';
    return '';
  }

  async function cachedImage(room, md5, settings) {
    let metadata = metadataReads.get(room);
    if (!metadata) {
      metadata = galleryRead(room, 'tupianshuju').then(record => JSON.parse(record?.shuju || '{}'))
        .finally(() => metadataReads.delete(room));
      metadataReads.set(room, metadata);
    }
    const entry = (await metadata)[md5];
    if (!entry?.images?.length) return null;
    const images = [...entry.images].sort((a, b) => (a.date || 0) - (b.date || 0));
    const index = Number.isInteger(entry.index) ? Math.min(Math.max(entry.index, 0), images.length - 1) : 0;
    const image = images[index];
    if (image.isVideo || !image.uuid) return null;
    const record = await galleryRead(room, image.uuid);
    if (!(record?.data?.byteLength > 0)) return null;
    // 直连 ComfyUI 会以通用的 image 记录格式，从文件头识别实际类型。
    const mime = imageMime(new Uint8Array(record.data, 0, Math.min(record.data.byteLength, 18)));
    if (!mime) return null;
    const change = settings?.jiuguanStorage?.[md5]?.change || entry.change;
    return { blob: new Blob([record.data], { type: mime }), change };
  }

  function normalizeTag(value) {
    return value.trim().replace(/[\r\n]/g, '').replaceAll('《', '<').replaceAll('》', '>')
      .replaceAll('，', ',').replaceAll('；', ';').replaceAll('：', ':');
  }

  function requestIdFor(tag) {
    let hash = 0;
    for (let index = 0; index < tag.length; index++) {
      hash = (Math.imul(hash, 31) + tag.charCodeAt(index)) | 0;
    }
    return 'chatu8-id-' + Math.abs(hash).toString(36);
  }

  function illustrationCandidate(tag, placement = {}, buttonId) {
    const layout = /^\{\s*"summary"\s*:/.test(tag);
    const requestTag = tag.startsWith('{') && tag.includes('"bbox_format"')
      ? tag.replace(/"bbox_coord_space"(\s*:\s*)"abs_centralized"/, '"bboxcoordspace"$1"abscentralized"')
        .replace(/"bbox_format"(?=\s*:)/, '"bboxformat"')
      : tag;
    // 保存后的 MOSS JSON 可含双反斜杠，实际生图请求和图库键用单反斜杠。
    const forGallery = value => layout ? value.replace(/\\\\(?=[()])/g, '\\') : value;
    const key = forGallery(requestTag);
    const tags = [...new Set([key, requestTag, forGallery(tag), tag])];
    const ids = new Set(tags.map(requestIdFor));
    if (buttonId) ids.add(buttonId);
    return { ...placement, key, tags, ids };
  }

  function elementsFor(index, ids) {
    return [...ids].flatMap(id => index.get(id) || []);
  }

  function rawMarkers(raw, settings) {
    const escape = value => value.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&');
    const start = settings.startTag || 'image###';
    const end = settings.endTag || '###';
    return [...raw.matchAll(new RegExp(escape(start) + '([\\s\\S]*?)' + escape(end), 'g'))]
      .map(match => {
        const tag = normalizeTag(match[1]);
        const open = raw.lastIndexOf('<image>', match.index);
        const close = raw.indexOf('</image>', match.index + match[0].length);
        const wrapped = open >= 0 && open > raw.lastIndexOf('</image>', match.index)
          && close >= 0 && !raw.slice(open + 7, close).includes('<image>');
        return {
          tag,
          marker: match[0],
          wrapper: wrapped ? raw.slice(open, close + 8) : '',
          before: raw.slice(0, wrapped ? open : match.index).trimEnd().split(/\r?\n/).at(-1).slice(-100),
        };
      })
      .filter(marker => marker.tag && !marker.tag.includes('{{'));
  }

  function uniqueTextRange(text, needle, after = false) {
    if (!needle) return null;
    let match;
    for (const node of text.childNodes) {
      if (node.nodeType !== 3) continue;
      const index = node.data.indexOf(needle);
      if (index < 0) continue;
      if (match || node.data.indexOf(needle, index + 1) >= 0) return null;
      match = { node, index };
    }
    if (!match) return null;
    const range = text.ownerDocument.createRange();
    const end = match.index + needle.length;
    range.setStart(match.node, after ? end : match.index);
    range.setEnd(match.node, end);
    return range;
  }

  function anchoredRange(text, raw, needle) {
    if (!needle || needle.length < 12) return null;
    const index = raw.indexOf(needle);
    if (index < 0 || index !== raw.lastIndexOf(needle)) return null;
    return uniqueTextRange(text, needle, true);
  }

  function archivedMarkers(context, raw) {
    const groups = context.chatMetadata?.['st-chatu8']?.data?.image_groups;
    if (!groups || typeof groups !== 'object' || Array.isArray(groups)) return [];
    // 智绘姬找不到 chat[mesid] 时会用正文片段在本聊天的元数据里保存生图锚点。
    return Object.entries(groups).flatMap(([key, entries]) =>
      key.length >= 12 && raw.includes(key) && Array.isArray(entries) ? entries : []);
  }

  function addSavedCandidates(candidates, saved, raw, settings) {
    for (const image of saved) {
      if (typeof image?.tag !== 'string' || typeof image?.regex !== 'string') continue;
      const tag = rawMarkers(image.tag, settings)[0]?.tag || normalizeTag(image.tag);
      const before = image.regex.trim().slice(-100);
      if (!tag || tag.includes('{{') || before.length < 12 || !raw.includes(before)) continue;

      const candidate = illustrationCandidate(tag, { before });
      const existing = candidates.get(candidate.key);
      if (!candidates.has(candidate.key)) {
        candidates.set(candidate.key, candidate);
      } else if (existing) {
        for (const id of candidate.ids) existing.ids.add(id);
        for (const value of candidate.tags) {
          if (!existing.tags.includes(value)) existing.tags.push(value);
        }
        existing.savedBefore ||= before;
      }
    }
  }

  function showRecoveredImage(image, blob) {
    const url = window.URL.createObjectURL(blob);
    recoveredImages.set(url, image);
    image.src = url;
  }

  function createRegenerateButton(image, details) {
    const button = image.ownerDocument.createElement('button');
    button.type = 'button';
    button.dataset.fcwRegenerateImage = '';
    button.style.marginBlockEnd = '0.35em';
    button.textContent = '重跑图片';
    button.title = '用原来的提示词重新生成这张图';
    button.addEventListener('click', () => regenerateImage(image, button, details));
    return button;
  }

  function regenerateImage(image, button, details) {
    if (button.disabled || !image.isConnected) return;
    const room = image.ownerDocument.defaultView;
    const context = room?.SillyTavern?.getContext?.();
    const bus = context?.eventSource;
    const settings = context?.extensionSettings?.['st-chatu8'];
    if (!bus?.emit || !settings) {
      button.textContent = '智绘姬未就绪，点此重试';
      return;
    }
    const { candidate, prompt } = details;
    if ([...pendingRegenerations.values()].some(task => task.prompt === prompt)) return;
    const id = regeneratePrefix + window.crypto.randomUUID();
    const change = details.change || prompt;
    const resolution = /,?\s*(\d{2,4})x(\d{2,4})(?=[;\s]|$)/i;
    const size = String(settings.aiAutonomousResolution) === 'false'
      ? null
      : resolution.exec(change) || resolution.exec(prompt);

    button.disabled = true;
    button.textContent = '重跑中…';
    const clear = () => {
      clearTimeout(timer);
      pendingRegenerations.delete(id);
      button.disabled = false;
      button.textContent = '重跑图片';
    };
    const fail = error => {
      clear();
      if (!button.isConnected) return;
      button.title = String(error || '智绘姬没有返回可显示的图片');
      button.textContent = '重跑失败，点此重试';
    };
    const timer = setTimeout(() => fail('等待智绘姬返回图片超时'), 10 * 60 * 1000);
    pendingRegenerations.set(id, {
      prompt,
      clear,
      finish(response) {
        const blob = response?.success && !response.isVideo && typeof response.imageData === 'string'
          && imageBlob(response.imageData);
        if (!blob) return fail(response?.error);
        clear();
        if (typeof response.change === 'string' && response.change) details.change = response.change;
        preserveResponse(candidate, blob).catch(error => console.warn('[四方正文插图] 保存失败', error));
        if (!image.isConnected || !button.isConnected) return;
        button.title = '用原来的提示词重新生成这张图';
        showRecoveredImage(image, blob);
        scheduleImageCleanup();
      },
    });
    Promise.resolve().then(() => {
      if (!pendingRegenerations.has(id) || !image.isConnected || !button.isConnected) {
        clear();
        return;
      }
      return bus.emit('generate-image-request', {
        id, prompt, change, activeMode: 'image', isVideo: false,
        width: size?.[1] || null, height: size?.[2] || null,
      });
    }).catch(error => {
      if (pendingRegenerations.has(id)) fail(error?.message);
    });
  }

  function mountRecovered(floor, text, raw, candidate, blob, details = {}) {
    if (!floor.isConnected || !text.isConnected || (text.dataset.raw || '') !== raw) return;
    const spans = elementsFor(indexById(floor.querySelectorAll(pictureSelector)), candidate.ids);
    const buttons = elementsFor(indexById(floor.querySelectorAll(buttonSelector)), candidate.ids);
    if (spans.length > 1 || buttons.length > 1 || spans[0]?.querySelector('img, video')) return;

    const doc = floor.ownerDocument;
    const span = spans[0] || doc.createElement('span');
    if (!spans.length) {
      span.className = 'st-chatu8-image-span';
      span.dataset.requestId = buttons[0]?.dataset.requestId || requestIdFor(candidate.key);
      if (buttons[0]) {
        buttons[0].after(span);
      } else {
        const range = uniqueTextRange(text, candidate.wrapper) || uniqueTextRange(text, candidate.marker)
          || anchoredRange(text, raw, candidate.before) || anchoredRange(text, raw, candidate.savedBefore);
        if (!range) return;
        range.deleteContents();
        range.insertNode(span);
      }
    }
    const frame = doc.createElement('div');
    frame.className = 'st-chatu8-image-container';
    const image = doc.createElement('img');
    image.alt = '智绘姬正文插图';
    recoveredPrompts.set(image, { candidate, prompt: candidate.key, ...details });
    showRecoveredImage(image, blob);
    frame.append(image);
    span.replaceChildren(frame);
    syncFloor(floor);
  }

  function recoverFloor(room, floor, response, retry = false) {
    const text = floor.querySelector(':scope > .mes_block > .mes_text');
    const context = room?.SillyTavern?.getContext?.();
    const settings = context?.extensionSettings?.['st-chatu8'];
    const crypto = room?.stChatu8CryptoJS || room?.CryptoJS;
    if (!text || !settings) return;
    const raw = text.dataset.raw || '';
    const candidates = new Map();
    for (const marker of rawMarkers(raw, settings)) {
      const candidate = illustrationCandidate(marker.tag, marker);
      candidates.set(candidate.key, candidates.has(candidate.key) ? null : candidate);
    }
    const message = context.chat?.[Number(floor.getAttribute('mesid'))];
    const saved = message?.extra?.images?.[message.swipe_id ?? 0];
    if (Array.isArray(saved)) addSavedCandidates(candidates, saved, raw, settings);
    addSavedCandidates(candidates, archivedMarkers(context, raw), raw, settings);
    const buttons = indexById(floor.querySelectorAll(buttonSelector));
    for (const list of buttons.values()) {
      for (const button of list) {
        const tag = normalizeTag(button.dataset.link || '');
        if (!tag) continue;
        const candidate = illustrationCandidate(tag, {}, button.dataset.requestId);
        const existing = candidates.get(candidate.key);
        if (existing) {
          for (const id of candidate.ids) existing.ids.add(id);
          for (const value of candidate.tags) {
            if (!existing.tags.includes(value)) existing.tags.push(value);
          }
        } else if (!candidates.has(candidate.key)) {
          candidates.set(candidate.key, candidate);
        }
      }
    }
    const spans = indexById(floor.querySelectorAll(pictureSelector));
    const targets = [...candidates.values()].filter(Boolean);
    if (!response) {
      const placements = targets.map(({ key, tags, ids, before, savedBefore }) => [
        key, tags, before, savedBefore, elementsFor(buttons, ids).length,
        elementsFor(spans, ids).filter(span => span.querySelector('img, video')).length,
      ]);
      const signature = raw + '\u0000' + JSON.stringify(placements);
      if (!retry && checked.get(text) === signature) return;
      checked.set(text, signature);
    }
    for (const candidate of targets) {
      if (response) {
        if (!candidate.ids.has(response.id)) continue;
        if (elementsFor(buttons, candidate.ids).length > 1 || targets.filter(target => target.ids.has(response.id)).length !== 1) continue;
        const blob = imageBlob(response.imageData);
        if (!blob) continue;
        preserveResponse(candidate, blob).catch(error => console.warn('[四方正文插图] 保存失败', error));
        mountRecovered(floor, text, raw, candidate, blob, {
          change: typeof response.change === 'string' ? response.change : '',
        });
        continue;
      }
      if (elementsFor(spans, candidate.ids).some(span => span.querySelector('img, video'))) continue;
      restoreFromCache(room, crypto, floor, text, raw, candidate, settings).catch(error => console.warn('[四方正文插图] 读取失败', error));
    }
  }

  async function restoreFromCache(room, crypto, floor, text, raw, candidate, settings) {
    if (crypto?.MD5) {
      for (const tag of candidate.tags) {
        const cached = await cachedImage(room, crypto.MD5(tag).toString(), settings).catch(() => null);
        if (!cached) continue;
        mountRecovered(floor, text, raw, candidate, cached.blob, {
          prompt: tag,
          change: typeof cached.change === 'string' ? cached.change : '',
        });
        return true;
      }
    }
    // 旧版已导入或持久化的图片仍以原来的标签保存。
    for (const tag of candidate.tags) {
      const key = await recoveryKey(tag);
      const blob = await withRecoveryStore('readonly', store => store.get(key));
      if (!(blob instanceof Blob) || !blob.size) continue;
      mountRecovered(floor, text, raw, candidate, blob);
      return true;
    }
    return false;
  }

  function watchAutomaticImages(roomWindow, chat) {
    const pendingFloors = new Map();
    const requestedByMessage = new WeakMap();
    const readySince = new WeakMap();
    let timer;
    let running = false;
    let scanAgain = false;
    let closed = false;

    const contextNow = () => roomWindow.SillyTavern?.getContext?.();
    const settingsOf = context => context?.extensionSettings?.['st-chatu8'];
    const enabled = settings => String(settings?.scriptEnabled) === 'true'
      && String(settings?.zidongdianji) === 'true';
    const swipeOf = message => Number(message.swipe_id ?? 0);
    const requestKey = (message, id) => swipeOf(message) + ':' + id;

    function rememberRequest(index, id) {
      const message = contextNow()?.chat?.[index];
      if (!message) return;
      if (!requestedByMessage.has(message)) requestedByMessage.set(message, new Set());
      requestedByMessage.get(message).add(requestKey(message, id));
    }

    function onRequest(request) {
      if (typeof request?.id !== 'string') return;
      // 记下智绘姬已接手的按钮。正文重绘后，新按钮可能不再带 loading 标志。
      const selector = `button.st-chatu8-image-button[data-loading][data-request-id="${CSS.escape(request.id)}"]`;
      for (const button of chat.querySelectorAll(selector)) {
        const floor = button.closest(floorSelector);
        if (floor) rememberRequest(Number(floor.getAttribute('mesid')), request.id);
      }
    }

    function onMessage(index) {
      const context = contextNow();
      const message = context?.chat?.[index];
      if (!Number.isInteger(index) || index < 0 || !message?.mes || message.is_user || message.is_system
        || !enabled(settingsOf(context))) return;
      pendingFloors.set(index, { chatId: context.chatId, message, swipe: swipeOf(message) });
      schedule();
    }

    function isCurrent(context, index, pending) {
      return context?.chatId === pending.chatId && context?.chat?.[index] === pending.message
        && swipeOf(pending.message) === pending.swipe;
    }

    function nativeWindowIsOpen() {
      const start = Number(roomWindow.zidongdianjiStartTime);
      return roomWindow.zidongdianji === true && start > 0 && Date.now() - start < 15000;
    }

    function eligible(text, pending, button) {
      const id = button.dataset.requestId;
      return button.isConnected && button.closest('.mes_text') === text && button.dataset.activeMode === 'image'
        && !!button.dataset.link && !button.disabled && button.style.display !== 'none'
        && !button.hasAttribute('data-loading') && button.dataset.autoClickHandled !== 'true'
        && !requestedByMessage.get(pending.message)?.has(requestKey(pending.message, id))
        && !text.querySelector(`span.st-chatu8-image-span[data-request-id="${CSS.escape(id)}"] :is(img, video, .st-chatu8-video-fallback)`);
    }

    async function run() {
      timer = undefined;
      if (closed || running || document.hidden || !chat.isConnected) return;
      const context = contextNow();
      const settings = settingsOf(context);
      let retryIn = Infinity;
      running = true;
      try {
        for (const [index, pending] of pendingFloors) {
          if (!isCurrent(context, index, pending)) {
            pendingFloors.delete(index);
            continue;
          }
          if (!enabled(settings)) continue;
          const floor = chat.querySelector(`:scope > .mes[is_user="false"][mesid="${index}"]`);
          const text = floor?.querySelector(':scope > .mes_block > .mes_text');
          const raw = text?.dataset.raw;
          if (!raw || raw !== pending.message.mes) continue;

          for (const button of text.querySelectorAll(buttonSelector)) {
            if (!eligible(text, pending, button)) continue;
            if (!readySince.has(button)) readySince.set(button, Date.now());
            const wait = Math.max(400 - (Date.now() - readySince.get(button)), nativeWindowIsOpen() ? 250 : 0);
            if (wait > 0) {
              retryIn = Math.min(wait, retryIn);
              continue;
            }
            const candidate = illustrationCandidate(normalizeTag(button.dataset.link), {}, button.dataset.requestId);
            const crypto = roomWindow.stChatu8CryptoJS || roomWindow.CryptoJS;
            if (await restoreFromCache(roomWindow, crypto, floor, text, raw, candidate, settings).catch(() => false)) continue;

            // 查缓存期间四方可能重绘或切换存档，智绘姬也可能已经启动请求。
            const current = contextNow();
            if (closed || document.hidden || !isCurrent(current, index, pending) || raw !== text.dataset.raw
              || raw !== pending.message.mes || !enabled(settingsOf(current)) || !eligible(text, pending, button)) continue;
            if (nativeWindowIsOpen()) {
              retryIn = Math.min(250, retryIn);
              continue;
            }
            rememberRequest(index, button.dataset.requestId);
            button.dataset.autoClickHandled = 'true';
            button.click();
            console.info(`[四方正文插图] 第 ${index} 楼补触发自动生图`, button.dataset.requestId);
            retryIn = Math.max(100, Math.min(500, Number(settings.imageGenInterval) || 300));
            return;
          }
        }
      } finally {
        running = false;
        if (scanAgain || Number.isFinite(retryIn)) {
          scanAgain = false;
          schedule(Number.isFinite(retryIn) ? retryIn : 0);
        }
      }
    }

    function schedule(delay = 0) {
      if (closed || !pendingFloors.size || document.hidden || timer !== undefined) return;
      if (running) {
        scanAgain = true;
        return;
      }
      timer = setTimeout(() => {
        run().catch(error => console.warn('[四方正文插图] 自动生图补触发失败', error));
      }, delay);
    }

    function resume() {
      schedule();
    }
    document.addEventListener('visibilitychange', resume);
    return { onMessage, onRequest, schedule, close() {
      document.removeEventListener('visibilitychange', resume);
      closed = true;
      clearTimeout(timer);
    } };
  }

  function touchesIllustration(record) {
    if (record.target.nodeType === 1 && record.target.closest(relatedSelector)) return true;
    return [...record.addedNodes, ...record.removedNodes].some(node =>
      node.nodeType === 1 && (node.matches(relatedSelector) || node.querySelector(relatedSelector)),
    );
  }

  let roomFrame;
  let roomObserver;
  let unbindResponses;
  let unbindShortcut;
  let refreshImages;
  const recoveredImages = new Map();
  let imageCleanupTimer;

  function scheduleImageCleanup() {
    if (imageCleanupTimer !== undefined || !recoveredImages.size) return;
    // 楼层 DOM 先变，外层镜像随后更新。保留仍在显示的引用。
    imageCleanupTimer = setTimeout(cleanupRecoveredImages, 1500);
  }

  function cleanupRecoveredImages() {
    imageCleanupTimer = undefined;
    const room = roomFrame?.contentDocument;
    const removed = [...recoveredImages].filter(([url, image]) =>
      image.ownerDocument !== room || !image.isConnected || image.getAttribute('src') !== url);
    if (!removed.length) return;

    const visibleUrls = new Set();
    const collect = root => {
      for (const image of root.querySelectorAll('img[src^="blob:"]')) visibleUrls.add(image.getAttribute('src'));
    };
    collect(document);
    if (room) collect(room);
    for (const part of document.querySelectorAll('[data-tv-part]')) {
      if (part.shadowRoot) collect(part.shadowRoot);
    }
    let stillDisplayed = false;
    for (const [url] of removed) {
      if (visibleUrls.has(url)) {
        stillDisplayed = true;
        continue;
      }
      window.URL.revokeObjectURL(url);
      recoveredImages.delete(url);
    }
    if (stillDisplayed) scheduleImageCleanup();
  }

  function openRecoveryPicker(event) {
    if (event.code !== 'KeyI' || !event.ctrlKey || !event.altKey || event.shiftKey || event.metaKey || event.repeat) return;
    event.preventDefault();
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      try {
        const count = await importRecovery(file);
        refreshImages?.();
        window.alert(`已导入 ${count} 张原图。打开对应历史楼层即可查看。`);
      } catch (error) {
        window.alert('导入插图失败。' + (error?.message || String(error)));
      }
    }, { once: true });
    input.click();
  }

  window.addEventListener('keydown', openRecoveryPicker, true);
  function observeRoom() {
    scheduleImageCleanup();
    roomObserver?.disconnect();
    unbindResponses?.();
    unbindResponses = undefined;
    unbindShortcut?.();
    unbindShortcut = undefined;
    refreshImages = undefined;
    const room = roomFrame?.contentDocument;
    const window = roomFrame?.contentWindow;
    if (!room || !window) return;
    window.addEventListener('keydown', openRecoveryPicker, true);
    unbindShortcut = () => window.removeEventListener('keydown', openRecoveryPicker, true);

    function watchChat() {
      const chat = room.getElementById('chat');
      if (!chat) return false;
      roomObserver?.disconnect();
      const auto = watchAutomaticImages(window, chat);
      let unbindBus;
      unbindResponses = () => {
        auto.close();
        unbindBus?.();
        for (const task of pendingRegenerations.values()) task.clear();
      };

      function bindResponses() {
        if (unbindBus) return;
        const bus = window.SillyTavern?.getContext?.()?.eventSource;
        if (!bus?.on || !bus?.removeListener) return;
        const onResponse = response => {
          if (typeof response?.id === 'string' && response.id.startsWith(regeneratePrefix)) {
            pendingRegenerations.get(response.id)?.finish(response);
            return;
          }
          if (!response?.success || response.isVideo || typeof response.imageData !== 'string') return;
          for (const floor of chat.querySelectorAll(floorSelector)) recoverFloor(window, floor, response);
        };
        bus.on(imageResponseEvent, onResponse);
        bus.on('message_received', auto.onMessage);
        if (bus.makeFirst) bus.makeFirst('generate-image-request', auto.onRequest);
        else bus.on('generate-image-request', auto.onRequest);
        unbindBus = () => {
          bus.removeListener(imageResponseEvent, onResponse);
          bus.removeListener('message_received', auto.onMessage);
          bus.removeListener('generate-image-request', auto.onRequest);
        };
      }

      function update(floor) {
        bindResponses();
        syncFloor(floor);
        recoverFloor(window, floor);
      }

      roomObserver = new MutationObserver(records => {
        if (records.some(record => record.removedNodes.length || record.attributeName === 'src')) scheduleImageCleanup();
        const floors = new Set();
        for (const record of records) {
          if (record.target === chat) {
            for (const node of record.addedNodes) {
              if (node.nodeType === 1 && node.matches(floorSelector)) floors.add(node);
            }
            continue;
          }
          if (!touchesIllustration(record) && !(record.target.nodeType === 1 && record.target.matches('.mes_text, .mes_block'))) continue;
          const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
          const floor = target?.closest(floorSelector);
          if (floor) floors.add(floor);
        }
        for (const floor of floors) update(floor);
        if (floors.size) auto.schedule();
      });
      roomObserver.observe(chat, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['src', 'style', 'data-request-id', 'data-link', 'data-raw', 'data-active-mode', 'data-loading'],
      });
      const refresh = () => {
        if (refreshImages !== refresh || !chat.isConnected) return;
        bindResponses();
        for (const floor of chat.querySelectorAll(floorSelector)) recoverFloor(window, floor, undefined, true);
      };
      refreshImages = refresh;
      bindResponses();
      for (const floor of chat.querySelectorAll(floorSelector)) update(floor);
      // 房间先有正文，随后才恢复插件和图库。
      setTimeout(refresh, 600);
      setTimeout(refresh, 2500);
      setTimeout(refresh, 7000);
      return true;
    }

    if (!watchChat()) {
      roomObserver = new MutationObserver(watchChat);
      roomObserver.observe(room, {childList: true, subtree: true});
    }
  }

  function findRoom() {
    const frame = [...document.querySelectorAll('iframe[title="酒馆插件"]')].find(candidate => {
      const url = new URL(candidate.src, location.href);
      return url.origin === location.origin && url.pathname === '/tavern.html';
    });
    if (frame === roomFrame) return;
    roomFrame?.removeEventListener('load', observeRoom);
    roomFrame = frame;
    roomFrame?.addEventListener('load', observeRoom);
    observeRoom();
  }

  new MutationObserver(findRoom).observe(document.body, {childList: true});
  findRoom();
})();
