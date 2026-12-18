/* splash.js - شاشة بداية مسار
   ملف مستقل يستبدل splash.js القديم بنفس الاسم.
   بعد ما تختفي الشاشة يطلق الحدث masar:splash-done اللي تنتظره الجولة (tour.js).
*/
(function () {
  'use strict';

  var CONFIG = {
    logo: 'icon-512.png',
    name: 'مسار',
    developerText: 'Developer: Taif Saleh Alotaibi',
    duration: 2200,
    fade: 350,
    navy: '#0B2350',
    green: '#0A3F2C',
    mint: '#8FE0C0'
  };

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function setThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.setAttribute('name', 'theme-color');
      document.head.appendChild(meta);
    }
    meta.setAttribute('content', CONFIG.navy);
  }

  function injectCss() {
    var css = [
      '#masar-splash{position:fixed;inset:0;z-index:2147483600;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0;',
      'background:linear-gradient(160deg,' + CONFIG.navy + ' 0%,' + CONFIG.navy + ' 55%,' + CONFIG.green + ' 100%);',
      'color:#fff;font-family:inherit;direction:rtl;text-align:center;transition:opacity ' + CONFIG.fade + 'ms ease;}',
      '#masar-splash.out{opacity:0;}',
      '#masar-splash *{box-sizing:border-box;}',
      '#masar-splash img{width:112px;height:112px;border-radius:26px;display:block;}',
      '#masar-splash .ms-name{font-size:46px;font-weight:700;line-height:1.2;margin:20px 0 0;}',
      '#masar-splash .ms-dev{position:absolute;bottom:max(28px,env(safe-area-inset-bottom));left:0;right:0;direction:ltr;font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;font-size:12px;letter-spacing:1.5px;color:rgba(255,255,255,.5);}',
      '#masar-splash .ms-bar{position:absolute;bottom:max(84px,env(safe-area-inset-bottom));width:132px;height:3px;border-radius:2px;background:rgba(255,255,255,.14);overflow:hidden;}',
      '#masar-splash .ms-bar i{display:block;height:100%;width:' + (reduceMotion ? '100%' : '0') + ';background:' + CONFIG.mint + ';border-radius:2px;}'
    ].join('');
    var s = document.createElement('style');
    s.id = 'masar-splash-css';
    s.textContent = css;
    document.head.appendChild(s);
  }

  function build() {
    var el = document.createElement('div');
    el.id = 'masar-splash';
    el.setAttribute('role', 'status');
    el.setAttribute('aria-label', 'جاري تحميل مسار');

    var img = document.createElement('img');
    img.src = CONFIG.logo;
    img.alt = '';
    el.appendChild(img);

    var name = document.createElement('div');
    name.className = 'ms-name';
    name.textContent = CONFIG.name;
    el.appendChild(name);

    var dev = document.createElement('div');
    dev.className = 'ms-dev';
    dev.textContent = CONFIG.developerText;
    el.appendChild(dev);

    var bar = document.createElement('div');
    bar.className = 'ms-bar';
    bar.appendChild(document.createElement('i'));
    el.appendChild(bar);

    document.body.appendChild(el);
    return el;
  }

  function run() {
    setThemeColor();
    injectCss();
    var el = build();
    var fill = el.querySelector('.ms-bar i');
    var done = false;

    if (!reduceMotion) {
      fill.style.transition = 'width ' + CONFIG.duration + 'ms linear';
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { fill.style.width = '100%'; });
      });
    }

    function finish() {
      if (done) return;
      done = true;
      el.classList.add('out');
      setTimeout(function () {
        if (el.parentNode) el.parentNode.removeChild(el);
        var css = document.getElementById('masar-splash-css');
        if (css && css.parentNode) css.parentNode.removeChild(css);
        try { document.dispatchEvent(new CustomEvent('masar:splash-done')); } catch (e) {}
      }, reduceMotion ? 0 : CONFIG.fade);
    }

    el.addEventListener('click', finish);
    setTimeout(finish, CONFIG.duration);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }
})();
