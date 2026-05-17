(function () {
  if (!window.IntersectionObserver) return;

  var io;

  function initReveal() {
    if (io) io.disconnect();
    io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var delay = parseInt(el.dataset.revealDelay || '0', 10);
        setTimeout(function () { el.classList.add('revealed'); }, delay);
        io.unobserve(el);
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -48px 0px' });

    document.querySelectorAll('[data-reveal]:not(.revealed)').forEach(function (el) {
      var rect = el.getBoundingClientRect();
      // すでにビューポートより上 or すでにビューポート内にある場合は即座に表示
      if (rect.bottom < 0 || rect.top < window.innerHeight * 0.95) {
        el.classList.add('revealed');
      } else {
        io.observe(el);
      }
    });

    // フォールバック：2秒後に未表示の要素を強制表示
    setTimeout(function () {
      document.querySelectorAll('[data-reveal]:not(.revealed)').forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.bottom >= 0 && rect.top <= window.innerHeight) {
          el.classList.add('revealed');
        }
      });
    }, 2000);
  }

  function initPopStagger() {
    document.querySelectorAll('[data-pop-stagger]:not(.pop-stagger-done)').forEach(function (container) {
      container.classList.add('pop-stagger-done');
      var items = Array.from(container.querySelectorAll('[data-pop-item]'));
      if (!items.length) return;
      var gap = parseInt(container.dataset.popStagger || '80', 10);
      var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          obs.unobserve(entry.target);
          items.forEach(function (item, i) {
            setTimeout(function () { item.classList.add('pop-in'); }, i * gap);
          });
        });
      }, { threshold: 0.12 });
      obs.observe(container);
    });
  }

  window.initReveal     = initReveal;
  window.initPopStagger = initPopStagger;

  var intro = document.getElementById('piano-intro');
  if (intro) {
    var mo = new MutationObserver(function () {
      if (!document.getElementById('piano-intro')) {
        mo.disconnect();
        initReveal();
        initPopStagger();
      }
    });
    mo.observe(document.body, { childList: true });
  } else {
    initReveal();
    initPopStagger();
  }
}());
