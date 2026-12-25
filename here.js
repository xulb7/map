/* «أنا هنا»: تحديد الموقع بدون باركود (من قائمة القاعات أو بالضغط على الخريطة) */
(function () {
  'use strict';
  const modal = document.getElementById('qrModal');
  if (!modal || !window.PDR) return;
  const content = modal.querySelector('.modal-content');
  content.style.cssText += ';max-height:85vh;overflow-y:auto';

  const box = document.createElement('div');
  box.id = 'here-box';
  box.innerHTML =
    '<h3>أنا هنا 📍</h3><p>ما فيه باركود قريب؟ حددي مكانك بنفسك.</p>' +
    '<select id="here-room" aria-label="أقرب قاعة لك"><option value="">اختاري القاعة اللي جنبك...</option></select>' +
    '<button type="button" id="here-tap" class="test-btn"><i class="fa-solid fa-hand-pointer"></i> أو اضغطي على الخريطة</button>';
  content.prepend(box);

  const css = document.createElement('style');
  css.textContent =
    '#here-box{display:flex;flex-direction:column;gap:10px;margin-bottom:16px;padding-bottom:16px;border-bottom:1px solid #334155}' +
    '#here-box h3,#here-box p{margin:0}' +
    '#here-room{width:100%;padding:12px;border-radius:10px;border:1px solid #334155;background:#0f172a;color:#f1f5f9;font-family:inherit;font-size:16px}' +
    '#here-bar{position:fixed;left:16px;right:16px;bottom:calc(90px + env(safe-area-inset-bottom,0px));z-index:200;display:flex;gap:10px;align-items:center;justify-content:space-between;padding:12px 16px;border-radius:14px;background:#0f172a;color:#f1f5f9;border:1px solid #10b981;font-family:inherit;direction:rtl}' +
    '#here-bar button{background:none;border:1px solid #ef4444;color:#fca5a5;border-radius:10px;padding:6px 14px;font-family:inherit}';
  document.head.appendChild(css);

  const select = box.querySelector('#here-room');
  function fill() {
    if (select.options.length > 1) return;
    for (const b in campusData) for (const f in campusData[b]) {
      const group = document.createElement('optgroup');
      group.label = 'مبنى ' + b + ' - ' + f;
      campusData[b][f].rooms.forEach(r => {
        const name = typeof roomName === 'function' ? roomName(r) : '';
        group.appendChild(new Option(r.id + (name ? ' - ' + name : ''), r.id));
      });
      select.appendChild(group);
    }
  }
  const openModal = window.openQrModal;
  window.openQrModal = function () { stop(); fill(); select.value = ''; openModal(); content.scrollTop = 0; };

  select.onchange = () => {
    if (!select.value) return;
    closeQrModal();
    PDR.applyParams(new URLSearchParams({ from: select.value }));
  };

  /* ---------- الضغط على الخريطة ---------- */
  const map = document.getElementById('mapWrapper');
  let bar = null, down = null;
  function stop() { if (bar) { bar.remove(); bar = null; } down = null; }
  box.querySelector('#here-tap').onclick = () => {
    closeQrModal();
    stop();
    bar = document.createElement('div');
    bar.id = 'here-bar';
    bar.innerHTML = '<span>اضغطي على مكانك في الخريطة</span><button type="button">إلغاء</button>';
    bar.querySelector('button').onclick = stop;
    document.body.appendChild(bar);
  };
  map.addEventListener('pointerdown', e => { if (bar) down = { x: e.clientX, y: e.clientY }; }, true);
  // نلتقط الضغطة قبل القاعات، والسحب للتحريك ما يُحسب
  map.addEventListener('click', e => {
    if (!bar) return;
    e.stopPropagation(); e.preventDefault();
    if (down && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) return;
    const svg = document.getElementById('navigationSvg');
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
    stop();
    PDR.applyParams(new URLSearchParams({ bldg: selectedBldg, floor: selectedFloor, x: p.x, y: p.y }));
  }, true);
})();
