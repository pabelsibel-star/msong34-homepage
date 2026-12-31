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

// 첫 화면 연결 그림: 마우스를 올리면 판 가득 회사 표시가 나온다 (style.css 의 .netmap__mark)
// 머리글의 회사 표시(layout.js 가 그린 .brand-mark)를 그대로 베껴서 판 크기로 키운다. 그래서 모양과 움직임이 머리글의 것과 같다.
(function () {
  var map = document.querySelector('.netmap');
  var mark = document.querySelector('.brand .brand-mark');
  if (!map || !mark || !window.matchMedia) return;
  // 움직임 줄이기를 켠 사람과 마우스가 없는 기기에서는 그리지 않는다
  if (!window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) return;

  var dots = mark.querySelector('g[fill]');       // 점 열다섯 개 (M 은 진하게, S 는 연하게)
  var holes = mark.querySelector('clipPath');     // 점 모양의 창
  var film = mark.querySelector('.mark-film');    // 창 안으로 지나가는 그림 띠
  var box = mark.viewBox && mark.viewBox.baseVal; // 회사 표시의 크기 (48 × 28)
  if (!dots || !holes || !film || !box || !box.width) return;

  // 판(520 × 420) 안에 좌우 44 씩 남기고 가운데에 놓는다
  var W = 520, H = 420, scale = (W - 88) / box.width;
  var x = (W - box.width * scale) / 2, y = (H - box.height * scale) / 2;

  var ns = 'http://www.w3.org/2000/svg';
  var g = document.createElementNS(ns, 'g');
  g.setAttribute('class', 'netmap__mark');
  g.setAttribute('aria-hidden', 'true');
  g.innerHTML =
    // 아래의 상자와 선을 가리는 바탕. 점 무늬는 판의 것을 다시 쓴다
    '<rect width="' + W + '" height="' + H + '" class="netmap__mark-back"/>' +
    '<rect width="' + W + '" height="' + H + '" fill="url(#netmap-dots)" opacity="0.45"/>' +
    '<g transform="translate(' + x.toFixed(2) + ' ' + y.toFixed(2) + ') scale(' + scale.toFixed(3) + ')">' +
      '<clipPath id="netmap-mark-holes">' + holes.innerHTML + '</clipPath>' +
      '<g fill="currentColor">' + dots.innerHTML + '</g>' +
      '<g class="mark-show" clip-path="url(#netmap-mark-holes)"><g class="mark-film">' + film.innerHTML + '</g></g>' +
    '</g>';
  // 판의 맨 위에 둔다
  map.appendChild(g);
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
