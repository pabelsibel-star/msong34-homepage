// 모바일 메뉴 열기·닫기
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var label = toggle.querySelector('.nav-toggle-label');
  // 단추 글자는 페이지 언어(<html lang>)를 따른다
  var text = document.documentElement.lang === 'ko'
    ? { open: '메뉴 열기', close: '메뉴 닫기' }
    : { open: 'Open menu', close: 'Close menu' };

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    label.textContent = open ? text.close : text.open;
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // 메뉴를 고르면 닫는다
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
})();

// 메뉴에서 언어를 고르면 기억해 둔다. 다음에 기본 주소로 들어와도 고른 언어를 보여 준다 (lang.js)
(function () {
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a.lang-switch') : null;
    if (!a) return;
    try { window.localStorage.setItem('lang', a.getAttribute('hreflang')); } catch (err) {}
  });
})();

// 첫 화면 연결 그림: 마우스 위치에 맞춰 기울인다
(function () {
  var hero = document.querySelector('.hero');
  var map = document.querySelector('.netmap');
  if (!hero || !map || !window.matchMedia) return;
  // 움직임 줄이기를 켠 사람과 마우스가 없는 기기에서는 하지 않는다
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  hero.addEventListener('pointermove', function (e) {
    var r = map.getBoundingClientRect();
    var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    var y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    map.style.setProperty('--tilt-y', (x * 44).toFixed(2) + 'deg');
    map.style.setProperty('--tilt-x', (-y * 36).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', function () {
    map.style.removeProperty('--tilt-x');
    map.style.removeProperty('--tilt-y');
  });
})();

// 첫 화면 연결 그림: 마우스를 올리면 다섯 상자가 창이 되고, 그 안에서 장면이 툭툭 바뀐다 (style.css 의 .netmap__show)
// 장면은 판 전체 크기(520 × 420)의 그림 여섯 장이고, 상자 모양으로 잘려서 보인다. 그림은 여기서 그려 넣는다.
(function () {
  var map = document.querySelector('.netmap');
  var firstNode = map && map.querySelector('.netmap__node');
  if (!map || !firstNode || !window.matchMedia) return;
  // 움직임 줄이기를 켠 사람과 마우스가 없는 기기에서는 그리지 않는다
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

  var W = 520, H = 420, i;
  function rect(x, y, w, h, more) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '"' + (more || '') + '/>'; }
  function back(color) { return rect(0, 0, W, H, ' fill="' + color + '"'); }

  // 1 Levityfi: 소리 크기 막대
  var heights = [150, 330, 210, 380, 120, 290, 360, 180, 400, 240, 140, 340, 200, 370, 260, 160];
  var bars = '';
  for (i = 0; i < heights.length; i += 1) bars += rect(8 + i * 32, H - heights[i], 20, heights[i]);

  // 2 Chumsaidee: 지도 구획과 위치 표시
  var blocks = '';
  for (i = 0; i < 48; i += 1) blocks += rect(6 + (i % 8) * 65, 6 + Math.floor(i / 8) * 70, 54, 58, ' rx="6"');

  // 3 NativePPT: 발표 화면
  var slides = '';
  [[14, 40], [268, 40], [14, 292], [268, 292], [140, 160]].forEach(function (at, n) {
    slides += rect(at[0], at[1], 238, 96, ' rx="8" fill="#fff"') +
      rect(at[0] + 16, at[1] + 16, 110, 12, ' fill="#111"') +
      rect(at[0] + 16, at[1] + 38, 70, 8, ' fill="#bbb"') +
      '<circle cx="' + (at[0] + 40) + '" cy="' + (at[1] + 70) + '" r="14" fill="' + (n % 2 ? '#ffc93c' : '#146ef5') + '"/>' +
      rect(at[0] + 150, at[1] + 52, 16, 30, ' fill="#ff6b2c"') +
      rect(at[0] + 174, at[1] + 36, 16, 46, ' fill="#111"') +
      rect(at[0] + 198, at[1] + 60, 16, 22, ' fill="#ff6b2c"');
  });

  // 4 ThaiSweety: 해와 빛살
  var rays = '';
  for (i = 0; i < 12; i += 1) rays += '<rect x="252" y="-140" width="16" height="700" transform="rotate(' + (i * 15) + ' 260 210)"/>';

  // 5 고리
  var rings = '';
  for (i = 1; i <= 9; i += 1) rings += '<circle cx="260" cy="210" r="' + (i * 38) + '"/>';

  // 6 빗줄
  var stripes = '';
  for (i = 0; i < 22; i += 1) stripes += rect(-260 + i * 48, -260, 24, 940);

  var scenes = [
    back('#146ef5') + '<g fill="#fff">' + bars + '</g>',
    back('#0e9f6e') + '<g fill="#fff" opacity="0.26">' + blocks + '</g>' +
      '<path d="M40 380 C 150 300, 120 180, 260 210 S 420 120, 500 30" fill="none" stroke="#ffe066" stroke-width="8" stroke-dasharray="2 22" stroke-linecap="round"/>' +
      '<circle cx="260" cy="206" r="34" fill="#fff"/><circle cx="260" cy="206" r="13" fill="#0e9f6e"/>',
    back('#ff6b2c') + slides,
    back('#e5398d') + '<g fill="#ff7ab8">' + rays + '</g>' +
      '<circle cx="260" cy="210" r="150" fill="#7b2fd0"/><circle cx="260" cy="210" r="104" fill="#ffc93c"/>',
    back('#ffc93c') + '<g fill="none" stroke="#111" stroke-width="16">' + rings + '</g>',
    back('#7b2fd0') + '<g fill="#5bf0ff" transform="rotate(32 260 210)">' + stripes + '</g>'
  ];

  var ns = 'http://www.w3.org/2000/svg';
  var show = document.createElementNS(ns, 'g');
  show.setAttribute('class', 'netmap__show');
  show.setAttribute('clip-path', 'url(#netmap-holes)');
  show.setAttribute('aria-hidden', 'true');
  // 창 다섯 개: 자리와 크기는 HTML 의 상자(.netmap__box)에서 읽는다
  var holes = '';
  Array.prototype.forEach.call(map.querySelectorAll('.netmap__box'), function (box) {
    holes += rect(box.getAttribute('x'), box.getAttribute('y'), box.getAttribute('width'), box.getAttribute('height'), ' rx="' + box.getAttribute('rx') + '"');
  });
  show.innerHTML = '<clipPath id="netmap-holes">' + holes + '</clipPath>' +
    scenes.map(function (scene, n) { return '<g class="netmap__scene" style="--n:' + n + '">' + scene + '</g>'; }).join('');
  // 선과 빛 위, 상자와 글자 아래에 둔다
  firstNode.parentNode.insertBefore(show, firstNode);
})();

