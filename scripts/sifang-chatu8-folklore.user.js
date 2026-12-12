// ==UserScript==
// @name         四方世界 · 风俗志智绘姬 ComfyUI 桥接（通用版）
// @namespace    four-cornered-world/folklore-chatu8-comfyui
// @version      0.2.2
// @description  风俗志文生图专用。选择 fcw-comfyui 后将配图交给智绘姬，沿用游戏原生配图队列和存档。
// @match        https://play.four-cornered.world/*
// @run-at       document-start
// @noframes
// @sandbox      raw
// @inject-into  page
// @grant        none
// ==/UserScript==

(() => {
  'use strict';
  if (window !== window.top || location.origin !== 'https://play.four-cornered.world') return;
  const marker = 'fcw-comfyui';
  const token = Symbol.for('fcw.folklore.chatu8.bridge');
  if (window[token]) return;
  const requestEvent = 'generate-image-request';
  const resultEvent = 'generate-image-response';
  const maxBytes = 32 * 1024 * 1024;
  const original = window.fetch;
  const abort = () => new DOMException('已停止接收本次配图。', 'AbortError');
  const check = signal => { if (signal?.aborted) throw abort(); };
  const fail = msg => { throw new Error(msg); };

  function plugin() {
    for (const frame of document.querySelectorAll('iframe')) {
      let url;
      try { url = new URL(frame.src, location.href); } catch { continue; }
      if (url.origin !== location.origin || url.pathname !== '/tavern.html') continue;
      const ctx = frame.contentWindow?.SillyTavern?.getContext?.();
      const settings = ctx?.extensionSettings?.['st-chatu8'];
      const bus = ctx?.eventSource;
      if (!settings || !bus?.on || !bus.removeListener || !bus.emit) continue;
      if (settings.mode !== 'comfyui') fail('智绘姬当前未选 ComfyUI，请先切换生图模式。');
      if (bus.events && !bus.events[requestEvent]?.length) fail('智绘姬尚未注册生图事件，请先启用插件。');
      return { bus, frame, workflow: String(settings.workerid || '当前工作流') };
    }
    fail('未找到智绘姬，请在当前存档启用并打开一次插件。');
  }

  // The suffix is saved with the individual prompt and stripped only at dispatch.
  function frameSize(input,p) {
    const m = /\s*\[fcw-size=(832x1248|1248x832|1024x1024)\]\s*$/i.exec(input);
    if (!m) {
      if (/\[fcw-size=/i.test(input)) fail('画幅标记有误，请编辑本图提示词，修正或移除末尾标记。');
      return {prompt:input,width:String(p.width),height:String(p.height)};
    }
    const prompt = input.slice(0,m.index).trim();
    if (!prompt || /\[fcw-size=/i.test(prompt)) fail('请保留一段绘图词和一个末尾画幅标记。');
    const [width,height] = m[1].toLowerCase().split('x');
    return {prompt,width,height};
  }

  function generate(body, signal) {
    check(signal);
    const { bus, frame } = plugin();
    const { input, parameters: p, action } = body;
    if (action !== 'generate' || typeof input !== 'string' || !input.trim() ||
        typeof p?.negative_prompt !== 'string' || p.n_samples !== 1 ||
        ![p.width, p.height].every(n => Number.isInteger(n) && n >= 64 && n <= 4096)) {
      fail('无法识别风俗志配图参数，已停止本次请求。');
    }
    const id = 'fcw-folklore-' + crypto.randomUUID();
    // Only pass image fields. The plugin owns model, workflow, credentials and sampler.
    const payload = { id, ...frameSize(input,p), negative_prompt: p.negative_prompt,
      activeMode: 'image', isVideo: false };
    return new Promise((resolve, reject) => {
      let ended = false;
      function finish(err, value) {
        if (ended) return;
        ended = true;
        clearTimeout(timeout);
        bus.removeListener(resultEvent, receive);
        signal?.removeEventListener('abort', cancel);
        frame.removeEventListener('load', cancel);
        window.removeEventListener('pagehide', cancel);
        if (err) reject(err); else resolve(value);
      }
      function cancel() { finish(abort()); }
      function receive(data) {
        if (data?.id !== id) return;
        if (data.success === false || data.isVideo || typeof data.imageData !== 'string') {
          finish(new Error('智绘姬未返回单张图片，请检查插件和工作流日志。'));
        } else finish(null, data.imageData);
      }
      const timeout = setTimeout(() => finish(new Error('等待智绘姬返回图片超时，请查看队列，避免重复提交。')), 295000);
      try {
        bus.on(resultEvent, receive);
        signal?.addEventListener('abort', cancel, { once: true });
        frame.addEventListener('load', cancel, { once: true });
        window.addEventListener('pagehide', cancel, { once: true });
        if (signal?.aborted) return cancel();
        Promise.resolve(bus.emit(requestEvent, payload)).catch(() => finish(new Error('智绘姬事件发送失败。')));
      } catch { finish(new Error('无法使用智绘姬生图接口。')); }
    });
  }

  async function png(data, signal) {
    check(signal);
    const header = /^data:[^,;]*;base64,/i.exec(data);
    if (!header || data.length > maxBytes * 4 / 3 + 256) fail('图片不是可识别的本地数据或超过大小上限。');
    const bin = atob(data.slice(header[0].length));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; ++i) bytes[i] = bin.charCodeAt(i);
    if ([137,80,78,71,13,10,26,10].every((v,i) => bytes[i] === v)) return bytes;
    const type = bin.startsWith('\xff\xd8\xff') ? 'image/jpeg' :
      bin.startsWith('RIFF') && bin.slice(8,12) === 'WEBP' ? 'image/webp' : '';
    if (!type) fail('请将工作流输出设为单张 PNG、JPEG 或 WebP。');
    const image = await createImageBitmap(new Blob([bytes], { type }));
    try {
      check(signal);
      if (image.width > 4096 || image.height > 4096) fail('风俗志单边最多支持 4096 像素。');
      const canvas = document.createElement('canvas');
      canvas.width = image.width;
      canvas.height = image.height;
      canvas.getContext('2d').drawImage(image, 0, 0);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      if (!blob) fail('无法转换成 PNG。');
      return new Uint8Array(await blob.arrayBuffer());
    } finally { image.close(); }
  }

  // One stored entry, no external ZIP library, no disk or third-party network access.
  const table = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let i = 0; i < 8; i++) n = n & 1 ? (n >>> 1) ^ 0xedb88320 : n >>> 1;
    return n;
  });
  function archive(bytes) {
    const name = new TextEncoder().encode('image.png');
    const n = bytes.length;
    const start = 30 + name.length, central = start + n, end = central + 46 + name.length;
    if (end + 22 > maxBytes || n < 45) fail('图片大小不符合风俗志要求，压缩包上限为 32 MiB。');
    const dimensions = new DataView(bytes.buffer, bytes.byteOffset, n);
    for (const pos of [16,20]) {
      const px = dimensions.getUint32(pos);
      if (!px || px > 4096) fail('风俗志单边最多支持 4096 像素。');
    }
    let crc = 0xffffffff;
    for (const x of bytes) crc = (crc >>> 8) ^ table[(crc ^ x) & 255];
    crc = (crc ^ 0xffffffff) >>> 0;
    const zip = new Uint8Array(end + 22);
    const view = new DataView(zip.buffer);
    const word = (at,v) => view.setUint16(at,v,true);
    const long = (at,v) => view.setUint32(at,v,true);
    long(0,0x04034b50); long(central,0x02014b50); word(central + 4,20);
    for (const off of [4, central + 6]) {
      word(off,20); word(off+8,33); long(off+10,crc);
      long(off+14,n); long(off+18,n); word(off+22,name.length);
    }
    zip.set(name,30); zip.set(bytes,start); zip.set(name,central+46);
    long(end,0x06054b50); word(end+8,1); word(end+10,1);
    long(end+12,end-central); long(end+16,central);
    return new Response(zip, { status: 200, headers: { 'Content-Type':'application/zip', 'Content-Length':String(zip.length) } });
  }

  let bubble, timer;
  function notify(text) {
    if (!document.body) return;
    if (!bubble) {
      bubble = document.createElement('div');
      bubble.setAttribute('role','status');
      bubble.style.cssText = 'position:fixed;z-index:2147483647;left:50%;bottom:5vh;transform:translateX(-50%);max-width:88vw;background:#153b35;color:#fffaf0;border:1px solid #e0c07f;border-radius:8px;padding:10px 18px;font:15px/1.55 sans-serif;pointer-events:none';
    }
    bubble.textContent = '风俗志 · ' + text;
    document.body.append(bubble);
    clearTimeout(timer);
    timer = setTimeout(() => bubble.remove(), 6000);
  }

  function localStatus() {
    try { return '已找到智绘姬 · ComfyUI · ' + plugin().workflow + '（未测试服务器）'; }
    catch (e) { return e.message; }
  }
  async function route(input, init, path) {
    const req = input instanceof Request ? input : null;
    const signal = init?.signal ?? req?.signal;
    check(signal);
    if (path === '/user/subscription') {
      notify(localStatus());
      // Never invent a NovelAI balance or forward the local marker.
      return new Response(null, {status: 409});
    }
    try {
      if ((init?.method || req?.method || 'GET').toUpperCase() !== 'POST') fail('配图请求方式不受支持。');
      const body = typeof init?.body === 'string' ? JSON.parse(init.body) : await req?.clone().json();
      if (!body) fail('无法读取绘图参数。');
      const data = await generate(body, signal);
      const bytes = await png(data, signal);
      check(signal);
      return archive(bytes);
    } catch (e) {
      if (e?.name !== 'AbortError') notify(e instanceof SyntaxError || e instanceof TypeError ? '配图数据格式异常，请检查插件。' : e.message);
      throw e;
    }
  }
  function bridgedFetch(input, init) {
    let url;
    try { url = new URL(input instanceof Request ? input.url : input, location.href); }
    catch { return original.apply(this, arguments); }
    if (url.origin === 'https://image.novelai.net' &&
        (url.pathname === '/ai/generate-image' || url.pathname === '/user/subscription')) {
      const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
      if (headers.get('authorization') === 'Bearer ' + marker) return route(input, init, url.pathname);
    }
    return original.apply(this, arguments);
  }
  window.fetch = bridgedFetch;
  window[token] = true;

  // Only augment the NovelAI settings column. Vue still handles edits and persistence.
  function enhance(input) {
    // The live game and earlier builds use different placeholder text.
    const label = input.closest('label') || input.closest('.field');
    if (!label) return;
    const name = (label.querySelector?.('.lab') || label).textContent.replace(/\s+/g, '');
    if (!/^NovelAIAPI密[钥鑰]/i.test(name)) return;
    const fields = label.closest('fieldset') || label.closest('.column') || label.parentElement;
    if (!fields || fields.querySelector('[data-fcw-comfy]')) return;
    const row = label.nextElementSibling?.matches('.row-tools') ? label.nextElementSibling :
      fields.querySelector('.row-tools');
    const panel = document.createElement('div');
    panel.dataset.fcwComfy = '1';
    panel.style.cssText = 'grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:9px;border:1px solid #b6aa86;border-radius:5px;background:#f3eedc;color:#3e5144;font:14px/1.5 sans-serif;';
    const choose = document.createElement('button');
    const probe = document.createElement('button');
    const info = document.createElement('span');
    for (const b of [choose,probe]) {
      b.type = 'button';
      b.style.cssText = 'cursor:pointer;padding:5px 10px;border-radius:4px;background:#26564a;color:white;border:0;font:inherit';
      panel.append(b);
    }
    panel.append(info);
    probe.textContent = '检查智绘姬';
    probe.onclick = () => { info.textContent = localStatus(); };
    const active = () => input.value.trim().replace(/^Bearer\s+/i,'') === marker;
    function refresh() {
      const on = active();
      if (row) row.style.display = on ? 'none' : '';
      choose.textContent = on ? '退出桥接' : '使用智绘姬 ComfyUI';
      choose.disabled = !on && !!input.value.trim();
      choose.style.opacity = choose.disabled ? '0.5' : '1';
      info.textContent = on ? '桥接已启用 · 支持逐图画幅 · 模型与采样由智绘姬工作流决定。' :
        choose.disabled ? '已保留原密钥。切换前请自行备份并清空此栏。' : '当前未启用桥接。';
    }
    choose.onclick = () => {
      if (!active() && input.value.trim()) return;
      input.value = active() ? '' : marker;
      input.dispatchEvent(new Event('input', {bubbles:true}));
      refresh();
    };
    label.after(panel);
    input.addEventListener('input', refresh);
    refresh();
  }
  const selector = 'input[type="password"], input[type="text"]';
  function scan(root) {
    if (root.matches?.(selector)) enhance(root);
    root.querySelectorAll?.(selector).forEach(enhance);
  }
  new MutationObserver(records => {
    for (const r of records) {
      const field = r.target.closest?.('label, .field');
      if (field) scan(field);
      else for (const n of r.addedNodes) if (n.nodeType === 1) scan(n);
    }
  }).observe(document, {subtree:true, childList:true});
  scan(document);
})();
