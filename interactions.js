(function () {
  'use strict';

  // ── スクロール進捗ライン ──────────────────────────── (全デバイス)
  var progressBar = document.createElement('div');
  progressBar.className = 'scroll-progress';
  document.body.appendChild(progressBar);

  window.addEventListener('scroll', function () {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    progressBar.style.width = (max > 0 ? (window.scrollY / max) * 100 : 0) + '%';
  }, { passive: true });

  // ── ページトランジション ─────────────────────────── (全デバイス)
  var curtain = document.createElement('div');
  curtain.className       = 'page-curtain';
  curtain.style.transform = 'translateY(0)';
  document.body.appendChild(curtain);

  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      curtain.style.transition = 'transform 0.75s cubic-bezier(0.76, 0, 0.24, 1)';
      curtain.style.transform  = 'translateY(-100%)';
    });
  });

  function isInternalNav(e, a) {
    if (!a || a.tagName !== 'A' || !a.href) return false;
    if (a.target === '_blank') return false;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return false;
    var attr = a.getAttribute('href') || '';
    if (attr.startsWith('#') || attr.startsWith('mailto:') || attr.startsWith('tel:')) return false;
    try {
      var url = new URL(a.href);
      if (url.origin !== window.location.origin) return false;
      if (url.pathname === window.location.pathname) return false;
    } catch (err) { return false; }
    return true;
  }

  document.addEventListener('click', function (e) {
    var a = e.target.closest('a');
    if (!isInternalNav(e, a)) return;
    e.preventDefault();
    var dest = a.href;
    curtain.style.transition = 'none';
    curtain.style.transform  = 'translateY(100%)';
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        curtain.style.transition = 'transform 0.55s cubic-bezier(0.76, 0, 0.24, 1)';
        curtain.style.transform  = 'translateY(0)';
        setTimeout(function () { window.location.href = dest; }, 580);
      });
    });
  });

  // ── フィルムグレイン ─────────────────────────────── (イラストページ以外)
  if (!/illustration/.test(window.location.pathname)) {
    var canvas = document.createElement('canvas');
    canvas.width = canvas.height = 180;
    var ctx = canvas.getContext('2d');
    var imageData = ctx.createImageData(180, 180);
    for (var i = 0; i < imageData.data.length; i += 4) {
      var v = Math.random() * 255 | 0;
      imageData.data[i] = imageData.data[i + 1] = imageData.data[i + 2] = v;
      imageData.data[i + 3] = 255;
    }
    ctx.putImageData(imageData, 0, 0);

    var grain = document.createElement('div');
    grain.className = 'grain-overlay';
    grain.style.backgroundImage = 'url(' + canvas.toDataURL() + ')';
    document.body.appendChild(grain);
  }

  // ── ヘッダースクロールガラス効果 ─────────────────── (全デバイス)
  var header = document.querySelector('header');
  if (header) {
    window.addEventListener('scroll', function () {
      header.classList.toggle('scrolled', window.scrollY > 40);
    }, { passive: true });
  }

  // ── モバイルナビゲーション ───────────────────────── (全デバイス)
  var navToggle = document.createElement('button');
  navToggle.className = 'nav-toggle';
  navToggle.setAttribute('aria-label', 'メニュー');
  navToggle.innerHTML = '<span></span><span></span>';
  document.body.appendChild(navToggle);

  var navOverlay = document.createElement('div');
  navOverlay.className = 'nav-overlay';
  var srcNav = document.querySelector('nav ul');
  if (srcNav) {
    var overlayUl = srcNav.cloneNode(true);
    navOverlay.appendChild(overlayUl);
  }
  var overlayTag = document.createElement('p');
  overlayTag.className = 'nav-overlay-tagline';
  overlayTag.textContent = 'Illustration · Original · Fanart · Commission';
  navOverlay.appendChild(overlayTag);
  document.body.appendChild(navOverlay);

  function closeNav() {
    navOverlay.classList.remove('open');
    navToggle.classList.remove('open');
    document.body.style.overflow = '';
  }

  navToggle.addEventListener('click', function () {
    var isOpen = navOverlay.classList.toggle('open');
    navToggle.classList.toggle('open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  });

  navOverlay.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', closeNav);
  });

  // ── 著作権年を動的更新 ──────────────────────────── (全デバイス)
  document.querySelectorAll('.copyright-year').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // ── アバター画像 ──────────────────────────────────── (全デバイス)
  var avImg = document.getElementById('sbAvatarImg');
  var avSvg = document.getElementById('sbAvatarSvg');
  var rawAvatar = (window.__SITE__ || {}).avatar;
  if (avImg && avSvg && rawAvatar) {
    var safeAvatar = (function (src) {
      if (/^(javascript|data|vbscript):/i.test(src.trim())) return '';
      try {
        var u = new URL(src, window.location.origin);
        if (u.origin !== window.location.origin) return '';
        return u.pathname + u.search;
      } catch (e) { return src; }
    }(rawAvatar));
    if (safeAvatar) {
      avImg.src = safeAvatar;
      avImg.style.display = '';
      avSvg.style.display = 'none';
    }
  }

  // ── トップへ戻るボタン ───────────────────────────── (全デバイス)
  var backTop = document.createElement('button');
  backTop.className = 'back-to-top';
  backTop.setAttribute('aria-label', 'ページトップへ');
  backTop.textContent = '↑';
  document.body.appendChild(backTop);

  window.addEventListener('scroll', function () {
    backTop.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });

  backTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // ── ヒーロースパークル ────────────────────────────── (全デバイス)
  (function () {
    var hero = document.querySelector('.hero');
    if (!hero) return;

    var NS  = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'hero-sparkle');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 1000 600');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid slice');

    // 4点星のパス
    var starPath = 'M0,-14 L3,-3 L14,0 L3,3 L0,14 L-3,3 L-14,0 L-3,-3 Z';

    // cx, cy, scale, fill, opacity, animDelay
    var sparkles = [
      [80,  50,  1.2, '#F49AB3', 0.60, 0.00],
      [940, 540, 1.0, '#DDD0FF', 0.55, 0.14],
      [50,  310, 0.8, '#FFC4D8', 0.50, 0.28],
      [880, 60,  0.9, '#F49AB3', 0.55, 0.10],
      [220, 190, 0.7, '#DDD0FF', 0.45, 0.24],
      [520, 570, 0.9, '#FFC4D8', 0.50, 0.20],
      [780, 390, 0.8, '#F49AB3', 0.45, 0.36],
      [160, 80,  0.5, '#DDD0FF', 0.40, 0.44],
      [820, 150, 0.4, '#FFC4D8', 0.38, 0.38],
      [290, 520, 0.5, '#F49AB3', 0.40, 0.52],
      [685, 48,  0.4, '#DDD0FF', 0.35, 0.48],
      [110, 450, 0.4, '#FFC4D8', 0.38, 0.58],
    ];

    sparkles.forEach(function (s) {
      var g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', 'translate(' + s[0] + ',' + s[1] + ') scale(' + s[2] + ')');

      var path = document.createElementNS(NS, 'path');
      path.setAttribute('d', starPath);
      path.setAttribute('fill', s[3]);
      path.setAttribute('class', 'sparkle-star');
      path.style.animationDelay = s[5] + 's';
      path.style.opacity = s[4];

      g.appendChild(path);
      svg.appendChild(g);
    });

    hero.insertBefore(svg, hero.querySelector('.hero-content'));

    var titleEl = document.querySelector('.hero-title');
    if (!titleEl) return;

    function activateSparkles() {
      setTimeout(function () { svg.classList.add('sparkle-active'); }, 200);
    }

    if (titleEl.classList.contains('title-revealed')) {
      activateSparkles();
    } else {
      var mo = new MutationObserver(function () {
        if (titleEl.classList.contains('title-revealed')) {
          mo.disconnect();
          activateSparkles();
        }
      });
      mo.observe(titleEl, { attributes: true, attributeFilter: ['class'] });
    }
  }());

  // ── スパークルドロップ ＋ リプル ─────────────────── (全デバイス)
  document.addEventListener('click', function (e) {
    var drop = document.createElement('div');
    drop.className = 'sparkle-drop';
    drop.style.left = e.clientX + 'px';
    drop.style.top  = e.clientY + 'px';
    document.body.appendChild(drop);
    setTimeout(function () { drop.remove(); }, 700);

    [80, 160, 260].forEach(function (size, i) {
      setTimeout(function () {
        var r = document.createElement('div');
        r.className    = 'sparkle-ripple';
        r.style.left   = e.clientX + 'px';
        r.style.top    = e.clientY + 'px';
        r.style.width  = size + 'px';
        r.style.height = size + 'px';
        document.body.appendChild(r);
        setTimeout(function () { r.remove(); }, 950);
      }, i * 70);
    });
  });

  // ── マーキーストリップ ────────────────────────────────
  (function () {
    var anchor = document.querySelector('.hero, .page-hero, .home-hero');
    if (!anchor) return;
    var words = ['Illustration', 'Original', 'Fanart', 'Commission', 'Kawaii', '✦'];
    var inner = words.map(function (w) {
      return '<span class="marquee-item">' + w + '<span class="marquee-sep"></span></span>';
    }).join('');
    var track = document.createElement('div');
    track.className = 'marquee-track';
    track.innerHTML = inner + inner;
    var strip = document.createElement('div');
    strip.className = 'marquee-strip';
    strip.appendChild(track);
    anchor.insertAdjacentElement('afterend', strip);
  }());

  if (window.initReveal) window.initReveal();

  // ── ヒーロータイトル文字分解 ──────────────────────────
  (function () {
    var titleEl = document.querySelector('.hero-title');
    if (!titleEl) return;
    var idx = 0;
    titleEl.querySelectorAll('.t-word').forEach(function (wordEl) {
      wordEl.style.opacity   = '1';
      wordEl.style.transform = 'none';
      wordEl.style.animation = 'none';
      var txt = wordEl.textContent;
      wordEl.textContent = '';
      txt.split('').forEach(function (ch) {
        if (ch === ' ') {
          wordEl.appendChild(document.createTextNode(' '));
        } else {
          var s = document.createElement('span');
          s.className = 't-char';
          s.textContent = ch;
          s.style.transitionDelay = (idx * 0.04) + 's';
          wordEl.appendChild(s);
          idx++;
        }
      });
    });
    if (!document.getElementById('piano-intro')) {
      setTimeout(function () { titleEl.classList.add('title-revealed'); }, 300);
    }
  }());

  // ── 画像パーallax セットアップ ────────────────────────
  var scaleMap    = new WeakMap();
  var parallaxArr = [];

  function scanImgs() {
    document.querySelectorAll('.masonry-item img, .work-item img').forEach(function (img) {
      if (scaleMap.has(img)) return;
      var state = { scaleCur: 1, scaleTgt: 1 };
      scaleMap.set(img, state);
      parallaxArr.push(img);
      img.parentElement.addEventListener('mouseenter', function () { state.scaleTgt = 1.05; });
      img.parentElement.addEventListener('mouseleave', function () { state.scaleTgt = 1;    });
    });
  }

  scanImgs();
  setTimeout(scanImgs, 1500);
  setTimeout(scanImgs, 4000);
  window.scanParallaxImgs = scanImgs;

  // ── レースセパレーター ───────────────────────────────
  (function () {
    var aboutEl = document.querySelector('.about-strip');
    if (!aboutEl) return;

    var sep = document.createElement('div');
    sep.className = 'lace-sep';

    var SPARKS = ['✦', '✧', '✩', '⋆', '✿', '✦', '✧', '✩'];
    sep.innerHTML = SPARKS.map(function (s) {
      return '<span class="lace-item">' + s + '</span>';
    }).join('');

    aboutEl.insertAdjacentElement('afterend', sep);
  }());

  // ── スパークルフロート ────────────────────────────────
  (function () {
    var SPARKS = ['✦', '✧', '✩', '⋆', '✿'];

    function spawnSpark(x, y, small) {
      var n = document.createElement('div');
      n.className = 'float-sparkle' + (small ? ' float-sparkle-sm' : '');
      n.textContent = SPARKS[Math.floor(Math.random() * SPARKS.length)];
      n.style.left = x + 'px';
      n.style.top  = y + 'px';
      document.body.appendChild(n);
      setTimeout(function () { n.remove(); }, small ? 1700 : 1200);
    }

    document.addEventListener('click', function (e) {
      [0, 85, 170].forEach(function (d) {
        setTimeout(function () {
          spawnSpark(
            e.clientX + (Math.random() - 0.5) * 50,
            e.clientY - Math.random() * 10,
            false
          );
        }, d);
      });
    });

    var heroEl = document.querySelector('.hero');
    if (heroEl) {
      setInterval(function () {
        var rect = heroEl.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > window.innerHeight) return;
        spawnSpark(
          rect.left + Math.random() * rect.width,
          rect.top  + rect.height * (0.4 + Math.random() * 0.4),
          true
        );
      }, 2600);
    }
  }());

  // ── Universal RAF（パーallax、全デバイス）──────────────
  (function uTick() {
    if (parallaxArr.length) {
      var wh = window.innerHeight;
      var i  = parallaxArr.length;
      while (i--) {
        var img   = parallaxArr[i];
        var state = scaleMap.get(img);
        if (!img.isConnected) { scaleMap.delete(img); parallaxArr.splice(i, 1); continue; }
        var rect = img.parentElement.getBoundingClientRect();
        if (rect.bottom < 0 || rect.top > wh) continue;
        var prog = (wh - rect.top) / (wh + rect.height);
        var py   = (prog - 0.5) * 40;
        state.scaleCur += (state.scaleTgt - state.scaleCur) * 0.1;
        img.style.transform =
          'translateY(' + py.toFixed(2) + 'px) scale(' + state.scaleCur.toFixed(4) + ')';
      }
    }
    requestAnimationFrame(uTick);
  }());

  // ── マウス専用エフェクト ─────────────────────────── (pointer: fine のみ)
  if (!window.matchMedia('(pointer: fine)').matches) return;

  // ── カスタムカーソル ──────────────────────────────
  var dot  = document.createElement('div');
  var ring = document.createElement('div');
  dot.className  = 'cursor-dot';
  ring.className = 'cursor-ring';
  document.body.append(dot, ring);

  var mx = -200, my = -200;
  var rx = -200, ry = -200;
  var ringScale = 1, targetScale = 1;

  document.addEventListener('mousemove', function (e) {
    mx = e.clientX;
    my = e.clientY;
    dot.style.transform = 'translate(' + (mx - 3) + 'px,' + (my - 3) + 'px)';
  });

  document.addEventListener('mouseleave', function () {
    dot.style.opacity  = '0';
    ring.style.opacity = '0';
  });
  document.addEventListener('mouseenter', function () {
    dot.style.opacity  = '';
    ring.style.opacity = '';
  });

  // ── カーソルトレイル ────────────────────────────────
  var TRAIL_N   = 10;
  var trailDots = [];
  for (var ti = 0; ti < TRAIL_N; ti++) {
    var td = document.createElement('div');
    td.className = 'cursor-trail';
    var sz = Math.max(1.5, 4.2 - ti * 0.24);
    td.style.width  = sz + 'px';
    td.style.height = sz + 'px';
    document.body.appendChild(td);
    trailDots.push({ el: td, x: -200, y: -200 });
  }

  var hoverSel = 'a, button, .btn, summary, .work-item, .masonry-item, .filter-btn, .social-link';
  document.querySelectorAll(hoverSel).forEach(function (el) {
    el.addEventListener('mouseenter', function () { targetScale = 1.7; });
    el.addEventListener('mouseleave', function () { targetScale = 1;   });
  });

  // ── ヒーローパーallax ─────────────────────────────
  var hero        = document.querySelector('.hero');
  var heroBg      = hero && hero.querySelector('.hero-bg');
  var heroContent = hero && hero.querySelector('.hero-content');
  var tbx = 0, tby = 0, tcx = 0, tcy = 0;
  var bx  = 0, by  = 0, cx  = 0, cy  = 0;

  if (hero) {
    hero.addEventListener('mousemove', function (e) {
      var r  = hero.getBoundingClientRect();
      var nx = (e.clientX - r.left) / r.width  - 0.5;
      var ny = (e.clientY - r.top)  / r.height - 0.5;
      tbx = nx * 20;  tby = ny * 20;
      tcx = nx * -6;  tcy = ny * -6;
    });
    hero.addEventListener('mouseleave', function () {
      tbx = tby = tcx = tcy = 0;
    });
  }

  // ── マグネティックボタン ──────────────────────────
  document.querySelectorAll('.btn').forEach(function (btn) {
    btn.addEventListener('mousemove', function (e) {
      var r  = btn.getBoundingClientRect();
      var ox = (e.clientX - r.left - r.width  / 2) * 0.22;
      var oy = (e.clientY - r.top  - r.height / 2) * 0.22;
      btn.style.transition = 'background .3s,color .3s,border-color .3s,box-shadow .3s';
      btn.style.transform  = 'translate(' + ox + 'px,' + oy + 'px)';
    });
    btn.addEventListener('mouseleave', function () {
      btn.style.transition = '';
      btn.style.transform  = '';
    });
  });

  // ── 3Dカードチルト＋シャイン ──────────────────────
  document.querySelectorAll('.work-item, .masonry-item').forEach(function (card) {
    var shine = document.createElement('div');
    shine.className = 'card-shine';
    var overlay = card.querySelector('.work-overlay, .masonry-overlay');
    if (overlay) card.insertBefore(shine, overlay);
    else card.appendChild(shine);

    card.addEventListener('mousemove', function (e) {
      var r = card.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width  - 0.5;
      var y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transition = 'box-shadow 0.2s ease';
      card.style.transform  = 'perspective(700px) rotateY(' + (x * 8) + 'deg) rotateX(' + (-y * 8) + 'deg) scale(1.02)';
      card.style.zIndex     = '2';
      card.style.boxShadow  = '0 20px 48px rgba(200, 82, 110, 0.22)';
      shine.style.background =
        'radial-gradient(circle at ' +
        ((x + 0.5) * 100) + '% ' + ((y + 0.5) * 100) +
        '%, rgba(255,196,216,0.20) 0%, transparent 65%)';
    });

    card.addEventListener('mouseleave', function () {
      card.style.transition  = 'transform 0.5s ease, box-shadow 0.5s ease';
      card.style.transform   = '';
      card.style.zIndex      = '';
      card.style.boxShadow   = '';
      shine.style.background = '';
    });
  });

  // ── RAFメインループ ───────────────────────────────
  function tick() {
    var ease = 0.1;

    rx += (mx - rx) * ease;
    ry += (my - ry) * ease;
    ringScale += (targetScale - ringScale) * ease;
    ring.style.transform = 'translate(' + (rx - 16) + 'px,' + (ry - 16) + 'px) scale(' + ringScale + ')';

    bx += (tbx - bx) * 0.06;
    by += (tby - by) * 0.06;
    cx += (tcx - cx) * 0.06;
    cy += (tcy - cy) * 0.06;
    if (heroBg)      heroBg.style.transform      = 'translate(' + bx + 'px,' + by + 'px) scale(1.06)';
    if (heroContent) heroContent.style.transform = 'translate(' + cx + 'px,' + cy + 'px)';

    var tx = mx, ty = my;
    for (var ti = 0; ti < trailDots.length; ti++) {
      var td  = trailDots[ti];
      var lf  = 0.38 - ti * 0.025;
      td.x += (tx - td.x) * lf;
      td.y += (ty - td.y) * lf;
      td.el.style.opacity   = (1 - ti / trailDots.length) * 0.35;
      td.el.style.transform = 'translate(' + td.x + 'px,' + td.y + 'px) translate(-50%,-50%)';
      tx = td.x; ty = td.y;
    }

    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);

}());