// 사업분야 카드: 옆으로 천천히 흐르며 끝없이 되풀이된다 (style.css 의 .biz-marquee)
// 카드 묶음을 화면이 찰 만큼 복사해 뒤에 잇는다. 묶음 하나의 폭만큼 움직이면 처음 자리와 같은 모습이므로 이음매가 보이지 않는다.
// 페이지를 스크롤해도 흐르는 빠르기와 방향은 그대로다.
// 마우스를 올리거나 카드 안의 링크에 초점이 가면 저절로 흐르는 것은 멈춘다.
// 마우스를 올렸다가 떼면 흐르는 방향이 반대로 바뀐다. 그 사이에 끌었으면 끈 방향을 따른다.
// 카드를 마우스로 잡고 옆으로 끌 수 있다. 끈 뒤에는 끈 방향으로 흐른다.
// 손가락으로 쓰는 화면, 좁은 화면, 움직임 줄이기를 켠 기기에서는 흐르지 않는다. 그때는 복사본이 숨겨져 있다.
(function () {
  var list = document.querySelector('.biz-cards');
  if (!list) return;
  var originals = Array.prototype.slice.call(list.children);
  if (!originals.length) return;

  var box = document.createElement('div');
  box.className = 'biz-marquee';
  list.parentNode.insertBefore(box, list);
  box.appendChild(list);

  // 복사본은 화면 낭독기와 글판(Tab)에서 뺀다. 같은 카드를 두 번 읽지 않게 한다
  function addCopies() {
    originals.forEach(function (li) {
      var copy = li.cloneNode(true);
      copy.classList.add('is-copy');
      copy.classList.remove('reveal-on');
      copy.setAttribute('aria-hidden', 'true');
      Array.prototype.forEach.call(copy.querySelectorAll('.reveal'), function (el) {
        el.classList.remove('reveal', 'reveal-left');
        el.removeAttribute('style');
      });
      Array.prototype.forEach.call(copy.querySelectorAll('a'), function (a) { a.tabIndex = -1; });
      list.appendChild(copy);
    });
  }
  addCopies();

  // style.css 의 .biz-marquee 조건과 같아야 한다
  var flows = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)');
  var SPEED = 30;        // 저절로 흐르는 빠르기: 1초에 30px
  var setWidth = 0;      // 카드 묶음 하나의 폭
  var x = 0;             // 왼쪽으로 움직인 거리
  var dir = 1;           // 1 = 왼쪽으로, -1 = 오른쪽으로
  var hovered = false;
  var draggedInHover = false; // 마우스를 올린 동안 끌었는지
  var mouseAt = null;         // 마우스의 마지막 자리. 마우스는 그대로인데 스크롤 때문에 카드가 빠져나간 것은 뗀 것으로 보지 않는다
  var focused = false;
  var running = false;
  var lastTime = 0;
  var drag = null;       // 끄는 중이면 { lastX: 마우스의 마지막 가로 자리, moved: 지금까지 움직인 거리 }
  var skipClick = false; // 끌고 난 바로 뒤의 누름은 링크를 열지 않는다

  function measure() {
    box.style.setProperty('--page-w', document.documentElement.clientWidth + 'px');
    setWidth = flows.matches ? list.children[originals.length].offsetLeft - originals[0].offsetLeft : 0;
    if (setWidth <= 0) { setWidth = 0; return; }
    while (list.children.length / originals.length < Math.ceil(window.innerWidth / setWidth) + 1) addCopies();
  }

  function frame(now) {
    if (!setWidth) { running = false; list.style.transform = ''; return; }
    var dt = Math.min(now - lastTime, 100) / 1000;
    lastTime = now;
    if (!hovered && !focused && !drag) x += dir * SPEED * dt;
    x = ((x % setWidth) + setWidth) % setWidth;
    list.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
    window.requestAnimationFrame(frame);
  }

  function start() {
    measure();
    if (!setWidth) { list.style.transform = ''; return; }
    if (running) return;
    running = true;
    lastTime = window.performance.now();
    window.requestAnimationFrame(frame);
  }

  box.addEventListener('mouseenter', function (e) {
    hovered = true;
    draggedInHover = false;
    mouseAt = { x: e.clientX, y: e.clientY };
  });
  box.addEventListener('mousemove', function (e) { mouseAt = { x: e.clientX, y: e.clientY }; });
  box.addEventListener('mouseleave', function (e) {
    var movedOut = !mouseAt || mouseAt.x !== e.clientX || mouseAt.y !== e.clientY;
    if (hovered && !draggedInHover && !drag && movedOut) dir = -dir;
    hovered = false;
  });
  box.addEventListener('focusin', function () { focused = true; });
  box.addEventListener('focusout', function () { focused = false; });
  // 카드를 잡고 끌기. 4px 넘게 움직여야 끈 것으로 본다 (그보다 적으면 그냥 누른 것)
  box.addEventListener('mousedown', function (e) {
    if (setWidth && e.button === 0) e.preventDefault(); // 글자가 선택되거나 링크가 끌려 나오지 않게 한다
  });
  box.addEventListener('pointerdown', function (e) {
    if (!setWidth || e.button !== 0) return;
    drag = { lastX: e.clientX, moved: 0 };
  });
  window.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.lastX;
    drag.lastX = e.clientX;
    drag.moved += Math.abs(dx);
    if (drag.moved > 4) { box.classList.add('is-dragging'); draggedInHover = true; }
    if (dx) {
      x -= dx;
      dir = dx < 0 ? 1 : -1;
    }
  });
  function endDrag() {
    if (!drag) return;
    skipClick = drag.moved > 4;
    drag = null;
    box.classList.remove('is-dragging');
    if (skipClick) window.setTimeout(function () { skipClick = false; }, 0);
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);
  box.addEventListener('click', function (e) {
    if (!skipClick) return;
    skipClick = false;
    e.preventDefault();
    e.stopPropagation();
  }, true);
  window.addEventListener('resize', start);
  if (flows.addEventListener) flows.addEventListener('change', start);
  start();
})();

