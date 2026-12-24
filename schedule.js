/* جدول الطالب + تنبيه قبل المحاضرة بـ 5 دقايق + تسجيل PWA
   الاستخدام: أضف في index.html قبل </body>:
   <link rel="stylesheet" href="schedule.css"><script src="schedule.js"></script> */
(function () {
  const KEY = 'studentSchedule_v1';
  const NOTIFIED = 'studentSchedule_notified_v1';
  const LEAD_MIN = 5;
  const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } };
  const save = l => { try { localStorage.setItem(KEY, JSON.stringify(l)); } catch (e) {} };

  // ---------- PWA ----------
  let swReg = null;
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('sw.js').then(r => { swReg = r; }).catch(() => {});
  }
  if (!document.querySelector('link[rel=manifest]')) {
    const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.json'; document.head.appendChild(l);
  }
  if (!document.querySelector('meta[name=theme-color]')) {
    const m = document.createElement('meta'); m.name = 'theme-color'; m.content = '#050f26'; document.head.appendChild(m);
  }
  let installEvt = null;
  window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; render(); });

  // ---------- الواجهة ----------
  const btn = document.createElement('button');
  btn.id = 'sch-btn'; btn.innerHTML = '<i class="fa-solid fa-calendar-days"></i>'; btn.title = 'جدولي'; btn.setAttribute('aria-label', 'جدولي');
  const modal = document.createElement('div');
  modal.id = 'sch-modal';
  modal.innerHTML = `
    <div id="sch-box">
      <div class="sch-head"><h3>جدولي الدراسي</h3><button id="sch-close" aria-label="إغلاق">✕</button></div>
      <div id="sch-tabs">${DAYS.slice(0, 5).map((d, i) => `<button data-day="${i}">${d}</button>`).join('')}</div>
      <ul id="sch-list"></ul>
      <button class="sch-primary" id="sch-open">+ إضافة محاضرة</button>
      <div id="sch-form" hidden>
        <label>المادة<input id="sch-name" list="sch-subjects" placeholder="اختاري أو اكتبي اسم المادة"></label>
        <datalist id="sch-subjects"></datalist>
        <label>الأيام</label>
        <div class="sch-chips" id="sch-days">${DAYS.slice(0, 5).map((d, i) => `<button data-day="${i}">${d}</button>`).join('')}</div>
        <label>الوقت</label>
        <div class="sch-chips" id="sch-slots">
          <button dir="ltr" data-s="07:30" data-e="09:10">7:30 - 9:10</button>
          <button dir="ltr" data-s="09:15" data-e="12:35">9:15 - 12:35</button>
          <button data-s="">وقت ثاني</button>
        </div>
        <input id="sch-time" type="time" aria-label="وقت البداية" hidden>
        <label>القاعة (اختياري)<select id="sch-room"></select></label>
        <button class="sch-primary" id="sch-add">حفظ</button>
      </div>
      <div id="sch-status"></div>
      <div id="sch-actions">
        <button class="sch-ghost" id="sch-notif">تفعيل التنبيهات</button>
        <button class="sch-ghost" id="sch-install" style="display:none">تثبيت التطبيق</button>
      </div>
    </div>`;
  document.body.appendChild(btn);
  document.body.appendChild(modal);
  const $ = id => modal.querySelector('#' + id);

  const today = new Date().getDay();
  let viewDay = today < 5 ? today : 0, slot = null;

  // القاعات من بيانات الخريطة
  function findRoom(id) {
    if (typeof campusData === 'undefined') return null;
    for (const b in campusData) for (const f in campusData[b]) {
      const r = campusData[b][f].rooms.find(x => x.id === id);
      if (r) return { b, floor: f, id };
    }
    return null;
  }
  function fillChoices() {
    if (typeof campusData !== 'undefined' && !$('sch-room').options.length) {
      $('sch-room').innerHTML = '<option value="">بدون قاعة</option>' + Object.keys(campusData).map(b =>
        Object.keys(campusData[b]).map(f => `<optgroup label="مبنى ${b} - ${f}">` +
          campusData[b][f].rooms.map(r => `<option value="${esc(r.id)}">${esc(r.id)}${roomName(r) ? ' - ' + esc(roomName(r)) : ''}</option>`).join('') +
          '</optgroup>').join('')).join('');
    }
    const g = window.MASAR_GUIDE;
    if (g && g.majors) {
      const names = new Set(g.majors.flatMap(m => m.levels.flatMap(l => l.courses.map(c => c[1]))));
      $('sch-subjects').innerHTML = [...names].map(n => `<option value="${esc(n)}">`).join('');
    }
  }
  function goToRoom(o) {
    modal.classList.remove('open');
    selectBuilding(o.b);
    selectedFloor = o.floor;
    renderFloorsMenu();
    renderBlueprint();
    setTimeout(() => { document.getElementById('roomDropdown').value = o.id; highlightAndRoute(); }, 100);
  }

  function render() {
    const list = load().filter(x => x.day === viewDay).sort((a, b) => a.time.localeCompare(b.time));
    modal.querySelectorAll('#sch-tabs button').forEach(b => b.classList.toggle('on', +b.dataset.day === viewDay));
    $('sch-list').innerHTML = list.length ? list.map(x =>
      `<li><div class="sch-t">${x.time}${x.end ? '<br>' + x.end : ''}</div><div class="sch-m"><b>${esc(x.name)}</b>${x.room ? `<small>القاعة ${esc(x.room)}</small>` : ''}</div>` +
      (findRoom(x.room) ? `<button class="sch-go" data-room="${esc(x.room)}">ودّيني</button>` : '') +
      `<button class="sch-del" data-id="${x.id}" aria-label="حذف"><i class="fa-solid fa-trash-can"></i></button></li>`
    ).join('') : '<li class="sch-empty">ما عندك محاضرات هذا اليوم</li>';
    const p = 'Notification' in window ? Notification.permission : 'unsupported';
    $('sch-status').textContent =
      p === 'granted' ? `التنبيهات مفعّلة (قبل المحاضرة بـ ${LEAD_MIN} دقايق). خلي الموقع مفتوح أو مثبّت.` :
      p === 'denied' ? 'التنبيهات محظورة من إعدادات المتصفح.' :
      p === 'unsupported' ? 'متصفحك ما يدعم التنبيهات.' : 'فعّلي التنبيهات عشان توصلك رسالة قبل المحاضرة.';
    $('sch-install').style.display = installEvt ? '' : 'none';
  }
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  btn.onclick = () => { render(); modal.classList.add('open'); };
  $('sch-close').onclick = () => modal.classList.remove('open');
  modal.addEventListener('click', e => { if (e.target === modal) modal.classList.remove('open'); });

  const chips = sel => modal.querySelectorAll(sel + ' button');
  $('sch-tabs').onclick = e => { if (e.target.dataset.day) { viewDay = +e.target.dataset.day; render(); } };
  $('sch-open').onclick = () => {
    fillChoices();
    $('sch-form').hidden = !$('sch-form').hidden;
    chips('#sch-days').forEach(b => b.classList.toggle('on', +b.dataset.day === viewDay));
    if (!$('sch-form').hidden) $('sch-form').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };
  $('sch-days').onclick = e => { if (e.target.dataset.day) e.target.classList.toggle('on'); };
  $('sch-slots').onclick = e => {
    if (e.target.dataset.s === undefined) return;
    slot = e.target.dataset;
    chips('#sch-slots').forEach(b => b.classList.toggle('on', b === e.target));
    $('sch-time').hidden = !!slot.s;
  };

  $('sch-add').onclick = () => {
    const name = $('sch-name').value.trim(), time = slot && (slot.s || $('sch-time').value);
    const days = [...chips('#sch-days')].filter(b => b.classList.contains('on')).map(b => +b.dataset.day);
    if (!name || !time || !days.length) { alert('اكتبي المادة واختاري اليوم والوقت'); return; }
    const l = load();
    days.forEach((day, i) => l.push({ id: Date.now().toString(36) + i, name, day, time, end: (slot.s && slot.e) || '', room: $('sch-room').value }));
    save(l);
    $('sch-name').value = ''; $('sch-form').hidden = true;
    viewDay = days[0]; render();
  };
  $('sch-list').onclick = e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.room) { const o = findRoom(b.dataset.room); if (o) goToRoom(o); return; }
    if (confirm('تحذفين المحاضرة؟')) { save(load().filter(x => x.id !== b.dataset.id)); render(); }
  };
  $('sch-notif').onclick = async () => {
    if (!('Notification' in window)) return render();
    await Notification.requestPermission(); render(); check();
  };
  $('sch-install').onclick = async () => {
    if (!installEvt) return;
    installEvt.prompt(); await installEvt.userChoice; installEvt = null; render();
  };

  // ---------- التنبيهات ----------
  function notified() { try { return JSON.parse(localStorage.getItem(NOTIFIED)) || {}; } catch (e) { return {}; } }
  async function notify(item) {
    const opts = {
      body: `${item.name} الساعة ${item.time}${item.room ? ' - القاعة ' + item.room : ''}`,
      icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: item.id, lang: 'ar', dir: 'rtl', vibrate: [200, 100, 200]
    };
    const title = `محاضرتك بعد ${LEAD_MIN} دقايق`;
    try {
      const reg = swReg || (await navigator.serviceWorker.getRegistration());
      if (reg) return reg.showNotification(title, opts);
    } catch (e) {}
    try { new Notification(title, opts); } catch (e) {}
  }
  function check() {
    if (!('Notification' in window) || Notification.permission !== 'granted') return;
    const now = new Date(), today = now.getDay();
    const stamp = now.toISOString().slice(0, 10);
    const done = notified();
    for (const k in done) if (!k.endsWith(stamp)) delete done[k]; // تنظيف أيام قديمة
    for (const it of load()) {
      if (it.day !== today) continue;
      const [h, m] = it.time.split(':').map(Number);
      const start = new Date(now); start.setHours(h, m, 0, 0);
      const diff = (start - now) / 60000;
      const key = it.id + '_' + stamp;
      if (diff <= LEAD_MIN && diff > 0 && !done[key]) { done[key] = 1; notify(it); }
    }
    try { localStorage.setItem(NOTIFIED, JSON.stringify(done)); } catch (e) {}
  }
  setInterval(check, 20000);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); });
  check();
})();
