/* الشريط السفلي: جدولي / المساعد / الدليل / المفتاح */
(function () {
  var legend;
  // إغلاق أي نافذة/لوحة مفتوحة من الشريط السفلي قبل فتح غيرها
  function closeAll(except) {
    var m = document.getElementById('sch-modal');
    if (except !== 'sch' && m && m.classList.contains('open')) m.classList.remove('open');
    if (except !== 'ai' && window.MasarAssistant && document.querySelector('#masar-ai .mai-panel.mai-open')) {
      try { window.MasarAssistant.close(); } catch (e) {}
    }
    if (except !== 'guide' && window.MasarGuide) { try { window.MasarGuide.close(); } catch (e) {} }
    if (except !== 'legend' && legend) legend.style.display = 'none';
  }
  function toggleAssistant() {
    if (!window.MasarAssistant) return;
    var open = document.querySelector('#masar-ai .mai-panel.mai-open');
    if (open) { window.MasarAssistant.close(); return; }
    closeAll('ai');
    window.MasarAssistant.open();
  }
  function openSchedule() { closeAll('sch'); var b = document.getElementById('sch-btn'); if (b) b.click(); }
  function openGuide() { closeAll('guide'); if (window.MasarGuide) window.MasarGuide.open(); }

  function buildLegend() {
    legend = document.createElement('div');
    legend.id = 'legendModal';
    legend.className = 'modal-overlay';
    legend.innerHTML =
      '<div class="modal-content lg-box">' +
        '<h3>مفتاح الخريطة</h3>' +
        '<div class="lg-row"><span class="lg-sw cat-lab"></span>معامل وورش</div>' +
        '<div class="lg-row"><span class="lg-sw cat-office"></span>مكاتب وإدارة</div>' +
        '<div class="lg-row"><span class="lg-sw cat-service"></span>خدمات (دورات مياه، مصلى، كهرباء، مخازن)</div>' +
        '<div class="lg-row"><span class="lg-sw cat-common"></span>مرافق عامة (مكتبة، ماركت، صالة رياضية، نادي)</div>' +
        '<div class="lg-row"><span class="lg-sw dean"></span>مكتب العميدة</div>' +
        '<div class="lg-row"><span class="lg-sw"></span>قاعات تدريبية وباقي القاعات</div>' +
        '<div class="lg-sub">الأيقونات</div>' +
        '<div class="lg-icons">' +
          '<span><i class="fa-solid fa-faucet"></i>دورة مياه</span>' +
          '<span><i class="fa-solid fa-mosque"></i>مصلى</span>' +
          '<span><i class="fa-solid fa-bolt"></i>غرفة كهرباء</span>' +
          '<span><i class="fa-solid fa-box"></i>مستودع / مخزن</span>' +
          '<span><i class="fa-solid fa-book"></i>المكتبة</span>' +
          '<span><i class="fa-solid fa-cart-shopping"></i>ميني ماركت</span>' +
          '<span><i class="fa-solid fa-dumbbell"></i>الصالة الرياضية</span>' +
          '<span><i class="fa-solid fa-users"></i>النادي</span>' +
        '</div>' +
        '<div class="modal-actions" style="margin-top:16px"><button class="close-btn" type="button"><i class="fa-solid fa-xmark"></i> إغلاق</button></div>' +
      '</div>';
    document.body.appendChild(legend);
    legend.addEventListener('click', function (e) { if (e.target === legend) legend.style.display = 'none'; });
    legend.querySelector('.close-btn').onclick = function () { legend.style.display = 'none'; };
  }
  function openLegend() { closeAll('legend'); if (!legend) buildLegend(); legend.style.display = 'flex'; }

  function build() {
    if (document.getElementById('masarDock')) return;
    var items = [
      { icon: 'fa-calendar-days', label: 'جدولي', act: openSchedule },
      { icon: 'fa-comments', label: 'المساعد', act: toggleAssistant },
      { icon: 'fa-book-open', label: 'الدليل', act: openGuide },
      { icon: 'fa-palette', label: 'المفتاح', act: openLegend }
    ];
    var dock = document.createElement('nav');
    dock.id = 'masarDock'; dock.className = 'dock';
    dock.setAttribute('aria-label', 'القائمة السفلية');
    items.forEach(function (it) {
      var b = document.createElement('button');
      b.type = 'button';
      b.innerHTML = '<i class="fa-solid ' + it.icon + '"></i><span>' + it.label + '</span>';
      b.addEventListener('click', it.act);
      dock.appendChild(b);
    });
    document.body.appendChild(dock);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
