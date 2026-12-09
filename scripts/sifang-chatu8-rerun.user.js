// ==UserScript==
// @name         四方世界 · 智绘姬重跑插图
// @namespace    four-cornered-world/chatu8-floor-image
// @version      1.0.0
// @description  从指定楼层的现有正文重跑智绘姬的图片生成。
// @match        https://play.four-cornered.world/*
// @run-at       document-idle
// @noframes
// @grant        none
// ==/UserScript==

(() => {
  'use strict';

  const footerSelector = 'article.reply[data-id] > footer.foot';
  const buttonSelector = '[data-fcw-rerun-illustration]';
  const menuSelector = '.st-chatu8-click-trigger-overlay';

  function openImageMenu(room, roomWindow, text) {
    const rect = text.getBoundingClientRect();
    text.dispatchEvent(new roomWindow.MouseEvent('dblclick', {
      bubbles: true,
      cancelable: true,
      view: roomWindow,
      detail: 2,
      clientX: Math.round(rect.left + rect.width / 2),
      clientY: Math.round(rect.top + Math.min(20, rect.height / 2)),
    }));
    return room.querySelector(menuSelector);
  }

  async function rerunImage(floor) {
    const floorId = floor.dataset.id;
    if (!/^\d+$/.test(floorId || '')) {
      alert('找不到这条回复的楼层编号。');
      return;
    }

    const frame = [...document.querySelectorAll('iframe[title="酒馆插件"]')].find(element => {
      const url = new URL(element.src, location.href);
      return url.origin === location.origin && url.pathname === '/tavern.html';
    });
    const room = frame?.contentDocument;
    const roomWindow = frame?.contentWindow;
    if (!room || !roomWindow) {
      alert('智绘姬的插件窗口还未就绪。请检查该存档中是否已启用智绘姬。');
      return;
    }

    const messageSelector = `#chat > .mes[mesid="${floorId}"][is_user="false"] .mes_text`;
    const message = room.querySelector(messageSelector);
    if (!message?.textContent.trim()) {
      alert('智绘姬还没有收到这楼正文。等主持回复完成后再试。');
      return;
    }
    if (room.querySelector(menuSelector)) {
      alert('智绘姬已有一个正文菜单打开。关闭后再试。');
      return;
    }

    let menu = openImageMenu(room, roomWindow, message);
    if (!menu) {
      // 智绘姬每三秒扫描一次新楼层，给刚显示的正文一次补绑时间。
      await new Promise(resolve => setTimeout(resolve, 3200));
      if (!floor.isConnected || frame.contentDocument !== room || room.querySelector(menuSelector)) return;
      const currentMessage = room.querySelector(messageSelector);
      if (currentMessage !== message) {
        alert('这楼的正文已经变动，请重新点击「重跑插图」。');
        return;
      }
      menu = openImageMenu(room, roomWindow, currentMessage);
    }

    const imageAction = [...(menu?.querySelectorAll('.st-chatu8-click-trigger-button') || [])]
      .find(button => button.textContent.trim() === '图片生成');
    if (imageAction) {
      imageAction.click();
      return;
    }
    menu?.click();
    alert('未找到智绘姬的「图片生成」入口。请在智绘姬 → 正则开启「点击触发开关」后再试。');
  }

  function addButtons() {
    for (const footer of document.querySelectorAll(footerSelector)) {
      if (footer.querySelector(buttonSelector)) continue;
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.fcwRerunIllustration = '';
      button.textContent = '重跑插图';
      button.title = '用本楼已经生成的正文重新运行智绘姬插图';
      button.addEventListener('click', async event => {
        event.stopPropagation();
        button.disabled = true;
        try {
          await rerunImage(footer.parentElement);
        } finally {
          button.disabled = false;
        }
      });
      footer.insertBefore(button, footer.querySelector('.floor'));
    }
  }

  let pending = 0;
  new MutationObserver(records => {
    const changed = records.some(record =>
      (record.target instanceof Element && record.target.matches(footerSelector)) ||
      [...record.addedNodes].some(node =>
        node instanceof Element && (node.matches(footerSelector) || node.querySelector(footerSelector)),
      ),
    );
    if (!changed || pending) return;
    pending = requestAnimationFrame(() => {
      pending = 0;
      addButtons();
    });
  }).observe(document.body, {childList: true, subtree: true});
  addButtons();
})();
