/* tour.js - الجولة التعريفية لمسار
   ملف مستقل: يحقن تنسيقه بنفسه ولا يلمس الخريطة ولا التتبع.
   الاستخدام: أضيفي في آخر index.html قبل </body> السطر:
   <script src="tour.js"></script>
*/
(function () {
  'use strict';

  var CONFIG = {
    logo: 'icon-512.png',
    storageKey: 'masar_tour_seen_v1',
    autoStart: true,
    delay: 2600
  };

  var STEPS = [
    {
      title: 'أهلاً بك في مسار',
      text: 'دليلك داخل الكلية، من أول خطوة لين توصلين لوجهتك بدون ما تضيعين.',
      visual: function () {
        return '<div class="mt-logo"><img src="' + CONFIG.logo + '" alt="أيقونة مسار" width="100" height="100"><span>مسار</span></div>';
      }
    },
    {
      title: 'امسحي رمز QR',
      text: 'تلقين بطاقة QR عند المدخل أو الدرج. امسحيها وبنعرف وين أنتِ بالضبط.',
      visual: function () {
        return '<div class="mt-qr"><svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="#185FA5" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="6" height="6" rx="1"/><rect x="15" y="3" width="6" height="6" rx="1"/><rect x="3" y="15" width="6" height="6" rx="1"/><path d="M15 15h2v2h-2zM19 15h2M15 19h2M19 19h2v2"/></svg></div>';
      }
    },
    {
      title: 'اختاري وجهتك',
      text: 'اختاري المعمل أو المكتب أو القاعة من القائمة، أو من الأزرار السريعة.',
      visual: function () {
        return '<div class="mt-chips"><span>المصلى</span><span class="on">المكتبة</span><span>معمل حاسب</span></div>';
      }
    },
    {
      title: 'اتبعي الخط الأخضر',
      text: 'امشي مع الخط وبيتحرك معك اتجاهك لحظة بلحظة لين تصلين.',
      visual: function () {
        return '<svg width="220" height="130" viewBox="0 0 220 130" role="img" aria-label="مسار أخضر ينتهي بنقطة وصول"><path d="M30 105 L30 62 L120 62 L120 28 L190 28" fill="none" stroke="#1D9E75" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="1 11"/><circle cx="30" cy="105" r="10" fill="#185FA5"/><circle cx="30" cy="105" r="4" fill="#E6F1FB"/><circle cx="190" cy="28" r="12" fill="#1D9E75"/><circle cx="190" cy="28" r="4.5" fill="#FFFFFF"/></svg>';
      }
    }
  ];

  var CSS = [
    '#masar-tour{position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;background:rgba(11,35,80,.55);padding:16px;font-family:inherit;direction:rtl;}',
    '#masar-tour *{box-sizing:border-box;}',
    '#masar-tour .mt-card{width:100%;max-width:320px;max-height:100%;overflow:auto;background:#fff;color:#0B2350;border-radius:24px;padding-bottom:max(18px,env(safe-area-inset-bottom));}',
    '#masar-tour .mt-top{display:flex;justify-content:space-between;align-items:center;padding:14px 18px 0;}',
    '#masar-tour .mt-count{font-size:12px;color:#5b6b7a;}',
    '#masar-tour .mt-skip{border:0;background:transparent;color:#5b6b7a;font:inherit;font-size:13px;padding:6px;cursor:pointer;}',
    '#masar-tour .mt-body{padding:8px 22px 6px;text-align:center;}',
    '#masar-tour .mt-viz{height:170px;border-radius:16px;background:#E6F1FB;display:flex;align-items:center;justify-content:center;margin-bottom:18px;}',
    '#masar-tour .mt-logo{display:flex;flex-direction:column;align-items:center;gap:8px;}',
    '#masar-tour .mt-logo img{border-radius:22px;display:block;}',
    '#masar-tour .mt-logo span{font-size:22px;font-weight:600;color:#185FA5;}',
    '#masar-tour .mt-qr{width:84px;height:84px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;}',
    '#masar-tour .mt-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;padding:0 14px;}',
    '#masar-tour .mt-chips span{background:#fff;color:#0B2350;font-size:13px;padding:8px 14px;border-radius:20px;border:1px solid rgba(11,35,80,.12);}',
    '#masar-tour .mt-chips span.on{background:#1D9E75;color:#fff;border-color:#1D9E75;}',
    '#masar-tour .mt-title{font-size:18px;font-weight:600;margin:0 0 6px;}',
    '#masar-tour .mt-text{font-size:14px;line-height:1.7;color:#5b6b7a;margin:0;min-height:72px;}',
    '#masar-tour .mt-dots{display:flex;justify-content:center;gap:6px;padding:8px 0 14px;}',
    '#masar-tour .mt-dots i{display:block;width:6px;height:6px;border-radius:3px;background:rgba(11,35,80,.2);}',
    '#masar-tour .mt-dots i.on{width:20px;background:#185FA5;}',
    '#masar-tour .mt-actions{display:flex;gap:8px;padding:0 18px;}',
    '#masar-tour .mt-next{flex:1;height:44px;border:0;border-radius:12px;background:#185FA5;color:#fff;font:inherit;font-size:15px;font-weight:600;cursor:pointer;}',
    '#masar-tour .mt-back{width:44px;height:44px;border:1px solid rgba(11,35,80,.2);border-radius:12px;background:#fff;color:#0B2350;font:inherit;font-size:18px;cursor:pointer;}',
    '#masar-tour button:focus-visible{outline:3px solid #1D9E75;outline-offset:2px;}'
  ].join('\n');

  var root = null;
  var index = 0;
  var lastFocus = null;
  var started = false;

  function seen() {
    try { return localStorage.getItem(CONFIG.storageKey) === '1'; } catch (e) { return false; }
  }

  function markSeen() {
    try { localStorage.setItem(CONFIG.storageKey, '1'); } catch (e) {}
  }

  function injectCss() {
    if (document.getElementById('masar-tour-css')) return;
    var s = document.createElement('style');
    s.id = 'masar-tour-css';
    s.textContent = CSS;
    document.head.appendChild(s);
  }

  function build() {
    root = document.createElement('div');
    root.id = 'masar-tour';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'جولة تعريفية في مسار');
    root.innerHTML =
      '<div class="mt-card">' +
        '<div class="mt-top"><span class="mt-count"></span><button type="button" class="mt-skip">تخطي</button></div>' +
        '<div class="mt-body"><div class="mt-viz"></div><p class="mt-title"></p><p class="mt-text"></p></div>' +
        '<div class="mt-dots"></div>' +
        '<div class="mt-actions"><button type="button" class="mt-next">التالي</button><button type="button" class="mt-back" aria-label="السابق">&rsaquo;</button></div>' +
      '</div>';
    document.body.appendChild(root);

    var dots = root.querySelector('.mt-dots');
    for (var n = 0; n < STEPS.length; n++) dots.appendChild(document.createElement('i'));

    root.querySelector('.mt-next').addEventListener('click', next);
    root.querySelector('.mt-back').addEventListener('click', back);
    root.querySelector('.mt-skip').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
  }

  function render() {
    var s = STEPS[index];
    var last = index === STEPS.length - 1;
    root.querySelector('.mt-viz').innerHTML = s.visual();
    root.querySelector('.mt-title').textContent = s.title;
    root.querySelector('.mt-text').textContent = s.text;
    root.querySelector('.mt-count').textContent = (index + 1) + ' من ' + STEPS.length;
    root.querySelector('.mt-next').textContent = last ? 'ابدئي الآن' : 'التالي';
    root.querySelector('.mt-back').style.visibility = index === 0 ? 'hidden' : 'visible';
    root.querySelector('.mt-skip').style.visibility = last ? 'hidden' : 'visible';
    var dots = root.querySelectorAll('.mt-dots i');
    for (var n = 0; n < dots.length; n++) dots[n].className = n === index ? 'on' : '';
  }

  function next() {
    if (index >= STEPS.length - 1) { close(); return; }
    index++;
    render();
  }

  function back() {
    if (index > 0) { index--; render(); }
  }

  function onKey(e) {
    if (e.key === 'Escape') close();
  }

  function close() {
    if (!root) return;
    markSeen();
    document.removeEventListener('keydown', onKey);
    root.parentNode.removeChild(root);
    root = null;
    started = false;
    if (lastFocus && lastFocus.focus) { try { lastFocus.focus(); } catch (e) {} }
    try { document.dispatchEvent(new CustomEvent('masar:tour-done')); } catch (e) {}
  }

  function start(force) {
    if (started) return;
    if (!force && seen()) return;
    started = true;
    lastFocus = document.activeElement;
    injectCss();
    index = 0;
    build();
    render();
    root.querySelector('.mt-next').focus();
  }

  window.MasarTour = {
    start: function () { start(true); },
    reset: function () { try { localStorage.removeItem(CONFIG.storageKey); } catch (e) {} }
  };

  function auto() {
    if (!CONFIG.autoStart || seen()) return;
    var timer = setTimeout(function () { start(false); }, CONFIG.delay);
    document.addEventListener('masar:splash-done', function () {
      clearTimeout(timer);
      start(false);
    }, { once: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', auto);
  } else {
    auto();
  }
})();