// 화면에 들어오면 밀려 들어오는 효과. 한 번 하고, 메뉴에서 그 구획을 누르면 다시 한다
// 움직이는 것(.reveal)은 화면 밖으로 밀려나 있어서, 움직이지 않는 바깥 상자(.reveal-on)가 들어오는지를 본다
(function () {
  var items = document.querySelectorAll('.reveal-on');
  if (!items.length) return;
  function show(el) { el.classList.add('is-in'); }
  if (!('IntersectionObserver' in window)) { Array.prototype.forEach.call(items, show); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      show(e.target);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });
  Array.prototype.forEach.call(items, function (el) { io.observe(el); });

  // 같은 페이지의 구획으로 가는 링크(#about)를 누를 때마다 그 구획의 효과를 처음부터 다시 보여 준다
  function replay(section) {
    var again = section.querySelectorAll('.reveal-on');
    if (!again.length) return;
    Array.prototype.forEach.call(again, function (el) {
      io.unobserve(el);
      el.classList.add('reveal-reset'); // 숨길 때는 움직임 없이 바로 숨긴다
      el.classList.remove('is-in');
    });
    void section.offsetWidth; // 숨긴 상태를 먼저 반영시킨다
    Array.prototype.forEach.call(again, function (el) {
      el.classList.remove('reveal-reset');
      io.observe(el); // 화면에 들어와 있으면 곧바로, 아니면 스크롤이 닿을 때 다시 움직인다
    });
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest ? e.target.closest('a[href*="#"]') : null;
    if (!a || a.host !== location.host || a.pathname !== location.pathname || a.hash.length < 2) return;
    var section = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (section && section.tagName === 'SECTION') replay(section);
  });
})();

