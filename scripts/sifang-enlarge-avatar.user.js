// ==UserScript==
// @name         四方世界 · 放大气泡头像
// @namespace    four-cornered-world/bubble-avatar-preview
// @version      1.0.0
// @description  点击主线对话气泡的头像图片，查看完整大图。
// @match        https://play.four-cornered.world/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const avatarWindow = 'article.reply .say > .sitter > .win';
  const previewId = 'fcw-bubble-avatar-preview';

  const style = document.createElement('style');
  style.textContent = `
    ${avatarWindow}:has(> img),
    ${avatarWindow} > img {
      cursor: zoom-in !important;
    }

    #${previewId} {
      padding: 0;
      border: 1px solid #6b563a;
      border-radius: 10px;
      max-width: 94vw;
      background: #191613;
      color: #f6eee2;
      box-shadow: 0 12px 55px #0009;
      font: 16px/1.4 system-ui, sans-serif;
    }

    #${previewId}::backdrop {
      background: rgba(12, 10, 8, 0.84);
    }

    #${previewId} .fcw-avatar-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 14px;
      padding: 6px 8px 6px 14px;
    }

    #${previewId} .fcw-avatar-name {
      min-width: 0;
      overflow-wrap: anywhere;
    }

    #${previewId} button {
      flex: none;
      display: grid;
      place-items: center;
      width: 42px;
      height: 42px;
      padding: 0;
      border: 0;
      border-radius: 5px;
      background: transparent;
      color: inherit;
      font: 27px/1 system-ui, sans-serif;
      cursor: pointer;
    }

    #${previewId} button:hover {
      background: #ffffff24;
    }

    #${previewId} button:focus-visible {
      outline: 2px solid #d8b866;
      outline-offset: -3px;
    }

    #${previewId} img {
      display: block;
      width: min(92vw, 1200px, calc(80dvh * var(--fcw-avatar-ratio, 1)));
      height: auto;
      margin: 0 auto;
    }

    #${previewId} img[hidden],
    #${previewId} .fcw-avatar-status:empty {
      display: none;
    }

    #${previewId} .fcw-avatar-status {
      margin: 0;
      padding: 18px 32px;
    }
  `;
  document.head.append(style);

  const dialog = document.createElement('dialog');
  dialog.id = previewId;

  const bar = document.createElement('header');
  bar.className = 'fcw-avatar-bar';

  const title = document.createElement('strong');
  title.className = 'fcw-avatar-name';
  title.id = `${previewId}-title`;
  dialog.setAttribute('aria-labelledby', title.id);

  const closeButton = document.createElement('button');
  closeButton.type = 'button';
  closeButton.textContent = '×';
  closeButton.setAttribute('aria-label', '关闭头像预览');
  closeButton.autofocus = true;
  bar.append(title, closeButton);

  const picture = document.createElement('img');
  picture.hidden = true;
  picture.draggable = false;

  const status = document.createElement('p');
  status.className = 'fcw-avatar-status';
  status.setAttribute('role', 'status');
  dialog.append(bar, picture, status);
  document.body.append(dialog);

  picture.addEventListener('load', () => {
    if (!dialog.open || !picture.naturalWidth || !picture.naturalHeight) return;
    const ratio = picture.naturalWidth / picture.naturalHeight;
    picture.style.setProperty('--fcw-avatar-ratio', String(ratio));
    picture.hidden = false;
    status.textContent = '';
  });

  picture.addEventListener('error', () => {
    if (dialog.open) status.textContent = '头像加载失败';
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    event.preventDefault();
    event.stopPropagation();
    dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (dialog.open) return;
    picture.hidden = true;
    picture.removeAttribute('src');
    status.textContent = '';
  });

  // Intercept the image area before the game's click handler on the full portrait panel.
  document.addEventListener('click', (event) => {
    if (!(event.target instanceof Element) || dialog.open) return;
    const avatar = event.target.closest(avatarWindow);
    const original = avatar?.querySelector(':scope > img');
    const src = original?.currentSrc || original?.getAttribute('src');
    if (!src) return;

    event.preventDefault();
    event.stopPropagation();

    const name = avatar.parentElement.querySelector(':scope > .tab')?.textContent.trim();
    title.textContent = name || '气泡头像';
    picture.alt = name ? `${name}的气泡头像` : '气泡头像';
    picture.hidden = true;
    status.textContent = '正在加载头像…';
    dialog.showModal();
    picture.src = src;
  }, true);
})();