// ── 漢字を含む要素に漢字対応フォントを適用 ────────────────────────
(function () {
  var kanjiRe  = /[一-鿿㐀-䶿豈-﫿]/;
  var selector = 'h1,h2,h3,h4,h5,h6,p,span,a,button,li,label,dt,dd';

  function applyKanjiFonts(root) {
    (root || document).querySelectorAll(selector).forEach(function (el) {
      if (!el.classList.contains('has-kanji') && kanjiRe.test(el.textContent)) {
        el.classList.add('has-kanji');
      }
    });
  }

  applyKanjiFonts();
  window.applyKanjiFonts = applyKanjiFonts;

  // bfcache から復元された際に lazy 画像を強制リロード
  window.addEventListener('pageshow', function (e) {
    if (!e.persisted) return;
    document.querySelectorAll('img[loading="lazy"]').forEach(function (img) {
      var s = img.src;
      img.src = '';
      img.src = s;
    });
  });

  // 動的に追加されたコンテンツにも自動適用（デバウンスでパフォーマンス保護）
  var _kanjiTimer;
  var _pendingNodes = [];
  new MutationObserver(function (mutations) {
    mutations.forEach(function (m) {
      m.addedNodes.forEach(function (node) {
        if (node.nodeType === 1) _pendingNodes.push(node);
      });
    });
    clearTimeout(_kanjiTimer);
    _kanjiTimer = setTimeout(function () {
      _pendingNodes.forEach(function (node) { applyKanjiFonts(node); });
      _pendingNodes = [];
    }, 50);
  }).observe(document.body, { childList: true, subtree: true });
}());
