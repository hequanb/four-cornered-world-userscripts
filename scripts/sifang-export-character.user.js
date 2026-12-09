// ==UserScript==
// @name         四方世界 - 导出人物资料
// @namespace    https://play.four-cornered.world/
// @version      2.6.8
// @description  从四方档案生成智绘姬角色、服装和照片，成图可用于气泡头像
// @match        https://play.four-cornered.world/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const actionsClass = 'fcw-dossier-actions';
  const faceSelector = '.card article.front[aria-label], .card article.petfront[aria-label]';
  const bookSelector = '.card article.book[aria-label]';
  const backNameSelector = '.card .cardback .who .nm';
  const dossierStart = '[四方世界人物档案]';
  const dossierEnd = '[/四方世界人物档案]';
  const defaultRoleId = '默认角色';
  const syncKey = 'fcwCharacterSync';
  const roleFields = {
    英文名称: 'nameEN', 角色特征: 'characterTraits', 五官外貌: 'facialFeatures',
    五官外貌背面: 'facialFeaturesBack', 上半身SFW: 'upperBodySFW',
    上半身SFW背面: 'upperBodySFWBack', 下半身SFW: 'fullBodySFW', 下半身SFW背面: 'fullBodySFWBack',
    上半身NSFW: 'upperBodyNSFW', 上半身NSFW背面: 'upperBodyNSFWBack',
    下半身NSFW: 'fullBodyNSFW', 下半身NSFW背面: 'fullBodyNSFWBack',
    负面: 'negative',
  };
  const outfitFields = { 中文名称: 'nameCN', 英文名称: 'nameEN', 归属人: 'owner', 上半身: 'upperBody', 上半身背面: 'upperBodyBack', 下半身: 'fullBody', 下半身背面: 'fullBodyBack' };
  let syncing = false;
  const plain = (node) => (node?.textContent ?? '').replace(/\r\n?/g, '\n').trim();
  const asText = (value) => typeof value === 'string' ? value.trim() : '';
  const oneLine = (value) => value.replace(/\s+/g, ' ').trim();
  const looksLikeDossier = (value) => /(?:外貌|身份|性格)[*]*\s*[:：]|\[四方世界人物档案\]/.test(value);
  const matchesName = (names, name) => asText(names).split('|').some((alias) => alias.trim() === name);
  const own = (record, key) => Object.hasOwn(record, key) ? record[key] : undefined;
  const isRecord = (value) => !!value && typeof value === 'object' && !Array.isArray(value);
  const enabledId = (entry) => typeof entry === 'string' ? entry : entry?.characterPresetName || entry?.name || entry?.presetName || '';

  function cardSheet(card, leaf) {
    return card.querySelector('.file .leaf.k-' + leaf + '[role="tabpanel"] > .sheet:not(.copy)');
  }

  function rowValue(root, label) {
    const row = [...(root?.querySelectorAll('.typed .row') ?? [])]
      .find((element) => plain(element.querySelector('.k')) === label);
    return plain(row?.querySelector('.v:not(.unknown)'));
  }

  function setOfBlocks(sheet) {
    return new Map([...(sheet?.querySelectorAll('.flow > .blk > h3') ?? [])]
      .map((heading) => [plain(heading), heading.parentElement]));
  }

  function currentNotes(sheet) {
    return [...(sheet?.querySelectorAll('.notes > h3') ?? [])]
      .map((heading) => [plain(heading), plain(heading.nextElementSibling)]);
  }

  function cardName(card) {
    const face = card.querySelector(faceSelector);
    const backName = plain(card.querySelector(backNameSelector));
    const book = card.querySelector(bookSelector);
    return asText(face?.getAttribute('aria-label')) || backName || rowValue(book, '姓名');
  }

  function dossierFields(card) {
    const read = (blocks, title) => plain(blocks.get(title)?.querySelector('p:not(.unknown)'));
    const face = card.querySelector(faceSelector);
    const book = card.querySelector(bookSelector);
    const now = cardSheet(card, 'now');
    if (book) {
      const identity = ['种族', '身份', '阶级', '出身'].map((label) => rowValue(book, label)).filter(Boolean).join(' · ');
      return { appearance: '', identity, personality: '', appearanceSource: '' };
    }
    if (face?.matches('.petfront')) {
      const sheet = cardSheet(card, 'pet');
      const blocks = setOfBlocks(sheet);
      return {
        appearance: read(blocks, '外在'), identity: rowValue(sheet, '品类'),
        personality: read(blocks, '内在'), appearanceSource: '品评',
      };
    }
    if (face?.matches('.foe')) {
      return {
        appearance: read(setOfBlocks(now), '外貌'),
        identity: rowValue(now, '种类') || plain(face.querySelector('.caption .kind')),
        personality: '', appearanceSource: '目击记录',
      };
    }

    const blocks = setOfBlocks(cardSheet(card, 'record'));
    const archiveAppearance = read(blocks, '外貌');
    const notes = new Map(currentNotes(now));
    const liveAppearance = notes.get('外貌') || '';
    const liveClothes = ['衣着', '穿着', '服装', '穿搭'].map((label) => notes.get(label)).find(Boolean);
    const sceneOutfit = liveClothes ? '此刻的衣着：' + liveClothes
      : liveAppearance ? '此刻的外貌（仅从中提取衣着与佩戴的配饰）：' + liveAppearance : '';
    const identity = read(blocks, '身份') || plain(face?.querySelector('.slip-role'));
    const traits = blocks.get('性格');
    const stamps = [...(traits?.querySelectorAll('p .stamp') ?? [])].map(plain).filter(Boolean);
    const personality = stamps.join('、') || plain(traits?.querySelector('p:not(:has(.unknown))'));
    return {
      appearance: archiveAppearance || liveAppearance,
      identity, personality, appearanceSource: archiveAppearance ? '档案' : '此刻', sceneOutfit,
    };
  }

  function settingsText({ appearance, identity, personality }) {
    return [
      '外貌：' + (appearance || '未记录'),
      '身份：' + (identity || '未记录'),
      '性格：' + (personality || '未记录'),
    ].join('\n');
  }

  function copiedDossierText(card) {
    const archive = settingsText(dossierFields(card));
    const now = cardSheet(card, 'now');
    if (!now) return archive;

    const status = [...now.querySelectorAll('.when img.inked[alt]')]
      .map((stamp) => stamp.alt).filter(Boolean).join('、');
    const lines = [
      ['时间', plain(now.querySelector('.when .fig'))],
      ['地点', plain(now.querySelector('.when .at')) || plain(now.querySelector('.print .unpainted .at:not(.none)'))],
      ['状态', status],
      ['心声', plain(now.querySelector('.read blockquote.voice'))],
      ...currentNotes(now),
      ['近况', plain(now.querySelector('.frost > p.unknown'))],
    ].filter(([label, value]) => label && value).map(([label, value]) => label + '：' + value);

    return lines.length ? [archive, '', '【此刻】', ...lines].join('\n') : archive;
  }

  function tavernContext() {
    // Four-Cornered World's room-src/tavern/context.ts exposes the same settings
    // object that plugins import, and schedules the room's normal local save.
    const frame = [...document.querySelectorAll('iframe[title="酒馆插件"]')].find((element) => {
      const url = new URL(element.src, location.href);
      return url.origin === location.origin && url.pathname === '/tavern.html';
    });
    const room = frame?.contentWindow;
    const context = room?.SillyTavern?.getContext?.();
    if (!context || typeof context.saveSettingsDebounced !== 'function') {
      throw new Error('四方插件窗口还未就绪，请先启用智绘姬');
    }
    return { context, room };
  }

  function presetIdFor(presets, name) {
    const id = name === defaultRoleId ? '四方 · ' + name : name;
    const exact = own(presets, id);
    if (isRecord(exact) && (!asText(exact.nameCN) || matchesName(exact.nameCN, name))) return id;

    const candidates = Object.entries(presets).filter(([key, value]) =>
      key !== defaultRoleId && isRecord(value) && matchesName(value.nameCN, name));
    if (candidates.length === 1) return candidates[0][0];
    if (candidates.length > 1 || Object.hasOwn(presets, id)) {
      throw new Error('智绘姬里有同名或冲突的预设，请先确认要保留哪一个');
    }
    return id;
  }

  function mergeDossier(previous, fields) {
    const original = typeof previous === 'string' ? previous : '';
    const lines = original.split(/\r?\n/);
    const begin = lines.indexOf(dossierStart);
    const end = begin < 0 ? -1 : lines.indexOf(dossierEnd, begin + 1);
    const savedFields = end > begin ? lines.slice(begin + 1, end) : [];
    const savedField = (label) => savedFields.find((line) => line.startsWith(label))?.slice(label.length) || '';
    const lastAppearance = savedField('外貌：');
    const lastSource = savedField('外貌来源：') || (lastAppearance ? '档案' : '');
    const isScene = (source) => source === '此刻' || source === '目击记录';
    const incoming = oneLine(fields.appearance);
    const useIncoming = incoming && (!isScene(fields.appearanceSource) || !lastAppearance || isScene(lastSource));
    const appearance = useIncoming ? incoming : lastAppearance;
    const source = useIncoming ? fields.appearanceSource : lastSource;
    const identity = oneLine(fields.identity) || savedField('身份：');
    const personality = oneLine(fields.personality) || savedField('性格：');
    const section = [
      dossierStart,
      '外貌：' + appearance,
      '身份：' + identity,
      '性格：' + personality,
      ...(source ? ['外貌来源：' + source] : []),
      dossierEnd,
    ].join('\n');
    const context = end > begin
      ? [...lines.slice(0, begin), section, ...lines.slice(end + 1)].join('\n')
      : [original.trimEnd(), section].filter(Boolean).join('\n\n');
    return { context, lastAppearance, appearance, identity, personality, source };
  }

  function requestFromPlugin(bus, event, responseEvent, payload, timeout, step) {
    if (!bus || typeof bus.on !== 'function' || typeof bus.removeListener !== 'function' || typeof bus.emit !== 'function') {
      throw new Error('智绘姬的生成接口未就绪');
    }
    return new Promise((resolve, reject) => {
      const id = 'fcw-' + crypto.randomUUID();
      const finish = (callback, result) => {
        clearTimeout(timer);
        bus.removeListener(responseEvent, listener);
        callback(result);
      };
      const listener = (response) => {
        if (response?.id !== id) return;
        if (response.success === false) {
          finish(reject, new Error(step + '：' + (response.error || response.result || '请求失败')));
        } else {
          finish(resolve, response);
        }
      };
      const timer = setTimeout(() => finish(reject, new Error(step + '超时，请检查智绘姬日志')), timeout);
      bus.on(responseEvent, listener);
      Promise.resolve().then(() => bus.emit(event, { ...payload, id })).catch((error) =>
        finish(reject, new Error(step + '：' + (error?.message || error))));
    });
  }

  async function runLlm(bus, type, step, instruction, variables, requiredInputs = []) {
    const channel = 'ch-llm-char-' + type;
    const preset = await requestFromPlugin(bus, channel + '-get-prompt-request', channel + '-get-prompt-response', {}, 10000, step + '配置读取');
    const messages = (Array.isArray(preset.prompt) ? preset.prompt : [])
      .filter((entry) => ['system', 'user', 'assistant'].includes(entry?.role) && typeof entry.content === 'string')
      .map(({ role, content }) => ({
        role,
        content: content.replace(/\{\{\s*(用户需求|当前角色|服装列表|当前服装|正文|上下文|世界书触发|世界书|角色启用列表|通用角色启用列表|通用服装启用列表)\s*\}\}/g,
          (token, key) => key === '用户需求' ? instruction : variables[key] || ''),
      })).filter((entry) => entry.content.trim());
    if (!messages.length || messages[0].role === 'assistant') {
      messages.unshift({ role: 'system', content: '你负责把角色设定转换成可用于生图的角色和服装提示词。' });
    }
    const missing = [instruction, ...requiredInputs].filter((input) => !messages.some((entry) => entry.content.includes(input)));
    if (missing.length) messages.push({ role: 'user', content: missing.join('\n\n') });
    const response = await requestFromPlugin(bus, channel + '-request', channel + '-response', { prompt: messages }, 600000, step);
    if (typeof response.result !== 'string' || !response.result.trim()) throw new Error(step + '返回了空内容');
    return response.result.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '').trim();
  }

  function parseFields(block, labels) {
    const fields = {};
    for (const line of block.split('\n')) {
      const pair = line.match(/^\s*(?:[-*]\s+)?([^:：]+)[:：]\s*(.+)$/);
      const key = pair && own(labels, pair[1].replace(/\*/g, '').trim());
      const value = pair ? asText(pair[2]) : '';
      if (key && value && !/^(?:无|未知|未描述|N\/A|none)$/i.test(value) &&
          !/[<>]/.test(value) && !looksLikeDossier(value) && value.length <= 1000) fields[key] = value;
    }
    return fields;
  }

  function renderFields(tag, fields, labels) {
    return '<' + tag + '>\n' + Object.entries(labels).map(([label, key]) =>
      label + ': ' + oneLine(asText(fields[key]))).join('\n') + '\n</' + tag + '>';
  }

  function llmRoute(settings, type) {
    const route = settings.llm_request_type_configs?.['char_' + type] || {};
    const selectedName = (profiles, name) => {
      const configured = name || '默认';
      const choices = profiles || {};
      if (own(choices, configured)) return configured;
      const fallback = Object.keys(choices)[0];
      return fallback ? fallback + '（回退，原选 ' + configured + '）' : configured + '（未读到预设）';
    };
    return {
      api: selectedName(settings.llm_profiles, route.api_profile),
      preset: selectedName(settings.test_context_profiles, route.context_profile),
    };
  }

  function routeText(label, route) {
    return label + ' · 预设「' + route.preset + '」 · API「' + route.api + '」';
  }

  async function generateRoleFields(bus, name, archive, previous, sceneOutfit, draft) {
    const type = draft ? 'modify' : 'design';
    const step = draft ? '角色/服装修改' : '角色/服装设计';
    const raw = settingsText(archive);
    const labels = { 中文名称: 'nameCN', ...roleFields };
    const currentRole = renderFields('人物', { ...draft?.person, nameCN: name }, labels);
    const currentOutfit = draft ? renderFields('服装', draft.outfit, outfitFields) : '';
    const worldBook = asText(previous?.generationWorldBook);
    const request = [
      '目标角色：' + name,
      '四方原始人物档案：',
      raw,
      draft
        ? '请以「当前角色」「当前服装」给出的设计初稿为基础，逐项对照原始档案。修正冲突，补足有依据的前后视角和穿搭细节，保留一致的初稿设定。'
        : '请把以上设定转成 ' + name + ' 的绘图字段，设计角色和常用服装初稿。保留明确写出的特征，并合理推测缺省的部分。',
      ...(sceneOutfit ? [
        sceneOutfit,
        '以上「此刻」是穿搭参考资料。把明确写出的衣物、穿戴方式和佩戴的配饰写进这次要保存的常用装，并同步到涉及衣着的角色字段。与档案或初稿有冲突的穿搭以此刻为准。沿用仍相容的未提及细节；若没有明确写衣着，就依据原档案和初稿。其余人物设定继续以档案为准。',
      ] : []),
      '角色特征写体型、种族及辨识度高的身体特征。五官外貌写脸、眼睛、头发；前后视角和上下装按需分开。每一项单行，写简洁的英文绘图词；勿粘贴原始资料或输出 Markdown 标题。',
      '按现有预设填写对应的 SFW 和 NSFW 字段，区分上半身、下半身和对应背面。角色专用负面提示词单列在「负面」。',
      '只为这一个角色输出一个 <人物> 块，再输出一个 <服装> 块作为她或他的常用服装。不涉及的字段可留空。',
      renderFields('人物', { nameCN: name }, labels),
      renderFields('服装', { nameCN: name + '·常用装' }, outfitFields),
    ].join('\n\n');
    const response = await runLlm(bus, type, step, request, {
      当前角色: currentRole, 当前服装: currentOutfit,
      正文: raw, 上下文: archive.context, 世界书: worldBook, 世界书触发: worldBook,
    }, draft ? [currentRole, currentOutfit] : []);
    const output = [...response.matchAll(/<角色设计>([\s\S]*?)<\/角色设计>/g)].at(-1)?.[1] ?? response;
    const target = [...output.matchAll(/<人物>([\s\S]*?)<\/人物>/g)]
      .map((match) => parseFields(match[1], { ...labels, 负面提示词: 'negative' }))
      .find((item) => item.nameCN === name);
    if (!target) throw new Error(step + '没有返回「' + name + '」的人物字段');
    const person = { ...draft?.person, ...target };
    if (!person?.characterTraits || !person.facialFeatures) {
      throw new Error(step + '没有返回该角色完整的「角色特征」和「五官外貌」，请检查智绘姬 LLM 日志');
    }
    delete person.nameCN;
    const owner = asText(person.nameEN).toLowerCase();
    const outfits = [...output.matchAll(/<服装>([\s\S]*?)<\/服装>/g)]
      .map((match) => parseFields(match[1], outfitFields));
    const cloth = outfits.find((item) => owner && asText(item.owner).toLowerCase() === owner) ||
      outfits.find((item) => !item.owner || item.nameCN === name + '·常用装') || {};
    const outfit = {
      nameCN: name + '·常用装', nameEN: cloth.nameEN || draft?.outfit.nameEN || '', owner: cloth.owner || person.nameEN || draft?.outfit.owner || '',
      upperBody: cloth.upperBody || draft?.outfit.upperBody || person.upperBodySFW || '',
      upperBodyBack: cloth.upperBodyBack || draft?.outfit.upperBodyBack || person.upperBodySFWBack || '',
      fullBody: cloth.fullBody || draft?.outfit.fullBody || person.fullBodySFW || '',
      fullBodyBack: cloth.fullBodyBack || draft?.outfit.fullBodyBack || person.fullBodySFWBack || '',
    };
    if (!outfit.upperBody && !outfit.fullBody && !outfit.upperBodyBack && !outfit.fullBodyBack) {
      throw new Error(step + '没有返回可用的服装字段，请检查智绘姬 LLM 日志');
    }
    return { person, outfit };
  }

  const photoCompositionNegative = 'character turnaround, reference sheet, model sheet, character sheet, multiple views, side-by-side poses, triptych, diptych, split screen, duplicate character, collage';
  const multiViewPhoto = /三视图|多视图|多角度拼图|三联画|分屏|\b(?:turnaround|(?:reference|model|character|design)\s+sheet|panel\s+layout|triptych|diptych|split[ -]screen|side[ -]by[ -]side|multiple\s+(?:views|angles|panels|poses)|collage)\b/i;
  const cameraViews = /\b((?:three[ -]quarter|3\/4)(?:[ -](?:front|side|rear|back))?|front|side|profile|rear|back)[ -](?:view|angle|perspective|facing)\b/gi;

  function hasConflictingPhotoViews(prompt) {
    if (multiViewPhoto.test(prompt)) return true;
    const cameras = new Set([...prompt.matchAll(cameraViews)].map(([, view]) => view.toLowerCase()
      .replace(/^(?:three[ -]quarter|3\/4).*$/, 'three-quarter')
      .replace(/^rear$/, 'back').replace(/^profile$/, 'side')));
    return cameras.size > 1;
  }

  function linkedOutfitIds(role) {
    const outfits = Array.isArray(role?.outfits) ? role.outfits : [];
    return [...new Set(outfits.filter(id => typeof id === 'string' && id.trim()))];
  }

  async function makePhotoPrompt(bus, settings, role, { framing = 'photo', sceneOutfit = '', outfitId = '' } = {}) {
    const start = asText(settings.startTag) || 'image###';
    const end = asText(settings.endTag) || '###';
    const character = renderFields('人物', role, { 中文名称: 'nameCN', ...roleFields });
    const linkedOutfits = linkedOutfitIds(role);
    const presets = settings.outfitPresets || {};
    if (outfitId && (!linkedOutfits.includes(outfitId) || !isRecord(own(presets, outfitId)))) {
      throw new Error('所选服装已删除或解除关联，请重新选择服装');
    }
    const wardrobe = (outfitId ? [outfitId] : linkedOutfits).map(id => {
      const outfit = own(presets, id);
      return isRecord(outfit)
        ? renderFields('服装', { ...outfit, id }, { 服装名称: 'id', ...outfitFields })
        : '<服装>\n服装名称: ' + oneLine(asText(id)) + '\n(找不到该服装预设)\n</服装>';
    });
    const outfits = '<服装列表>\n' + (wardrobe.join('\n') || '(无服装)') + '\n</服装列表>';
    const currentOutfit = outfitId ? wardrobe[0] : sceneOutfit;
    const instruction = [
      framing === 'standing'
        ? '为 ' + role.nameCN + ' 写一张单人全身立绘的提示词。从头到脚完整入画，头部、鞋和衣摆均不裁切，采用自然站姿。'
        : '为 ' + role.nameCN + ' 写一张单人半身照的提示词。从头到腰入画，让发型、五官和所穿服装的上半身清楚可见。',
      ...(outfitId ? [
        '本图只穿「当前服装」中指定的一套。完整保留该套服装已记录的层次、鞋靴和佩戴的配饰。人物的体型、种族、五官和发型沿用已有设定，人物字段里冲突的旧衣着以本次指定服装替换。',
      ] : sceneOutfit ? [
        '「此刻」资料只用来确定这张图的穿搭。明确写出的衣物、穿戴方式和佩戴的配饰优先于角色和服装列表中的旧描写，组成一套一致的服装。如果此刻只提到一件衣物或配饰，可以沿用相容的现有穿搭。如果完全没提到穿搭，就使用现有服装。体型、种族、五官和发型沿用已有角色设定。',
      ] : []),
      '最终只输出一个画面，角色只出现一次，使用一个固定机位。正面或四分之三视角二选一，背景简洁。禁止三视图、角色设定表、参考拼图、分屏、并排重复人物，以及同时描写不同角度。',
      '只用适合 MOSS 的英文自然语言，先说明单人单画面及镜头，再描述五官、体型和衣装。只输出一条正向提示词，用 ' + start + ' 和 ' + end + ' 包裹。禁止把排除项写进正向提示词。',
    ].join('\n\n');
    const variables = {
      当前角色: character, 服装列表: outfits, 当前服装: currentOutfit,
    };
    const requiredInputs = [character, outfitId ? currentOutfit : outfits, outfitId ? '' : sceneOutfit].filter(Boolean);
    const quote = value => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const wrapped = new RegExp(quote(start) + '([\\s\\S]*?)' + quote(end), 'g');
    for (const correction of ['', '\n\n上次输出的格式或构图不合要求。请只给一条能直接生图的提示词，在正面和四分之三视角中选一种，角色在画面中只出现一次。']) {
      const response = await runLlm(bus, 'display', '角色/服装展示', instruction + correction, variables, requiredInputs);
      const matches = [...response.matchAll(wrapped)];
      const prompt = matches.length === 1 ? matches[0][1].trim() : '';
      if (prompt && !hasConflictingPhotoViews(prompt)) return prompt;
    }
    throw new Error('「角色/服装展示」未返回一条可用的单画面提示词，请检查智绘姬 LLM 日志');
  }

  async function savePhoto(room, roleId, imageData) {
    const data = typeof imageData === 'string' && imageData.match(/^data:(image\/(?:png|jpeg|webp|gif|avif));base64,([A-Za-z0-9+/=\s]+)$/i);
    if (!data) throw new Error('智绘姬没有返回可保存的图片数据');
    const mimeType = data[1].toLowerCase();
    const bytes = Uint8Array.from(atob(data[2]), (value) => value.charCodeAt(0));
    if (!bytes.length) throw new Error('智绘姬返回了空图片');
    const extension = mimeType === 'image/jpeg' ? 'jpg' : mimeType.split('/')[1];
    const fileName = roleId.replace(/[<>:"/\\|?*]/g, '_').slice(0, 65) + '_' + Date.now() + '.' + extension;
    const image = {
      id: 'cfgimg_' + crypto.randomUUID(), kind: 'image', mimeType, fileName, size: bytes.length, description: '',
    };
    await photoStore(room, 'readwrite', (store) => store.add({ ...image, data: bytes.buffer, date: Date.now() }));
    return { image, file: new File([bytes], fileName, { type: mimeType }) };
  }

  function photoStore(room, mode, operation) {
    // This is the media store used by the plugin's role photo viewer.
    return new Promise((resolve, reject) => {
      const open = room.indexedDB.open('chatu8_config_images', 2);
      open.onerror = () => reject(new Error('无法打开智绘姬图片库'));
      open.onupgradeneeded = () => {
        if (mode === 'readonly') {
          open.transaction.abort();
        } else if (!open.result.objectStoreNames.contains('config_images')) {
          open.result.createObjectStore('config_images', { keyPath: 'id' });
        }
      };
      open.onsuccess = () => {
        const db = open.result;
        try {
          const tx = db.transaction('config_images', mode);
          const request = operation(tx.objectStore('config_images'));
          tx.oncomplete = () => { db.close(); resolve(request?.result); };
          tx.onabort = () => { db.close(); reject(tx.error || new Error('智绘姬图片库操作失败')); };
        } catch (error) {
          db.close();
          reject(error);
        }
      };
    });
  }

  function rolePhotoId(preset) {
    if (!preset) return '';
    const media = Array.isArray(preset.photoMedia) ? preset.photoMedia : [];
    const legacy = Array.isArray(preset.photoImageIds) ? preset.photoImageIds : [];
    const ids = [...new Set([...media, ...legacy, preset.photoImageId].map((entry) => {
      if (typeof entry === 'string') return asText(entry);
      return !entry?.kind || entry.kind === 'image' ? asText(entry?.id) : '';
    }).filter(Boolean))];
    if (ids.includes(preset.selectedPhotoId)) return preset.selectedPhotoId;
    return ids[Number.isInteger(preset.selectedPhotoIndex) ? preset.selectedPhotoIndex : 0] || ids.at(-1) || '';
  }

  async function loadRolePhoto(room, preset) {
    const id = rolePhotoId(preset);
    const entry = id && await photoStore(room, 'readonly', (store) => store.get(id)).catch(() => null);
    const record = isRecord(entry?.data) && Object.hasOwn(entry.data, 'data') ? entry.data : entry;
    let data = record?.data;
    const kind = record?.kind || entry?.kind;
    const mimeType = asText(record?.mimeType) || asText(entry?.mimeType) || asText(data?.type) || 'image/png';
    if (!data || (kind && kind !== 'image') || !mimeType.startsWith('image/')) {
      throw new Error('无法读取这个角色的已有照片，请到智绘姬角色页查看');
    }
    if (typeof data === 'string') {
      const base64 = data.startsWith('data:') ? data.slice(data.indexOf(',') + 1) : data;
      try {
        data = Uint8Array.from(atob(base64), (value) => value.charCodeAt(0));
      } catch {
        throw new Error('这个角色的已有照片格式无效，请到智绘姬角色页查看');
      }
    }
    const file = new File([data], record.fileName || entry.fileName || '角色照片', { type: mimeType });
    if (!file.size) throw new Error('这个角色的已有照片为空，请到智绘姬角色页查看');
    return file;
  }

  function updateRolePanel(doc, id, previous, next, enable) {
    if (!doc) return;
    const addOption = (elementId, value) => {
      const select = doc.getElementById(elementId);
      if (select && ![...select.options].some((option) => option.value === value)) {
        const option = doc.createElement('option');
        option.value = value;
        option.textContent = value;
        select.add(option);
      }
      return select;
    };
    const currentRole = addOption('character_preset_id', id);
    addOption('character_enable_selector', id);
    addOption('character_common_selector', id);
    if (currentRole?.value === id) {
      for (const field of Object.values(roleFields)) {
        const input = doc.getElementById('char_' + field);
        if (input?.value === (previous?.[field] || '')) input.value = next[field] || '';
      }
      const photoPrompt = doc.getElementById('char_photo_prompt');
      if (photoPrompt?.value === (previous?.photoPrompt || '')) photoPrompt.value = next.photoPrompt || '';
      const outfits = doc.getElementById('char_outfit_list');
      if (outfits?.value === (previous?.outfits || []).join('\n')) outfits.value = (next.outfits || []).join('\n');
    }

    if (!enable) return;
    const { listId, oldEntries, entries, listChanged } = enable;
    const currentList = addOption('character_enable_preset_id', listId);
    const listField = doc.getElementById('character_enable_list');
    const oldText = oldEntries.map(enabledId).filter(Boolean).join('\n');
    if (listChanged && currentList && (!listField || listField.value.trim() === oldText)) currentList.value = listId;
    if (currentList?.value === listId && listField?.value.trim() === oldText) {
      listField.value = entries.map(enabledId).filter(Boolean).join('\n');
    }
  }

  function refreshSelectedPhoto(room, id, previous, current) {
    const doc = room.document;
    const select = doc.getElementById('character_preset_id');
    if (select?.value !== id || !doc.getElementById('char_photo_preview')) return true;
    const fields = ['nameCN', ...Object.values(roleFields), 'photo_prompt', 'outfit_list', 'photo_description',
      'audio_description', 'send_photo', 'send_audio'];
    const previousPhotoId = rolePhotoId(previous);
    const saved = {
      ...current, photo_prompt: current.photoPrompt, outfit_list: (current.outfits || []).join('\n'),
      photo_description: previous?.photoMedia?.find((item) => item?.id === previousPhotoId)?.description,
      audio_description: current.audioMedia?.find((item) => item?.id === current.selectedAudioId)?.description,
      send_photo: current.sendPhoto === true, send_audio: current.sendAudio === true,
    };
    const hasDraft = fields.some((key) => {
      const input = doc.getElementById('char_' + key);
      if (!input) return false;
      return input.type === 'checkbox' ? input.checked !== saved[key] : input.value !== (saved[key] || '');
    });
    if (hasDraft) return false;
    select.dispatchEvent(new room.Event('change', { bubbles: true }));
    return true;
  }

  function hasCachedPhoto(snapshot, photo, started) {
    const records = snapshot?.chatu8_gallery?.stores?.tupianhuancun?.values;
    const index = records?.find((record) => record?.id === 'tupianshuju');
    if (!index?.shuju) return false;
    let metadata;
    try {
      metadata = JSON.parse(index.shuju);
    } catch {
      return false;
    }
    const candidates = Object.values(metadata || {}).flatMap((entry) => entry?.images || [])
      .filter((image) => image.date >= started && !image.isVideo && image.size === photo.byteLength);
    const bytes = new Uint8Array(photo);
    return candidates.some((image) => {
      const record = records.find((item) => item?.id === image.uuid);
      return record?.data?.byteLength === bytes.length &&
        new Uint8Array(record.data).every((value, index) => value === bytes[index]);
    });
  }

  async function waitForPhotoSave(roleId, imageId, cacheStarted) {
    // The room's IndexedDB is in memory. The game copies it and the plugin settings
    // to its own IndexedDB on separate timers, so a room transaction alone is not enough.
    const db = await new Promise((resolve, reject) => {
      const request = window.indexedDB.open('gs-ext');
      request.onupgradeneeded = () => request.transaction.abort();
      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);
    });
    const read = (key) => new Promise((resolve, reject) => {
      const request = db.transaction('kv', 'readonly').objectStore('kv').get('@tavern\0' + key);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    let photoSaved = false;
    try {
      const until = Date.now() + 12000;
      do {
        await new Promise((resolve) => setTimeout(resolve, photoSaved ? 1500 : 500));
        const settings = await read('settings');
        const role = own(settings?.['st-chatu8']?.characterPresets || {}, roleId);
        if (!role?.photoMedia?.some((item) => item?.id === imageId)) continue;
        const imageDb = await read('idb');
        const records = imageDb?.chatu8_config_images?.stores?.config_images?.values;
        const photo = records?.find((record) => record?.id === imageId && record.data);
        if (!photo) continue;
        photoSaved = true;
        if (!cacheStarted || hasCachedPhoto(imageDb, photo.data, cacheStarted)) {
          return { photoSaved, cacheSaved: Boolean(cacheStarted) };
        }
      } while (Date.now() < until);
      return { photoSaved, cacheSaved: false };
    } finally {
      db.close();
    }
  }

  const put = (map, key, value) => Object.defineProperty(map, key, {
    value, writable: true, enumerable: true, configurable: true,
  });

  function getSyncMeta(preset) {
    try {
      const parsed = JSON.parse(preset?.generationVariables?.[syncKey] || 'null');
      return isRecord(parsed) ? parsed : {};
    } catch {
      return {};
    }
  }

  function activeList(settings, id, migrateDefault) {
    const listId = asText(settings.characterEnablePresetId) || '四方世界';
    const lists = settings.characterEnablePresets;
    const list = own(lists, listId) ?? { characters: [], bindCharacterCard: '', bindChatId: '' };
    if (!isRecord(list) || !Array.isArray(list.characters)) {
      throw new Error('当前角色启用名单无法读取，请重新选择名单');
    }
    const oldEntries = list.characters;
    const entries = migrateDefault ? oldEntries.filter((entry) => enabledId(entry) !== defaultRoleId) : [...oldEntries];
    if (!entries.some((entry) => enabledId(entry) === id)) {
      entries.push({ characterPresetName: id, imageFileId: null, audioFileId: null, imageDescription: '', audioDescription: '' });
    }
    return { listId, list, oldEntries, entries };
  }

  async function extractRole(name, fields, { seed, id, settings, bus, migrateDefault, saveRole, progress }) {
    const archive = mergeDossier(seed?.generationContext, fields);
    if (!archive.appearance && !archive.identity && !archive.personality) {
      throw new Error('卡片暂无角色设定，补全档案后再生成');
    }
    const priorOutfitId = asText(getSyncMeta(seed).outfitId);
    progress('正在按四方档案设计角色和服装初稿…', 'design');
    const draft = await generateRoleFields(bus, name, archive, seed, fields.sceneOutfit);
    progress('正在对照四方档案修改设计初稿…', 'modify');
    const { person, outfit } = await generateRoleFields(bus, name, archive, seed, fields.sceneOutfit, draft);
    const next = seed ? { ...seed } : {
      nameCN: name, nameEN: '', characterTraits: '', facialFeatures: '', outfits: [],
      photoMedia: [], audioMedia: [], photoImageIds: [], selectedPhotoId: null, selectedAudioId: null,
      photoPrompt: '', sendPhoto: false, sendAudio: false, generationWorldBook: '', generationVariables: {},
    };
    if (!matchesName(next.nameCN, name)) next.nameCN = name;
    for (const key of Object.values(roleFields)) next[key] = person[key] || '';
    next.generationContext = archive.context;
    const outfitPresets = isRecord(settings.outfitPresets) ? settings.outfitPresets : {};
    const roster = Array.isArray(next.outfits) ? next.outfits : [];
    const linkedOutfitId = roster.includes(priorOutfitId) ? priorOutfitId : '';
    const sharedOutfit = linkedOutfitId && Object.entries(settings.characterPresets).some(([otherId, role]) =>
      otherId !== id && Array.isArray(role?.outfits) && role.outfits.includes(linkedOutfitId));
    const overwriteId = sharedOutfit ? '' : linkedOutfitId;
    const preferredOutfit = overwriteId || name + '·常用装';
    let outfitId = preferredOutfit;
    for (let n = 2; own(outfitPresets, outfitId) && outfitId !== overwriteId; n++) outfitId = preferredOutfit + ' ' + n;
    const oldOutfit = own(outfitPresets, outfitId);
    const savedOutfit = { photoImageIds: [], selectedPhotoIndex: 0, sendPhoto: false, ...oldOutfit, ...outfit };
    next.outfits = linkedOutfitId ? roster.map((key) => key === linkedOutfitId ? outfitId : key) : [...roster, outfitId];
    const { listId, list, entries, oldEntries } = activeList(settings, id, migrateDefault);
    saveRole({ ...next, generationVariables: { ...next.generationVariables, [syncKey]: JSON.stringify({ outfitId }) } });
    settings.outfitPresets = outfitPresets;
    put(outfitPresets, outfitId, savedOutfit);
    const listChanged = settings.characterEnablePresetId !== listId;
    if (listChanged || entries.length !== oldEntries.length || entries.some((entry, n) => entry !== oldEntries[n])) {
      settings.characterEnablePresetId = listId;
      put(settings.characterEnablePresets, listId, { ...list, characters: entries });
    }
    return { listId, oldEntries, entries, listChanged };
  }

  async function syncCharacter(name, fields, progress) {
    const { context, room } = tavernContext();
    const settings = context.extensionSettings?.['st-chatu8'];
    if (!isRecord(settings?.characterPresets) || !isRecord(settings.characterEnablePresets)) {
      throw new Error('请先打开一次智绘姬的「角色管理」再同步');
    }

    const presets = settings.characterPresets;
    const id = presetIdFor(presets, name);
    const previous = own(presets, id);
    const oldDefault = own(presets, defaultRoleId);
    const migrated = matchesName(oldDefault?.nameCN, name) && asText(oldDefault.generationContext).includes(dossierStart) ? oldDefault : null;
    let current = previous;
    const checkTarget = () => {
      if (settings.characterPresets !== presets || own(presets, id) !== current) {
        throw new Error('角色预设已改变，请重新打开同步选项');
      }
    };
    const saveRole = (preset) => {
      checkTarget();
      put(presets, id, preset);
      current = preset;
      context.saveSettingsDebounced();
    };

    const label = id === name || !previous ? name : name + '（角色预设：' + id + '）';
    const outfits = linkedOutfitIds(previous).filter(id => isRecord(own(settings.outfitPresets || {}, id)));
    const { action, framing, outfitId } = await chooseSyncAction(label, {
      existing: Boolean(previous || migrated),
      hasPhoto: Boolean(rolePhotoId(previous)),
      canRegenerate: Boolean(asText(previous?.characterTraits) && asText(previous?.facialFeatures)),
      hasSceneOutfit: Boolean(fields.sceneOutfit),
      outfits,
      design: llmRoute(settings, 'design'),
      modify: llmRoute(settings, 'modify'),
      display: llmRoute(settings, 'display'),
    });
    if (!action || action === 'cancel') return null;
    checkTarget();
    if (action === 'reuse') {
      const photo = await loadRolePhoto(room, current);
      return { id, room, photo, message: '已打开「' + id + '」的已有照片' };
    }

    let enable;
    const routes = [];
    const showProgress = (message) => progress([message, ...routes].join('\n'));
    if (action === 'extract') {
      enable = await extractRole(name, fields, {
        seed: previous || migrated, id, settings, bus: context.eventSource, saveRole,
        progress: (message, type) => {
          routes.push(routeText(type === 'design' ? '角色/服装设计' : '角色/服装修改', llmRoute(settings, type)));
          showProgress(message);
        },
        migrateDefault: migrated && asText(migrated.nameCN) === name,
      });
    }

    let panelNote = '';
    const refreshPanel = () => {
      try {
        updateRolePanel(room.document, id, previous, current, enable);
      } catch {
        panelNote = ' · 重新打开角色管理查看';
      }
    };
    refreshPanel();

    let savedPhoto;
    let cacheStarted;
    try {
      routes.push(routeText('角色/服装展示', llmRoute(settings, 'display')));
      showProgress('正在生成新的生图提示词…');
      const photoPrompt = await makePhotoPrompt(context.eventSource, settings, current, {
        framing, sceneOutfit: fields.sceneOutfit, outfitId,
      });
      checkTarget();
      showProgress(framing === 'standing' ? '正在生成全身立绘…' : '正在生成角色照片…');
      if (settings.cache && String(settings.cache) !== '0' && String(settings.jiuguanchucun) !== 'true') {
        cacheStarted = Date.now();
      }
      const result = await requestFromPlugin(context.eventSource, 'generate-image-request', 'generate-image-response', {
        prompt: photoPrompt, negative_prompt: [asText(current.negative), photoCompositionNegative].filter(Boolean).join(', '),
      }, 1800000, '生成角色图片');
      checkTarget();
      savedPhoto = await savePhoto(room, id, result.imageData);
      const { image } = savedPhoto;
      const media = Array.isArray(current.photoMedia) ? current.photoMedia : [];
      saveRole({ ...current, photoPrompt, photoMedia: [...media, image], selectedPhotoId: image.id, selectedPhotoIndex: media.length });
    } catch (error) {
      refreshPanel();
      const stage = enable ? '角色和服装已更新 · ' : '';
      throw new Error(stage + (error?.message || error));
    }

    refreshPanel();
    try {
      if (!refreshSelectedPhoto(room, id, previous, current)) {
        panelNote = ' · 角色页有未保存的编辑，保存后重新选择预设即可更新预览';
      }
    } catch {
      panelNote = ' · 重新选择角色预设可更新预览';
    }
    showProgress('图片已生成，正在核对四方的保存结果…');
    const committed = await waitForPhotoSave(id, savedPhoto.image.id, cacheStarted).catch(() => ({}));
    const notice = committed.photoSaved ? '' : '照片已生成，但还无法确认四方已保存，请先留在当前页面。';
    const message = notice || '已保存「' + id + '」的照片和生图提示词';
    let cacheNote = '';
    if (String(settings.cache) === '0') cacheNote = ' · 智绘姬的全局图片缓存已关闭';
    else if (cacheStarted && !committed.cacheSaved) cacheNote = ' · 尚未确认全局图片缓存';
    return { id, room, photo: savedPhoto.file, notice, routes, message: message + panelNote + cacheNote };
  }

  async function waitForElement(find) {
    const until = Date.now() + 2000;
    do {
      const node = find();
      if (node) return node;
      await new Promise((resolve) => setTimeout(resolve, 40));
    } while (Date.now() < until);
    return null;
  }

  async function stageBubbleAvatar(name, file) {
    const label = '更换「' + name + '」的气泡头像';
    const picker = () => document.querySelector('.hp-dim .hp[role="dialog"]');
    const open = picker();
    if (open && open.getAttribute('aria-label') !== label) {
      throw new Error('请先关闭当前的气泡头像设置');
    }
    if (!open) {
      const button = [...document.querySelectorAll('button.swap[title="更换气泡头像"]')]
        .findLast((item) => item.getAttribute('aria-label') === label && item.getClientRects().length);
      if (!button) throw new Error('当前正文找不到「' + name + '」的对话气泡。等气泡出现后，可以再点同步并用已有照片。');
      button.click();
    }
    const input = await waitForElement(() => {
      const panel = picker();
      return panel?.getAttribute('aria-label') === label && panel.querySelector('input[type="file"][accept="image/*"]');
    });
    if (!input) throw new Error('四方的气泡头像设置未打开');
    const transfer = new DataTransfer();
    transfer.items.add(file);
    input.files = transfer.files;
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  function visiblePluginPanel(room) {
    const panel = room.document.getElementById('ch-settings-modal');
    return panel?.getClientRects().length && panel;
  }

  async function openRole(room, id) {
    if (!visiblePluginPanel(room)) {
      if (typeof room.showChatuSettingsPanel !== 'function') throw new Error('智绘姬窗口还未就绪');
      room.showChatuSettingsPanel();
    }
    const panel = await waitForElement(() => visiblePluginPanel(room));
    const tab = panel?.querySelector('.st-chatu8-nav-link[data-tab="character"]');
    if (!tab) throw new Error('没有找到智绘姬的角色管理页');
    if (!tab.classList.contains('active')) tab.click();
    const select = await waitForElement(() => {
      const roleTab = panel.querySelector('.st-chatu8-sub-nav-link[data-sub-tab="ch-sub-tab-character-settings"]');
      if (roleTab && !roleTab.classList.contains('active')) roleTab.click();
      const roleSelect = panel.querySelector('#character_preset_id');
      return roleSelect && [...roleSelect.options].some((option) => option.value === id) && roleSelect;
    });
    if (!select) throw new Error('角色管理中找不到「' + id + '」');
    if (select.value !== id) {
      select.value = id;
      select.dispatchEvent(new room.Event('change', { bubbles: true }));
    }
    room.focus();
    const photoContainer = panel.querySelector('#char_photo_container');
    const photoSection = photoContainer?.closest('.st-chatu8-settings-section') || photoContainer;
    photoSection?.scrollIntoView({ block: 'start', inline: 'nearest' });
  }

  function offerPhoto(name, { room, id, photo, notice = '', routes = [] }) {
    const popup = document.createElement('dialog');
    popup.className = 'fcw-photo-offer';
    const title = document.createElement('h2');
    title.id = 'fcw-photo-offer-title';
    title.textContent = '「' + name + '」的角色照片';
    popup.setAttribute('aria-labelledby', title.id);
    const preview = document.createElement('img');
    preview.alt = name + '的角色照片';
    const src = URL.createObjectURL(photo);
    preview.src = src;
    const status = document.createElement('p');
    status.setAttribute('role', 'status');
    status.textContent = notice;
    const actions = document.createElement('div');
    const choose = document.createElement('button');
    choose.textContent = '用作气泡头像';
    const manage = document.createElement('button');
    manage.textContent = '打开智绘姬角色页';
    const dismiss = document.createElement('button');
    dismiss.textContent = '先不处理';
    dismiss.autofocus = true;
    const buttons = [choose, manage, dismiss];
    for (const button of buttons) button.type = 'button';
    const perform = async (action) => {
      for (const button of buttons) button.disabled = true;
      status.textContent = notice;
      try {
        await action();
        popup.close();
      } catch (error) {
        status.textContent = error?.message || '操作失败，照片仍保存在智绘姬';
      } finally {
        for (const button of buttons) button.disabled = false;
      }
    };
    choose.addEventListener('click', () => perform(async () => {
      try {
        if (!preview.complete) await preview.decode();
        if (!preview.naturalWidth) throw new Error();
      } catch {
        throw new Error('四方无法读取这张图片');
      }
      await stageBubbleAvatar(name, photo);
    }));
    manage.addEventListener('click', () => perform(() => openRole(room, id)));
    dismiss.addEventListener('click', () => popup.close());
    popup.addEventListener('cancel', (event) => { if (dismiss.disabled) event.preventDefault(); });
    popup.addEventListener('close', () => {
      URL.revokeObjectURL(src);
      popup.remove();
    }, { once: true });
    actions.append(...buttons);
    popup.append(title, preview);
    if (routes.length) {
      const routing = document.createElement('p');
      routing.className = 'fcw-llm-routes';
      routing.textContent = routes.join('\n');
      popup.append(routing);
    }
    popup.append(status, actions);
    document.querySelector('.fcw-photo-offer[open]')?.close();
    document.body.append(popup);
    if (visiblePluginPanel(room)) {
      popup.classList.add('fcw-photo-notice');
      popup.setAttribute('open', '');
    } else {
      popup.showModal();
    }
  }

  function chooseSyncAction(label, { existing, hasPhoto, canRegenerate, hasSceneOutfit, outfits, design, modify, display }) {
    return new Promise((resolve) => {
      const popup = document.createElement('dialog');
      popup.className = 'fcw-photo-offer fcw-sync-choice';
      const title = document.createElement('h2');
      title.id = 'fcw-sync-choice-title';
      title.textContent = (existing ? '智绘姬里已有「' : '同步到智绘姬 · 「') + label + '」';
      popup.setAttribute('aria-labelledby', title.id);
      const hint = document.createElement('p');
      hint.textContent = !existing ? '从四方档案建立角色预设，再生成图片。' : canRegenerate
        ? '默认保留角色设定，只重写生图词。红色选项会用本次定稿覆盖全部角色绘图字段和同步常用装，定稿缺项会清空旧值。'
        : '这个预设还缺角色特征或五官外貌。红色选项会从档案重建全部绘图字段和同步常用装，定稿缺项会清空旧值。';
      if (hasSceneOutfit) {
        hint.textContent += existing
          ? ' 如果「此刻」有衣着描述，重写生图词会将它用于这张图，覆盖特征则会更新常用装。'
          : ' 如果「此刻」有衣着描述，会用于生成常用装。';
      }
      const formatLabel = document.createElement('label');
      formatLabel.className = 'fcw-picture-framing';
      formatLabel.textContent = '画面类型';
      const format = document.createElement('select');
      for (const [value, text] of [['photo', '单人照'], ['standing', '全身立绘']]) {
        const option = document.createElement('option');
        option.value = value;
        option.textContent = text;
        format.append(option);
      }
      formatLabel.append(format);
      popup.append(title, hint, formatLabel);
      let outfitSelect;
      if (canRegenerate && outfits.length) {
        const outfitLabel = document.createElement('label');
        outfitLabel.className = 'fcw-picture-framing';
        outfitLabel.textContent = '保留特征时的服装';
        outfitSelect = document.createElement('select');
        const automatic = document.createElement('option');
        automatic.value = '';
        automatic.textContent = hasSceneOutfit ? '优先按此刻穿搭' : '由展示预设搭配';
        outfitSelect.append(automatic);
        for (const id of outfits) {
          const option = document.createElement('option');
          option.value = id;
          option.textContent = id;
          outfitSelect.append(option);
        }
        outfitSelect.addEventListener('change', () => {
          if (outfitSelect.value) format.value = 'standing';
        });
        outfitLabel.append(outfitSelect);
        popup.append(outfitLabel);
      }

      const routing = document.createElement('p');
      routing.className = 'fcw-llm-routes';
      routing.textContent = [
        routeText('写初稿 · 角色/服装设计', design),
        routeText('改初稿 · 角色/服装修改', modify),
        routeText('写生图词用 · 角色/服装展示', display),
      ].join('\n');
      const actions = document.createElement('div');
      let result = { action: 'cancel' };
      const finish = (action) => {
        result = {
          action,
          framing: format.value,
          outfitId: action === 'regenerate' ? outfitSelect?.value || '' : '',
        };
        popup.close();
      };
      popup.addEventListener('close', () => {
        popup.remove();
        resolve(result);
      }, { once: true });
      const choices = existing ? [
        ['regenerate', '保留特征，重写生图词并生图'],
        ['reuse', '用已有照片'],
        ['extract', '覆盖特征，重新提取并生图'],
        ['cancel', '取消'],
      ] : [['extract', '提取档案并生图'], ['cancel', '取消']];
      for (const [value, text] of choices) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = text;
        button.disabled = (value === 'reuse' && !hasPhoto) || (value === 'regenerate' && !canRegenerate);
        button.autofocus = value === (!existing ? 'extract' : canRegenerate ? 'regenerate' : 'cancel');
        if (value === 'regenerate' || (!existing && value === 'extract')) button.className = 'fcw-sync-primary';
        if (existing && value === 'extract') button.className = 'fcw-sync-overwrite';
        button.addEventListener('click', () => finish(value));
        actions.append(button);
      }
      popup.addEventListener('cancel', (event) => {
        event.preventDefault();
        finish('cancel');
      });
      popup.append(routing, actions);
      document.querySelector('.fcw-photo-offer[open]')?.close();
      document.body.append(popup);
      popup.showModal();
    });
  }

  async function copyText(content) {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(content);
        return true;
      }
    } catch {
      // Try copying the selection if the browser blocks the clipboard API.
    }

    const focused = document.activeElement;
    const input = document.createElement('textarea');
    input.value = content;
    input.readOnly = true;
    input.setAttribute('aria-hidden', 'true');
    input.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
    document.body.append(input);
    try {
      input.select();
      return document.execCommand('copy');
    } catch {
      return false;
    } finally {
      input.remove();
      focused?.focus?.({ preventScroll: true });
    }
  }

  function mount() {
    for (const back of document.querySelectorAll('.cardback')) {
      if (back.querySelector(':scope > .fcw-card-photo-actions')) continue;
      const photoActions = document.createElement('div');
      photoActions.className = 'fcw-card-photo-actions';
      const choosePhoto = document.createElement('button');
      choosePhoto.type = 'button';
      choosePhoto.textContent = '去智绘姬选图';
      choosePhoto.title = '打开当前人物在智绘姬里的角色照片';
      const status = document.createElement('span');
      status.setAttribute('role', 'status');
      choosePhoto.addEventListener('click', async () => {
        choosePhoto.disabled = true;
        status.textContent = '';
        try {
          const name = plain(back.querySelector('.who .nm'));
          if (!name) throw new Error('未找到这张卡的角色姓名');
          const { context, room } = tavernContext();
          const presets = context.extensionSettings?.['st-chatu8']?.characterPresets;
          if (!isRecord(presets)) throw new Error('请先打开一次智绘姬的「角色管理」');
          const id = presetIdFor(presets, name);
          if (!isRecord(own(presets, id))) {
            throw new Error('智绘姬还没有「' + name + '」的角色档案，请先同步');
          }
          await openRole(room, id);
        } catch (error) {
          status.textContent = error.message || '未能打开智绘姬角色照片';
        } finally {
          choosePhoto.disabled = false;
        }
      });
      photoActions.append(choosePhoto, status);
      back.append(photoActions);
    }

    for (const card of document.querySelectorAll('.lift')) {
      if (card.querySelector(':scope > .' + actionsClass) || !cardName(card)) continue;
      const actions = document.createElement('div');
      actions.className = actionsClass;
      const status = document.createElement('span');
      status.setAttribute('role', 'status');
      const copy = document.createElement('button');
      copy.className = 'fcw-export-dossier';
      copy.textContent = '复制角色设定';
      const sync = document.createElement('button');
      sync.className = 'fcw-sync-dossier';
      sync.textContent = '同步到智绘姬';
      sync.title = '生成并保存独立角色、常用服装和角色照片，再加入启用名单';
      for (const button of [copy, sync]) button.type = 'button';
      for (const type of ['pointerdown', 'pointerup', 'click']) {
        actions.addEventListener(type, (event) => event.stopPropagation());
      }
      copy.addEventListener('click', async () => {
        if (!cardName(card)) return;
        copy.disabled = true;
        try {
          status.textContent = await copyText(copiedDossierText(card)) ? '已复制' : '复制失败';
        } finally {
          copy.disabled = false;
        }
      });
      sync.addEventListener('click', async () => {
        if (syncing) { status.textContent = '已有一个角色正在生成'; return; }
        syncing = true;
        sync.disabled = true;
        try {
          const name = cardName(card);
          if (!name) throw new Error('未找到这张卡的角色姓名');
          const result = await syncCharacter(name, dossierFields(card), (message) => { status.textContent = message; });
          if (!result) {
            status.textContent = '已取消同步';
            return;
          }
          status.textContent = result.message;
          if (result.photo) offerPhoto(name, result);
        } catch (error) {
          status.textContent = error.message || '同步失败';
        } finally {
          syncing = false;
          sync.disabled = false;
        }
      });
      actions.append(sync, copy, status);
      card.append(actions);
    }
  }

  const style = document.createElement('style');
  style.textContent = [
    '.lift > .fcw-dossier-actions { display: none; position: fixed; z-index: 8; pointer-events: auto;',
    '  left: calc(46px * var(--ui, 1)); bottom: calc(106px * var(--ui, 1)); gap: 6px; align-items: center; flex-wrap: wrap; max-width: 390px; }',
    '.fcw-dossier-actions > button { padding: 8px 12px; border: 1px solid #94724b; border-radius: 7px;',
    '  color: #efe6d2; background: #282018; font: 500 13px/1.4 system-ui, sans-serif; cursor: pointer; }',
    '.lift:has(> .back.shown) > .fcw-dossier-actions { display: flex; }',
    '.lift.phone > .fcw-dossier-actions { left: auto; bottom: auto; justify-content: flex-end; max-width: calc(100% - 110px);',
    '  top: calc(14px + env(safe-area-inset-top)); right: calc(12px + env(safe-area-inset-right)); }',
    '.fcw-dossier-actions > button:hover { background: #3d2d20; }',
    '.fcw-dossier-actions > button:focus-visible { outline: 2px solid #f4cb83; outline-offset: 2px; }',
    '.fcw-dossier-actions > [role="status"]:not(:empty) { flex-basis: 100%; color: #efe6d2; background: #282018;',
    '  padding: 6px 9px; border-radius: 5px; font: 13px/1.4 system-ui, sans-serif; white-space: pre-line; }',
    '.cardback > .fcw-card-photo-actions { position: absolute; z-index: 1; left: 56px; bottom: 28px; pointer-events: auto; }',
    '.cardback.phone > .fcw-card-photo-actions { bottom: 22px; }',
    '.fcw-card-photo-actions > button { min-height: 32px; padding: 4px 12px; border: 1px solid #a48752; border-radius: 16px;',
    '  color: #392b18; background: #f3dfb5; font: 600 15px/1.2 system-ui, sans-serif; white-space: nowrap; cursor: pointer; }',
    '.cardback.phone .fcw-card-photo-actions > button { min-height: 40px; font-size: 18px; }',
    '.fcw-card-photo-actions > button:hover { background: #ffeac0; }',
    '.fcw-card-photo-actions > button:disabled { opacity: .65; cursor: wait; }',
    '.fcw-card-photo-actions > button:focus-visible { outline: 2px solid #684619; outline-offset: 2px; }',
    '.fcw-card-photo-actions > [role="status"]:not(:empty) { position: absolute; left: 0; bottom: calc(100% + 6px); width: max-content;',
    '  max-width: 300px; padding: 5px 8px; border-radius: 5px; background: #282018; color: #efe6d2; font: 14px/1.4 system-ui, sans-serif; }',
    '.fcw-photo-offer { position: fixed; border: 1px solid #94724b; border-radius: 12px; padding: 18px;',
    '  width: min(420px, calc(100vw - 32px)); box-sizing: border-box; color: #efe6d2; background: #282018;',
    '  font: 14px/1.5 system-ui, sans-serif; box-shadow: 0 6px 28px #0008; }',
    '.fcw-photo-offer::backdrop { background: #0009; }',
    '.fcw-photo-offer h2 { margin: 0 0 12px; font: 600 18px/1.4 system-ui, sans-serif; }',
    '.fcw-photo-offer .fcw-llm-routes { font-size: 12px; color: #d8c6a9; white-space: pre-line; overflow-wrap: anywhere; }',
    '.fcw-picture-framing { display: flex; align-items: center; gap: 10px; }',
    '.fcw-picture-framing select { color: #efe6d2; background: #3d2d20; border: 1px solid #94724b; padding: 4px 8px; border-radius: 6px; min-width: 0; max-width: 100%; }',
    '.fcw-photo-offer > img { display: block; width: 100%; max-height: min(48dvh, 360px); object-fit: contain; }',
    '.fcw-photo-offer > [role="status"] { margin: 10px 0 0; color: #f4cb83; }',
    '.fcw-photo-offer > [role="status"]:empty { display: none; }',
    '.fcw-photo-offer > div { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 14px; }',
    '.fcw-photo-offer button { padding: 7px 9px; border: 1px solid #94724b; border-radius: 6px;',
    '  background: #3d2d20; color: #efe6d2; cursor: pointer; }',
    '.fcw-photo-offer button:focus-visible { outline: 2px solid #f4cb83; outline-offset: 2px; }',
    '.fcw-photo-offer button:disabled { opacity: .6; cursor: wait; }',
    '.fcw-sync-choice button.fcw-sync-primary { background: #e2bd77; color: #21160b; border-color: #e2bd77; font-weight: 600; }',
    '.fcw-sync-choice button.fcw-sync-overwrite { background: #702f2b; color: #fff0e9; border-color: #c46a5d; }',
    '.fcw-photo-offer.fcw-photo-notice { inset: auto 16px 16px auto; margin: 0; z-index: 510; width: min(345px, calc(100vw - 32px)); }',
    '.fcw-photo-notice > img { max-height: 100px; }',
  ].join('\n');
  document.head.append(style);

  mount();
  new MutationObserver((changes) => {
    const cardAdded = changes.some(({ target, addedNodes }) => [...addedNodes].some((node) =>
      node instanceof Element &&
      (node.matches('.lift, .cardback') || node.querySelector('.lift, .cardback') || target.closest?.('.lift, .cardback'))));
    if (cardAdded) mount();
  }).observe(document.body, { childList: true, subtree: true });
})();