// 바닥글 연도
document.getElementById('year').textContent = new Date().getFullYear();

// 밝게·어둡게 바꾸기 (머리글의 단추).
// 고른 값은 기억해 둔다(localStorage 의 theme). 다음에 들어오면 각 페이지 <head> 의 짧은 스크립트가
// 화면을 그리기 전에 <html data-theme> 에 넣는다. 고른 적이 없으면 기기 설정을 따른다.
(function () {
  var button = document.querySelector('.theme-toggle');
  if (!button) return;
  var root = document.documentElement;
  var media = window.matchMedia ? window.matchMedia('(prefers-color-scheme: dark)') : null;

  // 지금 화면이 밝은지 어두운지
  function current() {
    var chosen = root.getAttribute('data-theme');
    if (chosen === 'dark' || chosen === 'light') return chosen;
    return media && media.matches ? 'dark' : 'light';
  }
  // 단추의 그림과 이름을 지금 화면에 맞춘다: 밝으면 "어둡게 보기", 어두우면 "밝게 보기"
  function paint() {
    var now = current();
    var label = button.querySelector('.theme-toggle-label');
    button.setAttribute('data-mode', now);
    if (label) label.textContent = button.getAttribute(now === 'dark' ? 'data-to-light' : 'data-to-dark');
  }

  button.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { window.localStorage.setItem('theme', next); } catch (err) {}
    paint();
  });
  // 기기 설정이 바뀌면 단추도 따라간다 (고른 값이 없을 때만 화면이 바뀐다)
  if (media && media.addEventListener) media.addEventListener('change', paint);
  paint();
})();
