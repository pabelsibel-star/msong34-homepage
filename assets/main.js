// 모바일 메뉴 열기·닫기
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var label = toggle.querySelector('.nav-toggle-label');
  // 단추 글자는 페이지 언어(<html lang>)를 따른다
  var text = document.documentElement.lang === 'ko'
    ? { open: '메뉴 열기', close: '메뉴 닫기' }
    : { open: 'Open menu', close: 'Close menu' };

  var openY = 0;   // 메뉴를 연 때의 스크롤 위치
  function isOpen() { return toggle.getAttribute('aria-expanded') === 'true'; }
  function setOpen(open) {
    if (open) openY = window.pageYOffset;
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    label.textContent = open ? text.close : text.open;
  }

  toggle.addEventListener('click', function () {
    setOpen(!isOpen());
  });

  // 메뉴를 고르면 닫는다
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  // 메뉴 밖(본문, 바닥글)을 누르면 닫는다. 누른 것은 그대로 동작한다 (링크면 그 링크로 간다).
  // 머리글 안(메뉴 단추, 언어 칸, 밝게·어둡게 단추)을 누를 때는 닫지 않는다.
  // iOS 는 누를 수 없는 곳의 click 을 문서까지 올리지 않는다. 그래서 pointerdown 도 함께 듣는다
  function outside(e) {
    if (!isOpen() || !e.target.closest || e.target.closest('.site-header')) return;
    setOpen(false);
  }
  document.addEventListener('pointerdown', outside);
  document.addEventListener('click', outside);

  // 화면을 내리거나 올려도 닫는다. 조금 흔들린 것(8px 안)은 치지 않는다
  window.addEventListener('scroll', function () {
    if (isOpen() && Math.abs(window.pageYOffset - openY) > 8) setOpen(false);
  }, { passive: true });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isOpen()) {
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

// 첫 화면 연결 그림: 마우스를 올리면 판이 사라지고, 그 자리에 회사 표시의 점 열다섯 개(가로 5, 세로 3)만 찍힌다.
// 점은 하나씩 빠르게 찍힌다. 점은 창이다: 찍히는 점마다 그 안에 앱 그림(assets/art)이 바로 보이고, 곧 네 앱의 그림이 차례로 옆으로 밀리며 바뀐다.
// 그림이 떠 있는 동안 그 위를 연한 빛이 M 을 글씨 쓰듯 빠르게 지나간다. 움직임은 style.css 의 .netmap__mark 에 있다.
// 점의 자리와 색은 머리글의 회사 표시(layout.js 가 그린 .brand-mark)에서 베낀다. 그래서 모양이 머리글의 것과 같다.
(function () {
  var map = document.querySelector('.netmap');
  var mark = document.querySelector('.brand .brand-mark');
  var css = document.querySelector('link[rel="stylesheet"][href*="assets/style.css"]');
  if (!map || !mark || !css || !window.matchMedia) return;
  // 움직임 줄이기를 켠 사람에게는 그리지 않는다.
  // 마우스가 없는 기기에도 그린다: 좁은 화면(휴대폰)에서는 마우스를 올린 것처럼 저절로 이 표시로 넘어간다 (이 묶음의 끝을 본다)
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  var dots = mark.querySelector('g[fill]');       // 점 열다섯 개 (M 은 진하게, S 는 연하게)
  var box = mark.viewBox && mark.viewBox.baseVal; // 회사 표시의 크기 (48 × 28)
  if (!dots || !box || !box.width) return;

  // 점 열다섯 개는 판의 칸 열다섯 개와 같은 자리에 같은 크기로 찍힌다: 칸 104, 틈 16 (판은 584 × 344).
  // 회사 표시에서는 점이 몇 번째 줄 몇 번째 칸인지와 진한지 연한지만 읽는다 (회사 표시의 점은 10 마다 하나씩 있다).
  // 전에는 틈이 26 이었고 (판 624 × 364), 회사 표시를 13배로 키운 자리에 찍었다
  var W = 584, H = 344, SIZE = 104, STEP = 120;
  var filmH = H, top = 0;
  function n(v) { return (Math.round(v * 100) / 100).toString(); }

  // 점 열다섯 개: 윗줄 왼쪽부터 아랫줄 오른쪽까지. 이 차례(--i)로 찍힌다
  var cells = Array.prototype.slice.call(dots.querySelectorAll('rect')).map(function (r) {
    var faint = r.parentNode !== dots && r.parentNode.hasAttribute('opacity'); // S 만 쓰는 점은 연하다
    return { x: Math.round(r.x.baseVal.value / 10) * STEP, y: Math.round(r.y.baseVal.value / 10) * STEP, w: SIZE, h: SIZE, faint: faint };
  }).sort(function (p, q) { return (p.y - q.y) || (p.x - q.x); });
  var stamps = '', strokes = '';
  // M 을 쓰는 차례 [줄, 칸]: 왼쪽 기둥을 아래에서 위로, 가운데로 꺾여 내려갔다 올라가고, 오른쪽 기둥을 위에서 아래로.
  // 회사 표시의 모양(layout.js 의 markRows)을 바꾸면 여기도 바꾼다
  var order = [[2, 0], [1, 0], [0, 0], [1, 1], [2, 2], [1, 3], [0, 4], [1, 4], [2, 4]];
  var cols = 5;
  cells.forEach(function (c, i) {
    var at = ' x="' + n(c.x) + '" y="' + n(c.y) + '" width="' + n(c.w) + '" height="' + n(c.h) + '"';
    // 점마다 묶음(.netmap__lift)으로 싼다. 점이 기둥처럼 솟을 때 아래의 기둥 묶음이 이 묶음을 올린다 (data-at 은 '가로 번호,세로 번호')
    stamps += '<g class="netmap__lift" data-at="' + (i % cols) + ',' + Math.floor(i / cols) + '"><rect' + at + ' style="--i:' + i + '"/></g>';
  });
  order.forEach(function (rc, j) {
    var c = cells[rc[0] * cols + rc[1]];
    if (!c || c.faint) return; // M 의 점이 아니면 그리지 않는다
    strokes += '<g class="netmap__lift" data-at="' + rc[1] + ',' + rc[0] + '"><rect x="' + n(c.x) + '" y="' + n(c.y) + '" width="' + n(c.w) + '" height="' + n(c.h) + '" style="--j:' + j + '"/></g>';
  });

  // 그림 띠: 한 칸이 판만 한 크기(584 × 344)이고 네 앱의 그림이 한 칸씩 들어간다.
  // 그림의 차례는 마우스를 올릴 때마다 무작위로 섞는다 (아래 shuffleFilm). 그래서 첫 그림도 차례도 매번 다르다.
  // 끝에 첫 칸을 한 번 더 붙여서 끊기지 않고 돈다. 칸 수나 폭을 바꾸면 style.css 의 netmap-film 도 바꾼다.
  // 그림 주소는 style.css 의 주소에서 만든다 (한국어 페이지는 ../assets/ 로 시작한다)
  var href = css.getAttribute('href');
  var names = ['levityfi', 'chumsaidee', 'nativeppt', 'thaisweety'];
  function art(name) { return href.replace('style.css', 'art/' + name + '.svg'); }
  var film = names.concat(names[0]).map(function (name, i) {
    return '<image href="' + art(name) + '" x="' + (i * W) + '" y="' + n(top) +
      '" width="' + W + '" height="' + n(filmH) + '" preserveAspectRatio="xMidYMid slice"/>';
  }).join('');

  var ns = 'http://www.w3.org/2000/svg';
  var g = document.createElementNS(ns, 'g');
  g.setAttribute('class', 'netmap__mark');
  g.setAttribute('aria-hidden', 'true');
  g.innerHTML =
    // 보이지 않는 바닥. 판이 사라진 뒤에도 마우스가 판 위에 있는 것으로 치게 한다
    '<rect width="' + W + '" height="' + H + '" class="netmap__mark-back"/>' +
    // 그림을 가리는 막: 흰 네모(점)가 찍힌 자리만 그림이 보인다. 그래서 점이 찍힐 때 색 바탕 없이 그림이 바로 나온다
    '<mask id="netmap-mark-holes" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '">' +
    // 점이 기둥처럼 솟을 때의 옆면이 들어갈 자리 둘 (아래의 기둥 묶음이 채운다):
    // 막 안의 것(--hole)은 옆면 자리에도 그림이 보이게 하고, 그림 위의 것(--shade)은 그 자리를 어둡게 덮는다
    '<g class="netmap__stamps">' + stamps + '</g><g class="netmap__mark-sides netmap__mark-sides--hole"></g></mask>' +
    '<g class="netmap__show" mask="url(#netmap-mark-holes)"><g class="netmap__film">' + film + '</g></g>' +
    '<g class="netmap__mark-sides netmap__mark-sides--shade"></g>' +
    // 그림 위를 지나가는 M
    '<g class="netmap__fx"><g class="netmap__m">' + strokes + '</g></g>';
  // 판의 맨 위에 둔다
  map.appendChild(g);

  // 네 그림의 차례를 무작위로 섞어 띠에 다시 넣는다. 첫 그림은 바로 앞 번의 첫 그림과 다르게 한다.
  // 마우스를 올리는 바로 그때 바꾸므로(점이 찍히기 전), 바뀌는 순간은 눈에 띄지 않는다
  var frames = g.querySelectorAll('.netmap__film image');
  var firstShown = names[0];
  function shuffleFilm() {
    var mixed = names.slice();
    for (var i = mixed.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = mixed[i]; mixed[i] = mixed[j]; mixed[j] = t;
    }
    if (mixed[0] === firstShown) mixed.push(mixed.shift());
    firstShown = mixed[0];
    mixed.push(mixed[0]); // 끝 칸은 첫 칸과 같은 그림
    for (var f = 0; f < frames.length; f++) frames[f].setAttribute('href', art(mixed[f]));
  }
  shuffleFilm();
  map.addEventListener('mouseenter', shuffleFilm);

  // 좁은 화면(767px 까지, 휴대폰)에는 마우스가 없다. 그래서 판이 저절로 넘어간다:
  // 판을 14초 보인 뒤, 마우스를 올렸을 때의 모습(점 열다섯 개와 앱 그림 두 장)을 8.4초 보이고 판으로 돌아온다. 이것을 되풀이한다.
  // 판은 전에 7초 보였다: 판을 더 오래 보이게 해 달라고 해서 늘렸다 (칸이 떨어지는 것을 한 번은 볼 수 있는 길이다).
  // 넘어간 동안에는 판에 is-show 가 붙는다 (style.css 에서 .netmap:hover 와 같은 규칙을 쓴다).
  // 마우스가 들어오고 나갈 때의 일(그림 차례 섞기, 점이 솟는 물결)도 같이 돌도록 mouseenter, mouseleave 를 알린다.
  // 8.4초는 점이 찍히는 0.7초와 그림 두 장(3.7초 + 넘어가는 0.3초 + 3.7초)이다. 그림이 다음 장으로 넘어가기 바로 전에 끝난다.
  // 전에는 6.4초였다 (그림 한 장이 2.7초이던 때). 그림 한 장을 조금 더 오래 보이게 했다: 그 그림의 조각이 떨어지는 것이 보여야 한다.
  // 판이 화면 밖에 있거나 탭이 가려져 있으면 넘어가지 않는다. 화면이 넓어지면 다음 차례부터 쉰다
  var small = window.matchMedia('(max-width: 767.98px)');
  var inView = true;
  if (window.IntersectionObserver) {
    new IntersectionObserver(function (entries) {
      inView = entries[entries.length - 1].isIntersecting;
    }).observe(map);
  }
  function tell(name) {
    var e;
    try { e = new Event(name); } catch (err) { e = document.createEvent('Event'); e.initEvent(name, false, false); }
    map.dispatchEvent(e);
  }
  function autoShow() {
    if (!small.matches || document.hidden || !inView) {
      window.setTimeout(autoShow, 1500);
      return;
    }
    // 칸이 떨어지는 중이거나 그 파동이 지나가는 중이면 다 끝난 뒤에 넘어간다 (map.dropUntil 은 칸 떨어뜨리기 묶음이 적는다).
    // 전에는 떨어지는 중에도 넘어가서 그 칸이 사라졌다
    if (map.dropUntil > Date.now()) {
      window.setTimeout(autoShow, 300);
      return;
    }
    map.classList.add('is-show');
    tell('mouseenter');
    window.setTimeout(autoHide, 8400); // 전에는 6400
  }
  function autoHide() {
    // 점 화면에서 떨어진 것의 파동도 끝난 뒤에 돌아온다
    if (map.dropUntil > Date.now()) {
      window.setTimeout(autoHide, 200);
      return;
    }
    map.classList.remove('is-show');
    tell('mouseleave');
    window.setTimeout(autoShow, 14000); // 전에는 7000
  }
  // 판이 다 나타나고(3.3초) 지나가는 그림이 몇 번 보인 뒤에 처음 넘어간다. 전에는 6000
  window.setTimeout(autoShow, 12000);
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

// 메뉴나 회사 표시를 눌러 구획으로 갈 때 구획의 위쪽이 머리글에 가려지지 않게 한다.
// 위의 여백(scroll-padding-top)을 머리글의 실제 높이로 맞춘다 (--header-real 에 넣는다. style.css 의 html 이 쓴다).
// style.css 에는 --header-h(68px, 좁은 화면 64px)가 적혀 있지만, 글자 크기나 언어에 따라 머리글이 그보다 몇 px 높아질 때가 있다.
// 머리글의 높이가 바뀌면 다시 맞춘다. 아래 테두리(1px)는 뺀다: 구획의 위 선이 그 밑에 가려서 선이 한 줄만 보인다.
(function () {
  var header = document.querySelector('.site-header');
  if (!header) return;
  function fit() {
    var h = header.clientHeight;
    if (h) document.documentElement.style.setProperty('--header-real', h + 'px');
  }
  fit();
  if (window.ResizeObserver) new ResizeObserver(fit).observe(header);
  else window.addEventListener('resize', fit);
})();

// 인사말의 그림을 칸 열다섯 개로 나눈다 (가로 3, 세로 5: 회사 표시를 세운 모양). 칸마다 같은 그림의 제 부분을 바탕으로 깐다.
// 그래서 칸이 하나씩 따로 움직일 수 있다: 인사말이 화면에 들어오면 눈앞에서 화면으로 하나씩 떨어져 앉는다 (style.css 의 .greeting-cell, cell-drop).
// --d 는 떨어지는 차례, --cx 와 --cy 는 그림의 가운데에서 그 칸까지의 칸 수다 (아래 묶음이 화면에 맞춰 다시 넣는다).
// 원래의 img 는 자리만 지킨다. 칸의 크기(8)와 간격(9.2), 그림의 자리는 style.css 의 mask 와 같다: 바꾸면 둘 다 바꾼다.
(function () {
  var pics = document.querySelectorAll('.greeting-who img');
  if (!pics.length) return;
  var COLS = 3, ROWS = 5, STEP = 9.2, W = 26.4, H = 44.8;
  Array.prototype.forEach.call(pics, function (img) {
    var box = document.createElement('span');
    box.className = 'greeting-pic has-cells';
    img.parentNode.insertBefore(box, img);
    box.appendChild(img);
    var src = img.currentSrc || img.src;
    for (var r = 0; r < ROWS; r++) {
      for (var c = 0; c < COLS; c++) {
        var cell = document.createElement('span');
        cell.className = 'greeting-cell';
        // 정사각형 그림은 높이에 맞춰 가운데가 보인다 (object-fit: cover). 그래서 가로로는 한 칸(9.2)만큼 밀려 있다: 25%, 50%, 75%
        cell.style.cssText = 'left:' + (c * STEP / W * 100).toFixed(3) + '%;top:' + (r * STEP / H * 100).toFixed(3) +
          '%;background-image:url("' + src + '");background-position:' + ((c + 1) * 25) + '% ' + (r * 25) + '%;--d:' + (r * COLS + c) + ';--cx:' + (c - 1) + ';--cy:' + (r - 2);
        box.appendChild(cell);
      }
    }
  });
})();

// 첫 화면(.hero, 회사소개 위의 구역) 전체에 깔리는 점 무늬: 녹색의 작은 점이 물결이 지나가듯 나타났다 꺼진다.
// 전에는 카드의 칸 사이에만 점이 있었다 (.netmap__dot): 구역 전체로 넓히고, 점을 절반 크기의 녹색으로 해 달라고 했다.
// 카드의 점은 지우지 않고 숨긴다 (style.css 의 .hero.has-dots .netmap__dot).
// 점은 div.hero-dots 의 바탕 무늬다. 그 위에 넓고 부드러운 띠 모양의 막(mask)을 씌운다: 띠의 한가운데가 가장 또렷하고 양쪽으로 옅어진다.
// 한 번에 14~22초: 점이 아주 천천히 나타났다가(앞의 45%) 잠깐 머물고 아주 천천히 꺼진다. 그 사이에 띠가 구역의 0.9배쯤을 천천히 흘러간다.
// 흐르는 쪽은 여덟 가지(좌우, 위아래, 대각선 넷)에서 무작위로 고르고 바로 앞 번과 다르게 한다. 쉬는 시간(1.2~3.6초)도 무작위다.
// 전에는 좁은 띠(마루 둘)가 3.2~5.8초에 한쪽 끝에서 맞은쪽 끝까지 지나갔다: 깜빡이는 것처럼 보이고 촌스럽다고 해서 바꿨다.
// 움직임을 줄인 사람에게는 옅은 점이 가만히 보인다. 탭이 가려졌거나 첫 화면이 화면 밖이면 쉰다.
(function () {
  var hero = document.querySelector('.hero');
  if (!hero) return;
  var dots = document.createElement('div');
  dots.className = 'hero-dots';
  dots.setAttribute('aria-hidden', 'true');
  hero.insertBefore(dots, hero.firstChild);
  hero.classList.add('has-dots');
  if (!dots.animate || !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    dots.classList.add('is-still');
    return;
  }
  function pick(n) { return Math.floor(Math.random() * n); }
  var WAYS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];   // 가는 쪽 (가로, 세로. 아래가 +)
  var last = -1;
  // 막은 구역의 세 배 크기다. 자리가 50% 이면 띠의 한가운데가 구역의 한가운데에 온다. 72% 이면 구역의 앞쪽 끝 가까이에, 28% 이면 뒤쪽 끝 가까이에 온다.
  // 전에는 100% 에서 0% 로 옮겼다 (띠가 구역 밖에서 들어와 밖으로 나갔다)
  function side(v, start) { return v === 0 ? '50%' : (v > 0) === start ? '72%' : '28%'; }
  function pass() {
    var box = hero.getBoundingClientRect();
    if (document.hidden || box.bottom < 0 || box.top > window.innerHeight) { window.setTimeout(pass, 1200); return; }
    var w = pick(WAYS.length);
    if (w === last) w = (w + 1 + pick(WAYS.length - 1)) % WAYS.length;
    last = w;
    var v = WAYS[w];
    // 띠는 가는 쪽에 수직이다 (CSS 의 각도: 90deg 가 오른쪽, 180deg 가 아래)
    dots.style.setProperty('--wave-angle', Math.round(Math.atan2(v[0], -v[1]) * 180 / Math.PI) + 'deg');
    var from = side(v[0], true) + ' ' + side(v[1], true), to = side(v[0], false) + ' ' + side(v[1], false);
    // 밝기와 자리를 따로 움직인다: 밝기는 천천히 올랐다 내리고, 자리는 처음부터 끝까지 같은 빠르기로 흐른다
    var ms = 14000 + pick(8001);
    dots.animate([
      { maskPosition: from, webkitMaskPosition: from },
      { maskPosition: to, webkitMaskPosition: to }
    ], { duration: ms, easing: 'linear' });
    var run = dots.animate([
      { opacity: 0, easing: 'ease-in-out' },
      { opacity: 0.8, offset: 0.45, easing: 'linear' },
      { opacity: 0.8, offset: 0.55, easing: 'ease-in-out' },
      { opacity: 0 }
    ], { duration: ms });
    run.onfinish = run.oncancel = function () { window.setTimeout(pass, 1200 + pick(2401)); };
  }
  window.setTimeout(pass, 1200);
})();

// 첫 화면 카드: 글자 칸 다섯 개(앱 넷, 회사 하나)가 처음 나올 때의 자리를 무작위로 정한다.
// 전에는 언제나 문서에 적힌 자리(귀퉁이 넷, 한가운데)에 떨어진 뒤에야 흩어졌다: 처음부터 무작위 자리에 나와야 한다고 해서 바꿨다.
// 글자 칸은 문서의 자리에 그려져 있으므로, 고른 자리까지의 거리를 CSS 의 translate 로 준다 (떨어지는 움직임은 transform 을 쓴다: 둘은 겹쳐진다).
// 고른 자리는 data-start('가로 번호,세로 번호')에 적는다: 칸 떨어뜨리기, 밑의 빈 칸, 자리 바꾸기가 이것을 본다.
// 자리 바꾸기가 칸을 옮기는 묶음으로 쌀 때(3.3초) translate 를 지우고 묶음의 transform 으로 넘긴다.
// 글자 칸이 고른 자리에 있던 빈 칸은, 글자 칸이 비운 문서의 자리로 옮긴다 (x, y 를 바꾼다): 빈 칸 열 개가 나머지 열 자리에 떨어진다.
// translate 를 모르는 브라우저와 움직임을 줄인 사람에게는 전처럼 문서의 자리에 나온다.
// 이 묶음은 칸 떨어뜨리기, 창문, 기둥 묶음보다 앞에 있어야 한다: 셋 다 칸의 자리를 읽는다.
(function () {
  var map = document.querySelector('.netmap');
  var cells = map ? map.querySelector('.netmap__cells') : null;
  if (!map || !cells || !map.animate || !window.matchMedia) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  var tiles = map.querySelectorAll('.netmap__node, .netmap__hub');
  var blanks = cells.querySelectorAll('.netmap__cell');
  if (tiles.length !== 5) return;
  var homes = Array.prototype.map.call(tiles, function (tile) {
    var box = tile.querySelector('.netmap__box');
    return Math.round(box.getAttribute('y') / 120) * 5 + Math.round(box.getAttribute('x') / 120);
  });
  var random = blanks.length === 10 && window.CSS && CSS.supports && CSS.supports('translate', '1px 1px');
  var all = [], starts = [], i;
  for (i = 0; i < 15; i++) all.push(i);
  for (i = 0; i < 5; i++) starts.push(random ? all.splice(Math.floor(Math.random() * all.length), 1)[0] : homes[i]);
  Array.prototype.forEach.call(tiles, function (tile, n) {
    var c = starts[n] % 5, r = Math.floor(starts[n] / 5);
    tile.setAttribute('data-start', c + ',' + r);
    if (starts[n] !== homes[n]) tile.style.translate = ((c - homes[n] % 5) * 120) + 'px ' + ((r - Math.floor(homes[n] / 5)) * 120) + 'px';
  });
  if (!random) return;
  // 글자 칸이 비운 문서의 자리들. 글자 칸이 앉을 자리에 있는 빈 칸을 하나씩 이리로 옮긴다
  var empty = homes.filter(function (h) { return starts.indexOf(h) < 0; });
  Array.prototype.forEach.call(blanks, function (cell) {
    var at = Math.round(cell.getAttribute('y') / 120) * 5 + Math.round(cell.getAttribute('x') / 120);
    if (starts.indexOf(at) < 0 || !empty.length) return;
    var to = empty.shift();
    cell.setAttribute('x', (to % 5) * 120);
    cell.setAttribute('y', Math.floor(to / 5) * 120);
  });
})();

// 칸 열다섯 개가 화면 전체에서 제자리로 떨어지게 한다 (style.css 의 cell-drop).
// 보는 사람이 위에서 내려다볼 때 칸이 눈앞에 있다가 화면으로 떨어지는 모습이다: 처음에는 칸 열다섯 개가 화면(모니터나 휴대폰) 전체를
// 빈틈없이 덮고 있고, 무작위 차례로 하나씩 제자리로 줄어들며 천천히 내려앉는다. 어느 칸이 화면의 어느 자리에서 오는지도 무작위다.
//   첫 화면 카드(.netmap): 페이지가 열릴 때. 가로 5칸, 세로 3칸
//   인사말 그림(.greeting-pic): 인사말이 화면에 들어올 때마다 (아래 묶음이 내는 reveal-in 을 듣는다). 가로 3칸, 세로 5칸
// 칸마다 넣는 값: --tx, --ty (제자리에서 처음 자리까지), --from (처음 크기, 배), 차례 (--drop 또는 --d).
// 칸이 바닥에 닿으면 그 자리를 가운데로 둘레의 열네 칸이 들썩인다 (가까운 칸부터 차례로 솟았다 꺼진다):
//   카드는 아래 기둥 묶음이 한다 (판에 drop-land 를 낸다. detail 은 { c, r }). 인사말 그림은 여기의 bump() 가 한다.
//   처음에 열다섯 칸이 떨어질 때는 마지막 칸이 앉은 뒤에 한 번만 들썩인다. 다시 떨어지는 칸은 앉을 때마다 들썩인다.
//   전에는 닿은 자리에서 고리 둘이 퍼졌다 (동심원). 그것은 뺐다.
// 다 나온 뒤에도 가끔(카드 9~14초, 인사말 그림 7~11초마다) 열다섯 칸 가운데 한두 개가 혜성처럼 화면 어딘가에서 다시 떨어진다.
// 이때는 칸의 복사본이 떨어져 제자리의 칸 위에 앉고 사라진다: 제자리의 칸은 그대로 있어서 다른 움직임(자리 바꾸기, 기둥, 창문 그림)과 부딪치지 않는다.
// 움직임을 줄인 사람에게는 하지 않는다 (style.css 에서도 움직임이 없다).
// 시간(기다림, 간격, 길이)은 style.css 의 cell-drop 을 쓰는 규칙과 같아야 한다: 바꾸면 둘 다 바꾼다.
(function () {
  if (!window.matchMedia || !window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  var EASE = 'cubic-bezier(0.4, 0.1, 0.2, 1)'; // style.css 의 --drop-ease 와 같다
  var WAIT = 150, LENGTH = 1300;               // 첫 칸이 떨어지기까지, 한 칸이 떨어지는 시간 (ms)
  // 인사말의 사진이 처음 떨어질 때는 더 빠르다: 칸 사이 50ms, 한 칸에 0.8초 (처음에는 카드와 같이 90ms, 1.3초였고 그다음에는 70ms, 1.05초였다).
  // style.css 의 .greeting-cell 규칙과 같아야 한다
  var PIC_STEP = 50, PIC_LENGTH = 800;
  var AGAIN = 2200;                            // 다시 떨어지는 칸의 시간 (ms). 끝의 20% 는 제자리에서 사라지는 시간이다
  var ns = 'http://www.w3.org/2000/svg';
  function pick(n) { return Math.floor(Math.random() * n); }
  function shuffle(n) {
    var a = [];
    for (var i = 0; i < n; i++) a.push(i);
    for (i = n - 1; i > 0; i--) {
      var j = pick(i + 1);
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function inView(el) {
    var b = el.getBoundingClientRect();
    return b.width > 0 && b.bottom > 0 && b.top < window.innerHeight;
  }
  function gone(el) { if (el.parentNode) el.parentNode.removeChild(el); }
  // 칸 하나가 화면 전체의 두 배 크기에서 시작한다: 모니터든 휴대폰이든 그 화면을 칸 하나가 다 덮고도 남는다 (화면의 긴 쪽의 두 배가 칸의 한 변).
  // 처음에는 화면 전체만 한 크기였다 (Math.max(vw, vh)). 더 크게 해 달라고 해서 두 배로 했다.
  // 처음 자리는 화면 한가운데에서 조금 어긋난다: spot 번째 자리(cols × rows) 쪽으로 화면의 15% 까지. 그래서 칸마다 오는 쪽이 다르다.
  // 제자리(homeX, homeY: 화면 기준 px)까지의 거리와 처음 크기(배)를 돌려준다.
  // 전에는 화면을 열다섯 칸이 나눠 덮는 크기였다 (size = Math.max(vw / cols, vh / rows), 자리는 그 칸들의 자리): 하나하나는 작았다
  function from(spot, cols, rows, homeX, homeY, cell) {
    var vw = document.documentElement.clientWidth, vh = window.innerHeight;
    var size = Math.max(vw, vh) * 2;
    return {
      x: vw / 2 + ((spot % cols + 0.5) / cols - 0.5) * vw * 0.3 - homeX,
      y: vh / 2 + ((Math.floor(spot / cols) + 0.5) / rows - 0.5) * vh * 0.3 - homeY,
      scale: size / cell
    };
  }
  // items: [{ el, c, r }] (c, r 은 가로·세로 칸 번호). box: 판의 자리 (화면 기준, px). pitch: 칸에서 칸까지 (px). cell: 칸의 크기 (px).
  // unit: px 를 그 칸이 쓰는 길이로 바꾸는 값 (SVG 의 칸은 viewBox 의 길이를 쓴다). name: 차례를 넣을 이름. step: 칸 사이의 간격 (ms).
  // 마지막으로 떨어지는 칸을 돌려준다
  function aim(items, cols, rows, box, pitch, cell, unit, name, step) {
    var last = null;
    var order = shuffle(items.length);
    // 처음 자리도 무작위다: 어긋나는 쪽 열다섯 가지를 섞어서 나눠 준다 (from)
    var spots = shuffle(items.length);
    items.forEach(function (it, i) {
      var f = from(spots[i], cols, rows, box.left + it.c * pitch + cell / 2, box.top + it.r * pitch + cell / 2, cell);
      var s = it.el.style;
      s.setProperty('--tx', (f.x * unit).toFixed(1) + 'px');
      s.setProperty('--ty', (f.y * unit).toFixed(1) + 'px');
      s.setProperty('--from', f.scale.toFixed(3));
      s.setProperty(name, order[i]);
      if (order[i] === items.length - 1) last = it;
    });
    return last;
  }
  // 복사본이 화면 어딘가에서 떨어져 제자리에 앉고 사라진다. f 는 from() 의 값을 그 칸의 길이로 바꾼 것.
  // blur 는 처음의 흐림이다 (style.css 의 --blur 와 같은 값): 바닥에 가까워질수록 또렷해진다
  function fall(copy, f, blur, done) {
    if (!copy.animate) { done(); return; }
    var run = copy.animate([
      { opacity: 0, filter: 'blur(' + blur + 'px)', transform: 'translate(' + f.x.toFixed(1) + 'px, ' + f.y.toFixed(1) + 'px) scale(' + f.scale.toFixed(3) + ')', easing: EASE },
      // 화면을 덮고 있는 동안에는 많이 비친다 (밑의 글이 읽힌다). 바닥에 가까워지면 원래 색이 된다.
      // 전에는 35% 에서 0.5 였다: 너무 진해서 밑의 글이 가려졌다. 그 전에는 35% 에서 이미 1 이었다. style.css 의 cell-drop 과 같은 값이다
      // 그다음에는 0.18, 0.4 였다: 조금 더 비치게 했다
      { opacity: 0.1, offset: 0.4 },
      { opacity: 0.28, offset: 0.62 },
      { opacity: 1, filter: 'blur(0px)', transform: 'translate(0px, 0px) scale(1)', offset: 0.8 },
      { opacity: 0, filter: 'blur(0px)', transform: 'translate(0px, 0px) scale(1)' }
    ], { duration: AGAIN, fill: 'both' });
    run.onfinish = run.oncancel = done;
  }
  // 칸 하나가 앉았다고 판에 알린다. 아래 기둥 묶음이 듣고 그 자리를 가운데로 둘레의 칸을 들썩이게 한다
  // dot 은 점 화면(마우스를 올렸을 때의 모습)으로 떨어진 것인가
  function landed(map, c, r, dot) {
    var ev = document.createEvent('CustomEvent');
    ev.initCustomEvent('drop-land', false, false, { c: c, r: r, dot: !!dot });
    map.dispatchEvent(ev);
  }

  // ── 첫 화면 카드 ──
  var map = document.querySelector('.netmap');
  if (map) {
    var heroItems = [];
    Array.prototype.forEach.call(map.querySelectorAll('.netmap__cell, .netmap__node, .netmap__hub'), function (el) {
      var box = el.classList.contains('netmap__cell') ? el : el.querySelector('.netmap__box');
      if (!box) return;
      // 글자 칸이 처음 앉는 자리는 위의 묶음이 무작위로 골라 data-start 에 적어 둔다. 없으면 문서의 자리다
      var at = (el.getAttribute('data-start') || '').split(',');
      if (at.length === 2) heroItems.push({ el: el, c: Number(at[0]), r: Number(at[1]) });
      else heroItems.push({ el: el, c: Math.round(box.getAttribute('x') / 120), r: Math.round(box.getAttribute('y') / 120) });
    });
    // 점 화면인가: 마우스를 올렸거나(마우스가 있는 기기), 좁은 화면에서 저절로 넘어갔거나(is-show). 이때 판의 칸은 보이지 않고 점 열다섯 개가 보인다
    var canHover = window.matchMedia('(hover: hover)');
    var dotView = function () { return map.classList.contains('is-show') || (canHover.matches && map.matches(':hover')); };
    // 칸이 떨어지고 그 파동이 다 지나갈 때를 판에 적어 둔다 (map.dropUntil). 점 표시 묶음의 autoShow 가 이것을 보고,
    // 떨어지는 중에는 화면을 바꾸지 않는다
    var busy = function (count, wait) {
      map.dropUntil = Math.max(map.dropUntil || 0, Date.now() + (wait || 0) + (count - 1) * 450 + AGAIN * 0.8 + 3000);
    };
    // 그림 띠는 0.7초 뒤에 돌기 시작해서 4초에 한 장씩(3.7초 머물고 0.3초에 넘어간다), 16초에 한 바퀴 돈다 (style.css 의 netmap-film).
    // 그림 띠가 지금 몇 번째 장의 몇 ms 째인가. 돌고 있지 않으면 null
    var FRAME = 4000;
    var filmAt = function () {
      var film = map.querySelector('.netmap__film');
      var run = film && film.getAnimations ? film.getAnimations()[0] : null;
      if (!run || run.currentTime == null) return null;
      var t = Number(run.currentTime) - 700;
      if (t < 0) return { n: 0, ms: t }; // 아직 점이 찍히는 중이다
      return { n: Math.floor((t % (FRAME * 4)) / FRAME), ms: t % FRAME };
    };
    // 점 화면에 지금 보이는 앱 그림 (그림 띠의 image 하나). 없으면 null
    var artNow = function () {
      var frames = map.querySelectorAll('.netmap__film image');
      if (!frames.length) return null;
      var at = filmAt();
      return frames[Math.min(at ? at.n : 0, frames.length - 1)];
    };
    var dropId = 0;
    // 점 화면에서도 판과 똑같이 떨어진다: 점 하나만 한 그림 조각이 화면의 두 배 크기에서 그 점의 자리로 떨어지고,
    // 닿으면 둘레의 점들이 들썩인다 (기둥 묶음이 drop-land 의 dot 을 보고 점을 움직인다).
    // 떨어지는 것은 그 자리에 보이는 앱 그림의 조각이다: 색도 무늬도 밑의 그림과 같고, 닿으면 밑의 점과 이어진다.
    // 그러려면 그림 한 장이 보이는 동안에 다 떨어져야 한다 (떨어져서 사라지기까지 2.2초, 둘이면 2.65초).
    // 그 장이 나온 지 1초가 넘었으면 다음 장이 나올 때까지 기다렸다가 떨어진다.
    // 처음에는 파란 네모였다 (그림을 찾지 못하면 지금도 파란 네모가 떨어진다)
    var dropDots = function (count) {
      var at = filmAt();
      var wait = at && at.ms > 1000 ? FRAME - at.ms + 100 : 0;
      // 좁은 화면에서 저절로 넘어간 동안에는 기다리지 않는다 (곧 판으로 돌아간다)
      if (wait && map.classList.contains('is-show')) return;
      busy(count, wait);
      shuffle(15).slice(0, count).forEach(function (n, j) {
        window.setTimeout(function () {
          var m = map.getBoundingClientRect();
          if (!dotView() || !m.width) return;
          var k = m.width / 584, c = n % 5, r = Math.floor(n / 5);
          var wrap = document.createElementNS(ns, 'g');
          wrap.setAttribute('class', 'netmap__fall netmap__fall--dot');
          var hole = document.createElementNS(ns, 'rect');
          hole.setAttribute('x', c * 120);
          hole.setAttribute('y', r * 120);
          hole.setAttribute('width', 104);
          hole.setAttribute('height', 104);
          var frame = artNow(), tile = hole;
          if (frame) {
            // 그림 전체를 그 점의 자리만 남기고 자른다. 커지는 기준은 그 점의 가운데다
            // (fill-box 로 두면 잘리기 전의 그림 전체가 기준이 된다)
            var clip = document.createElementNS(ns, 'clipPath');
            clip.setAttribute('id', 'netmap-drop-' + (++dropId));
            clip.appendChild(hole);
            wrap.appendChild(clip);
            var picture = frame.cloneNode(false);
            picture.setAttribute('x', 0);
            tile = document.createElementNS(ns, 'g');
            tile.setAttribute('clip-path', 'url(#netmap-drop-' + dropId + ')');
            tile.style.transformBox = 'view-box';
            tile.style.transformOrigin = (c * 120 + 52) + 'px ' + (r * 120 + 52) + 'px';
            tile.appendChild(picture);
          }
          tile.setAttribute('class', 'netmap__drop');
          wrap.appendChild(tile);
          map.appendChild(wrap);
          var f = from(pick(15), 5, 3, m.left + (c * 120 + 52) * k, m.top + (r * 120 + 52) * k, 104 * k);
          fall(tile, { x: f.x / k, y: f.y / k, scale: f.scale }, 0.5, function () { gone(wrap); });
          window.setTimeout(function () { landed(map, c, r, true); }, AGAIN * 0.8);
        }, wait + j * 450);
      });
    };
    // 점 화면으로 넘어가면 점이 다 찍힌 뒤(1.2초)에 한 번 떨어진다: 마우스를 잠깐만 올려도, 좁은 화면의 8.4초 안에도 볼 수 있다
    var enterTimer = 0;
    map.addEventListener('mouseenter', function () {
      window.clearTimeout(enterTimer);
      enterTimer = window.setTimeout(function () {
        if (!document.hidden && dotView() && inView(map)) dropDots(Math.random() < 0.3 ? 2 : 1);
      }, 1200);
    });
    map.addEventListener('mouseleave', function () { window.clearTimeout(enterTimer); });
    // 그 자리에 지금 있는 것. 글자 칸은 열다섯 자리 어디에나 앉는다 (자리 바꾸기가 묶음의 data-at 에 자리를 적는다).
    // 글자 칸이 없으면 그 자리의 빈 칸이다 (글자 칸의 처음 자리 밑에도 빈 칸이 깔려 있다: .netmap__cell--under)
    var itemAt = function (c, r) {
      var k, mover = map.querySelector('.netmap__mover[data-at="' + c + ',' + r + '"]');
      if (mover) {
        for (k = 0; k < heroItems.length; k++) if (mover.contains(heroItems[k].el)) return heroItems[k];
      }
      var cell = map.querySelector('.netmap__cells .netmap__cell[x="' + (c * 120) + '"][y="' + (r * 120) + '"]');
      if (cell) return { el: cell, c: c, r: r };
      // 빈 칸이 없는 자리 (글자 칸이 옮겨 다니지 않을 때의 글자 칸 자리)
      for (k = 0; k < heroItems.length; k++) if (heroItems[k].c === c && heroItems[k].r === r) return heroItems[k];
      return null;
    };
    var heroAgain = function () {
      window.setTimeout(heroAgain, 9000 + pick(5000)); // 9~14초마다. 전에는 8~13초, 7~12초, 4~8초마다였다: 너무 자주 떨어진다고 해서 1초씩 두 번 늘렸다
      if (document.hidden || !inView(map)) return;
      // 열에 일곱은 하나, 셋은 둘
      var count = Math.random() < 0.3 ? 2 : 1;
      // 전에는 점 화면인 동안에는 쉬었다 (map.matches(':hover, .is-show') 이면 돌아갔다)
      if (dotView()) {
        // 좁은 화면에서 저절로 넘어간 동안에는 넘어갈 때의 한 번만 떨어진다 (위): 8.4초 안에 파동까지 끝나야 한다
        if (!map.classList.contains('is-show')) dropDots(count);
        return;
      }
      busy(count);
      // 자리 열다섯 곳 가운데에서 고른다: 그 자리에 지금 있는 것(글자 칸이거나 빈 칸)이 떨어진다.
      // 전에는 칸 열다섯 개 가운데에서 골랐다 (글자 칸이 다섯 자리에만 있던 때)
      shuffle(15).slice(0, count).forEach(function (n, j) {
        window.setTimeout(function () {
          var it = itemAt(n % 5, Math.floor(n / 5));
          if (!it) return;
          var m = map.getBoundingClientRect(), b = it.el.getBoundingClientRect();
          if (!m.width || !b.width) return;
          var k = m.width / 584;
          // 칸이 지금 있는 자리 (글자 칸은 서로 자리를 바꾼다). 복사본은 원래 자리에 그려지므로 그 차이만큼 옮긴다
          var homeX = b.left + b.width / 2, homeY = b.top + b.height / 2;
          var atX = (homeX - m.left) / k, atY = (homeY - m.top) / k;
          var wrap = document.createElementNS(ns, 'g');
          wrap.setAttribute('class', 'netmap__fall');
          wrap.setAttribute('transform', 'translate(' + (atX - (it.c * 120 + 52)).toFixed(1) + ' ' + (atY - (it.r * 120 + 52)).toFixed(1) + ')');
          var copy = it.el.cloneNode(true);
          copy.style.animation = 'none';
          // 빈 칸(창문)이면 그 칸에 비치는 흐린 그림도 같이 떨어진다 (창문 묶음의 map.peekFall 이 그림을 정한다).
          // 칸과 그림을 한 묶음으로 떨어뜨린다: 커지는 기준은 그 칸의 가운데다. 닿으면 창문에 같은 그림이 남는다 (peek.land)
          var peek = it.el.classList.contains('netmap__cell') && map.peekFall ? map.peekFall(it.c, it.r) : null;
          var mover = copy;
          if (peek) {
            mover = document.createElementNS(ns, 'g');
            mover.style.transformBox = 'view-box';
            mover.style.transformOrigin = (it.c * 120 + 52) + 'px ' + (it.r * 120 + 52) + 'px';
            mover.appendChild(copy);
            // 창문의 그림과 같은 모습이다: style.css 의 .netmap__peek 가 흐리고 옅게 한다
            var shade = document.createElementNS(ns, 'g');
            shade.setAttribute('class', 'netmap__peek netmap__peek--fall');
            shade.innerHTML = '<svg x="' + (it.c * 120) + '" y="' + (it.r * 120) + '" width="104" height="104" viewBox="0 0 104 104"><g>' + peek.html + '</g></svg>';
            mover.appendChild(shade);
          }
          wrap.appendChild(mover);
          map.appendChild(wrap);
          var f = from(pick(15), 5, 3, homeX, homeY, 104 * k);
          fall(mover, { x: f.x / k, y: f.y / k, scale: f.scale }, 0.5, function () { gone(wrap); });
          // 바닥에 닿는 때는 움직임의 80% 다 (그 뒤는 제자리에서 사라지는 시간)
          window.setTimeout(function () {
            landed(map, Math.round((atX - 52) / 120), Math.round((atY - 52) / 120));
            if (peek) peek.land();
          }, AGAIN * 0.8);
        }, j * 450);
      });
    };
    var mb = map.getBoundingClientRect();
    if (mb.width) {
      var mk = mb.width / 584; // viewBox 의 1 이 몇 px 인가
      var heroLast = aim(heroItems, 5, 3, mb, 120 * mk, 104 * mk, 1 / mk, '--drop', 110);
      // 열다섯 칸이 다 앉고 자리 바꾸기의 묶음이 생긴 뒤(3.3초)에 마지막 칸의 자리를 가운데로 한 번 들썩인다
      window.setTimeout(function () { landed(map, heroLast.c, heroLast.r); }, 3450);
      // 떨어지는 동안에는 머리글 위로도 보인다 (style.css 의 .hero-visual.is-dropping)
      var visual = map.parentNode;
      visual.classList.add('is-dropping');
      window.setTimeout(function () { visual.classList.remove('is-dropping'); }, 3100);
      window.setTimeout(heroAgain, 9000 + pick(3000)); // 처음은 9~12초 뒤 (전에는 8~11초, 7~10초)
    }
  }

  // ── 인사말 그림 ──
  var pics = [];
  // 그림의 칸 하나가 앉으면 그 자리를 가운데로 둘레의 열네 칸이 들썩인다: 가까운 칸부터 차례로 왼쪽 위로 조금 솟았다 꺼진다.
  // 솟은 만큼 오른쪽 아래에 어두운 옆면(그림자)이 생긴다. 가까울수록 높이 솟는다. 카드의 기둥 물결과 같은 느낌이다
  // 두 칸이 이어서 떨어지면 두 파동이 겹친다: 칸마다 그때 지나가는 파동의 높이를 모두 더하므로, 겹치는 자리는 하나일 때보다 높이 솟는다.
  // 다만 끝없이 높아지지 않게 위쪽을 눌러 둔다 (tame). 하나일 때 칸 폭의 12%쯤, 둘이 겹치면 20%쯤이다.
  // 전에는 나중 파동이 앞의 파동을 덮어써서 겹쳐도 높아지지 않았다.
  // 아래 셋(ease, swell, tame)은 기둥 묶음에도 같은 것이 있다. 고치면 같이 고친다
  function ease(p) { return p <= 0 ? 0 : p >= 1 ? 1 : (1 - Math.cos(Math.PI * p)) / 2; }   // 천천히 시작해서 천천히 멈춘다
  // 파동 하나가 t 때 만드는 높이. p 는 { at: 솟기 시작하는 때, h: 높이, up: 솟는 시간, down: 꺼지는 시간 }
  function swell(p, t) {
    var d = t - p.at;
    if (d <= 0 || d >= p.up + p.down) return 0;
    return p.h * (d < p.up ? ease(d / p.up) : 1 - ease((d - p.up) / p.down));
  }
  // 더한 높이를 top 아래로 부드럽게 누른다 (tanh)
  function tame(sum, top) { var e = Math.exp(2 * sum / top); return top * (e - 1) / (e + 1); }
  function bump(pic, at) {
    if (document.hidden || !window.performance) return;
    var now = window.performance.now();
    // 퍼지는 모양이 매번 같지 않게 한다 (기둥 묶음의 drop-land 와 같은 값): 파동마다 빠르기와 솟는 시간, 꺼지는 시간을 무작위로 고르고,
    // 칸마다 때(±60ms)와 높이(±15%)를 조금씩 흩는다. 전에는 언제나 거리 1 에 170ms, 솟기 670ms, 꺼짐 930ms 였다
    var step = 120 + pick(111), up = 560 + pick(281), down = 820 + pick(381);
    picItems(pic).forEach(function (it) {
      var el = it.el;
      if ((it.c === at.c && it.r === at.r) || !el.animate) return;
      var far = Math.sqrt((it.c - at.c) * (it.c - at.c) + (it.r - at.r) * (it.r - at.r));
      var w = el.offsetWidth;
      // 아직 끝나지 않은 파동에 새 파동을 더한다
      el.pulses = (el.pulses || []).filter(function (p) { return p.at + p.up + p.down > now; });
      el.pulses.push({
        at: now + Math.max(0, Math.round((far - 1) * step + Math.random() * 120 - 60)),
        h: Math.max(0.045, 0.14 - far * 0.022) * w * (0.85 + Math.random() * 0.3), up: up, down: down
      });
      var end = 0;
      el.pulses.forEach(function (p) { end = Math.max(end, p.at + p.up + p.down); });
      // 지금부터 마지막 파동이 끝날 때까지를 50ms 마다 잘라 높이를 적는다
      var total = end - now, n = Math.max(2, Math.ceil(total / 50)), frames = [];
      for (var i = 0; i <= n; i++) {
        var sum = 0, t = now + total * i / n;
        el.pulses.forEach(function (p) { sum += swell(p, t); });
        var h = (i === n ? 0 : tame(sum, 0.24 * w)).toFixed(2);
        frames.push({ transform: 'translate(-' + h + 'px, -' + h + 'px)', boxShadow: h + 'px ' + h + 'px 0px rgba(4, 32, 79, 0.55)' });
      }
      if (el.bumpRun) el.bumpRun.cancel();
      el.bumpRun = el.animate(frames, { duration: total });
    });
  }
  function picItems(pic) {
    return Array.prototype.map.call(pic.querySelectorAll('.greeting-cell:not(.is-copy)'), function (el, i) {
      return { el: el, c: i % 3, r: Math.floor(i / 3) };
    });
  }
  document.addEventListener('reveal-in', function (e) {
    if (!e.target.querySelectorAll) return;
    Array.prototype.forEach.call(e.target.querySelectorAll('.greeting-pic'), function (pic) {
      var box = pic.getBoundingClientRect();
      if (!box.width) return;
      var k = box.width / 26.4;
      var last = aim(picItems(pic), 3, 5, box, 9.2 * k, 8 * k, 1, '--d', PIC_STEP);
      // 열다섯 칸이 다 앉으면 마지막 칸의 자리를 가운데로 한 번 들썩인다
      window.clearTimeout(pic.bumpTimer);
      pic.bumpTimer = window.setTimeout(function () { bump(pic, last); }, WAIT + 14 * PIC_STEP + PIC_LENGTH + 100);
      // 다 앉은 뒤부터 가끔 다시 떨어진다
      pic.dropReady = Date.now() + WAIT + 14 * PIC_STEP + PIC_LENGTH + 1500;
      if (pics.indexOf(pic) < 0) pics.push(pic);
    });
  });
  (function picAgain() {
    window.setTimeout(picAgain, 7000 + pick(4000)); // 7~11초마다 (전에는 6~10초, 5~9초)
    if (document.hidden) return;
    var ready = pics.filter(function (pic) { return pic.dropReady < Date.now() && inView(pic); });
    if (!ready.length) return;
    var pic = ready[pick(ready.length)];
    var items = picItems(pic);
    shuffle(items.length).slice(0, Math.random() < 0.3 ? 2 : 1).forEach(function (n, j) {
      window.setTimeout(function () {
        var it = items[n], b = it.el.getBoundingClientRect();
        if (!b.width) return;
        var copy = it.el.cloneNode(false);
        copy.className = 'greeting-cell is-copy';
        copy.style.animation = 'none';
        pic.appendChild(copy);
        var f = from(pick(15), 3, 5, b.left + b.width / 2, b.top + b.height / 2, b.width);
        fall(copy, f, 0.22, function () { gone(copy); });
        window.setTimeout(function () { bump(pic, it); }, AGAIN * 0.8);
      }, j * 450);
    });
  })();
})();

// 화면에 들어오면 밀려 들어오는 효과. 한 번 하고, 메뉴에서 그 구획을 누르면 다시 한다
// 움직이는 것(.reveal)은 화면 밖으로 밀려나 있어서, 움직이지 않는 바깥 상자(.reveal-on)가 들어오는지를 본다
(function () {
  var items = document.querySelectorAll('.reveal-on');
  if (!items.length) return;
  // is-in 을 붙이기 바로 앞에 reveal-in 을 낸다: 위의 묶음이 이때 칸이 떨어질 자리를 화면에 맞춰 넣는다
  function show(el) {
    var ev = document.createEvent('Event');
    ev.initEvent('reveal-in', true, false);
    el.dispatchEvent(ev);
    el.classList.add('is-in');
  }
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
// 바닥글 저작권 글의 연도는 2026 으로 둔다 (회사를 세운 해). 전에는 아래 줄로 올해로 바꿨다.
// document.getElementById('year').textContent = new Date().getFullYear();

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
    // 휴대폰 브라우저의 주소창 색을 페이지 바탕색에 맞춘다
    var bar = document.querySelector('meta[name="theme-color"]');
    if (!bar) {
      bar = document.createElement('meta');
      bar.setAttribute('name', 'theme-color');
      document.head.appendChild(bar);
    }
    bar.setAttribute('content', window.getComputedStyle(root).getPropertyValue('--paper').trim() || '#ffffff');
  }

  button.addEventListener('click', function () {
    var next = current() === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    // 브라우저가 그리는 것(빈 바탕, 스크롤 막대)도 고른 쪽을 따르게 한다
    var scheme = document.querySelector('meta[name="color-scheme"]');
    if (scheme) scheme.setAttribute('content', next);
    try { window.localStorage.setItem('theme', next); } catch (err) {}
    paint();
  });
  // 기기 설정이 바뀌면 단추도 따라간다 (고른 값이 없을 때만 화면이 바뀐다)
  if (media && media.addEventListener) media.addEventListener('change', paint);
  paint();
})();

// 맨 위로 가는 단추: 화면 한 장 넘게 내려가면 오른쪽 아래에 나타난다. 누르면 페이지 맨 위로 간다.
// 게시판은 끝까지 내리면 글을 이어 불러와서 페이지가 길어진다. 모양은 style.css 의 .to-top 에 있다.
(function () {
  var label = document.documentElement.lang === 'ko' ? '맨 위로' : 'Back to top';
  var button = document.createElement('button');
  button.className = 'to-top';
  button.type = 'button';
  button.setAttribute('aria-label', label);
  button.title = label;
  button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M12 19V5M6 11l6-6 6 6"/></svg>';
  document.body.appendChild(button);

  var shown = false;
  function check() {
    var now = window.scrollY > window.innerHeight;
    if (now === shown) return;
    shown = now;
    button.classList.toggle('is-on', now);
  }
  window.addEventListener('scroll', check, { passive: true });
  check();

  button.addEventListener('click', function () {
    var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
    // 초점을 페이지 맨 위로 옮긴다: 숨은 단추에 초점이 남지 않게
    var brand = document.querySelector('.brand');
    if (brand) brand.focus({ preventScroll: true });
  });
})();

// 첫 화면 연결 그림: 글자 칸 다섯 개가 처음 앉는 자리의 밑에도 빈 칸을 하나씩 깐다 (.netmap__cell--under).
// 글자 칸은 열다섯 자리 어디로나 옮겨 다닌다 (아래의 자리 바꾸기). 그래서 글자 칸이 떠난 자리에도 다른 자리와 같은 빈 칸이 있어야 한다:
// 그림이 비치는 창문이 있고, 기둥처럼 솟고, 다시 떨어지기도 한다. 빈 칸은 모두 열다섯 개가 된다.
// 이 다섯은 처음에 떨어지지 않고, 판이 다 앉은 뒤(.netmap.is-set)에야 보인다 (style.css).
// 이 묶음은 창문 묶음과 기둥 묶음보다 앞에 있어야 한다: 둘 다 .netmap__cell 을 세어 자리를 만든다.
// 움직임을 줄인 사람에게는 만들지 않는다 (글자 칸이 옮겨 다니지 않는다).
(function () {
  var map = document.querySelector('.netmap');
  var cells = map ? map.querySelector('.netmap__cells') : null;
  if (!map || !cells || !map.animate || !window.matchMedia) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  var tiles = map.querySelectorAll('.netmap__node, .netmap__hub');
  if (tiles.length !== 5) return;
  Array.prototype.forEach.call(tiles, function (tile) {
    // 글자 칸이 처음 앉는 자리 (data-start: 처음 자리 섞기 묶음이 적는다). 전에는 문서에 적힌 자리(.netmap__box 의 x, y)였다
    var box = tile.querySelector('.netmap__box'), at = (tile.getAttribute('data-start') || '').split(',');
    var cell = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
    cell.setAttribute('x', at.length === 2 ? at[0] * 120 : box.getAttribute('x'));
    cell.setAttribute('y', at.length === 2 ? at[1] * 120 : box.getAttribute('y'));
    cell.setAttribute('width', '104');
    cell.setAttribute('height', '104');
    cell.setAttribute('class', 'netmap__cell netmap__cell--under');
    cells.appendChild(cell);
  });
})();

// 첫 화면 연결 그림: 글자가 없는 빈 칸 열 개는 창문이다. 창문 밖으로 무언가 지나가듯 그림이 비쳤다 사라진다.
// 그림은 또렷하지 않다 (style.css 의 .netmap__peek 가 흐리고 옅게 한다). 지나가는 방식은 다섯이고 그때그때 무작위로 고른다:
//   머묾: 옆에서 들어와 잠깐 머물다 반대쪽으로 나간다
//   스침: 멈추지 않고 빠르게 휙 지나간다
//   번짐: 제자리에서 서서히 떠올랐다가 서서히 꺼진다
//   큰 그림: 판만 한 크기로 키운 그림 한 장이 모든 창문에 걸쳐 길게 지나간다 (가끔 한 번. 그동안 작은 그림은 쉰다).
//            가는 쪽은 여덟 가지다: 오른쪽, 왼쪽, 아래, 위, 그리고 대각선 넷
//   한 줄: 작은 그림 한 장이 가로줄 하나를 왼쪽에서 오른쪽으로(또는 반대로), 세로줄 하나를 위에서 아래로(또는 반대로)
//          창문에서 창문으로 이어 지나간다 (3~7초마다 한 번)
// 어느 칸에 어느 그림이 나올지도 무작위다. 작은 그림은 한 번에 넷까지 보인다.
// 그림은 모두 회사와 네 앱에 관련된 것이다. 한 장이 칸과 같은 104 × 104 이다:
//   여기서 직접 그린 것: 음반, 소리 막대, 재생 단추 (Levityfi), 말풍선, 지도 표시 (Chumsaidee), 코드 (소프트웨어), 글자 칸 다섯 개의 그림 표시
//   모은 아이콘 서른 개 (assets/icons/sprite.svg, Lucide 의 것. 그 폴더의 README.md 와 LICENSE 를 본다): 앱의 색 바탕에 흰 아이콘, 또는 흰 바탕에 앱의 색 아이콘
// 관련이 없는 그림(글자 견본, 겹친 원, 색 네 칸 등)은 unusedPictures 로 옮겼다.
// 네 앱의 그림(assets/art/*.svg, APP 카드와 마우스를 올렸을 때의 그림과 같은 파일)도 지나간다. 세 번에 한 번쯤 앱의 그림을 고른다.
// 작은 그림일 때에는 앱 그림의 가운데를 정사각형으로 잘라 보이고, 큰 그림일 때에는 앱 그림 전체(560 × 264)가 지나간다.
// 움직임을 줄인 사람에게는 나오지 않는다. 마우스를 올려 판이 사라진 동안과 탭이 가려진 동안에는 쉰다.
(function () {
  var map = document.querySelector('.netmap');
  var cells = map ? map.querySelector('.netmap__cells') : null;
  if (!map || !cells || !window.matchMedia || !map.animate) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  var BLUE = '#146ef5', INK = '#080808', GREEN = '#0e9f6e', ORANGE = '#ff6b2c', PINK = '#e5398d', PURPLE = '#7b2fd0', YELLOW = '#ffc93c';
  function bg(color) { return '<rect width="104" height="104" fill="' + color + '"/>'; }
  var pictures = [
    // 음반
    bg(ORANGE) + '<circle cx="52" cy="52" r="36" fill="' + INK + '"/><circle cx="52" cy="52" r="26" fill="none" stroke="#3a3a3a" stroke-width="2"/><circle cx="52" cy="52" r="12" fill="' + YELLOW + '"/><circle cx="52" cy="52" r="3" fill="' + INK + '"/>',
    // 소리 높낮이 막대
    bg(BLUE) + '<g fill="#fff"><rect x="14" y="44" width="8" height="16"/><rect x="28" y="30" width="8" height="44"/><rect x="42" y="18" width="8" height="68"/><rect x="56" y="36" width="8" height="32"/><rect x="70" y="24" width="8" height="56"/><rect x="84" y="42" width="8" height="20"/></g>',
    // 말풍선
    bg('#fff') + '<rect x="12" y="18" width="58" height="30" rx="8" fill="' + BLUE + '"/><path d="M22 46v12l12-12z" fill="' + BLUE + '"/><rect x="34" y="56" width="58" height="30" rx="8" fill="#e4e4e4"/><g fill="#fff"><rect x="22" y="28" width="38" height="4"/><rect x="22" y="36" width="24" height="4"/></g>',
    // 지도 표시
    bg(GREEN) + '<g fill="none" stroke="#fff" stroke-opacity="0.35" stroke-width="2"><path d="M0 30h104M0 74h104M30 0v104M74 0v104"/></g><path d="M52 18c-14 0-24 10-24 23 0 17 24 45 24 45s24-28 24-45c0-13-10-23-24-23z" fill="#fff"/><circle cx="52" cy="42" r="9" fill="' + GREEN + '"/>',
    // 코드
    bg(INK) + '<g fill="none" stroke-width="6" stroke-linecap="square"><path d="M36 34L18 52l18 18" stroke="' + GREEN + '"/><path d="M68 34l18 18-18 18" stroke="' + GREEN + '"/><path d="M58 28L46 76" stroke="#fff"/></g>',
    // 재생 단추
    bg(INK) + '<circle cx="52" cy="52" r="30" fill="#fff"/><path d="M44 36l26 16-26 16z" fill="' + INK + '"/>',
    // 아래 다섯은 글자 칸 다섯 개의 그림 표시다 (칸에 있는 24 짜리 그림을 2.6배로 키웠다). 모양을 바꾸면 index.html 의 .netmap__icon 도 본다.
    // 바탕색은 다섯이 모두 다르고, 앞의 글자 칸(파랑)과도 다르다
    // Levityfi: 소리 막대
    bg(PURPLE) + '<g transform="translate(20.8 20.8) scale(2.6)" fill="#fff"><rect y="8" width="3" height="8"/><rect x="5.25" y="2" width="3" height="20"/><rect x="10.5" y="6" width="3" height="12"/><rect x="15.75" width="3" height="24"/><rect x="21" y="9" width="3" height="6"/></g>',
    // Chumsaidee: 말풍선
    bg(GREEN) + '<g transform="translate(20.8 20.8) scale(2.6)" fill="#fff"><path d="M2 1h20a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H11l-6 6v-6H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2z"/></g>',
    // NativePPT: 발표 화면
    bg(ORANGE) + '<g transform="translate(20.8 20.8) scale(2.6)" fill="#fff"><path d="M0 1h24v3h-1v13H13v3h4v3H7v-3h4v-3H1V4H0zM4 4v10h16V4z"/><rect x="6.5" y="9" width="2.5" height="3.5"/><rect x="10.75" y="6.5" width="2.5" height="6"/><rect x="15" y="8" width="2.5" height="4.5"/></g>',
    // ThaiSweety: 하트
    bg(PINK) + '<g transform="translate(20.8 20.8) scale(2.6)" fill="#fff"><path d="M12 23C4 17 0 12.5 0 7.5a6.5 6.5 0 0 1 12-3.4A6.5 6.5 0 0 1 24 7.5c0 5-4 9.5-12 15.5z"/></g>',
    // 엠송삼사: 회사 표시 (점 가로 5, 세로 3)
    bg(YELLOW) + '<g transform="translate(14.8 30.4) scale(2.4)" fill="' + INK + '">' +
      [[1, 0.5, 0.5, 0.5, 1], [1, 0.75, 0.5, 0.75, 1], [1, 0.5, 0.75, 0.5, 1]].map(function (row, r) {
        return row.map(function (o, c) {
          return '<rect x="' + (c * 6.5) + '" y="' + (r * 6.5) + '" width="5" height="5" opacity="' + o + '"/>';
        }).join('');
      }).join('') + '</g>'
  ];

  // 전에 지나가던 그림 가운데 사이트와 관련이 없는 것들이다. 지금은 쓰지 않는다 (지우지 않고 둔다). 다시 쓰려면 pictures 에 넣는다
  var unusedPictures = [
    // 화면 짜임: 머리 줄, 큰 칸 하나, 작은 칸 둘
    bg('#fff') + '<rect x="12" y="12" width="80" height="10" fill="#e4e4e4"/><rect x="12" y="28" width="48" height="64" fill="' + BLUE + '"/><rect x="66" y="28" width="26" height="29" fill="#e4e4e4"/><rect x="66" y="63" width="26" height="29" fill="' + YELLOW + '"/>',
    // 막대 그래프
    bg(INK) + '<g fill="#fff"><rect x="14" y="58" width="12" height="32"/><rect x="46" y="44" width="12" height="46"/><rect x="78" y="66" width="12" height="24"/></g><g fill="' + BLUE + '"><rect x="30" y="30" width="12" height="60"/><rect x="62" y="16" width="12" height="74"/></g>',
    // 고른 상자와 마우스 화살표
    bg('#f2f2f2') + '<rect x="18" y="22" width="56" height="44" fill="#fff" stroke="' + BLUE + '" stroke-width="2"/><g fill="#fff" stroke="' + BLUE + '" stroke-width="2"><rect x="14" y="18" width="8" height="8"/><rect x="70" y="18" width="8" height="8"/><rect x="14" y="62" width="8" height="8"/><rect x="70" y="62" width="8" height="8"/></g><path d="M62 54l26 10-11 4 8 13-6 4-8-13-8 8z" fill="' + INK + '"/>',
    // 겹친 원
    bg(PURPLE) + '<circle cx="42" cy="46" r="28" fill="' + PINK + '"/><circle cx="66" cy="62" r="24" fill="' + YELLOW + '"/>',
    // 색 네 칸
    '<rect width="52" height="52" fill="' + BLUE + '"/><rect x="52" width="52" height="52" fill="' + YELLOW + '"/><rect y="52" width="52" height="52" fill="' + PINK + '"/><rect x="52" y="52" width="52" height="52" fill="' + GREEN + '"/>',
    // 켜고 끄는 단추
    bg('#fff') + '<rect x="20" y="22" width="64" height="24" rx="12" fill="' + BLUE + '"/><circle cx="72" cy="34" r="8" fill="#fff"/><rect x="20" y="58" width="64" height="24" rx="12" fill="#d8d8d8"/><circle cx="32" cy="70" r="8" fill="#fff"/>',
    // 글자 견본
    bg(YELLOW) + '<text x="52" y="70" text-anchor="middle" font-size="52" font-weight="700" fill="' + INK + '">Aa</text>',
    // 선 그래프
    bg('#fff') + '<g fill="none" stroke="#e4e4e4" stroke-width="2"><path d="M12 28h80M12 52h80M12 76h80"/></g><path d="M12 78l20-22 18 10 22-36 20 12" fill="none" stroke="' + PINK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><circle cx="72" cy="30" r="6" fill="' + PINK + '"/>',
    // 과녁
    bg(PINK) + '<circle cx="52" cy="52" r="36" fill="#fff"/><circle cx="52" cy="52" r="24" fill="' + PINK + '"/><circle cx="52" cy="52" r="12" fill="#fff"/>',
    // 쌓인 판
    bg('#f2f2f2') + '<rect x="16" y="20" width="56" height="40" fill="' + PURPLE + '"/><rect x="26" y="32" width="56" height="40" fill="' + BLUE + '"/><rect x="36" y="44" width="56" height="40" fill="' + YELLOW + '"/>'
  ];

  // 네 앱의 그림. 그림 주소는 style.css 의 주소에서 만든다 (위의 그림 띠와 같은 주소여서 한 번만 받는다).
  // APP_W 는 높이를 104 로 맞췄을 때 그림 전체의 너비다 (560 × 264 의 비율)
  var sheet = document.querySelector('link[rel="stylesheet"][href*="style.css"]');
  var apps = sheet ? ['levityfi', 'chumsaidee', 'nativeppt', 'thaisweety'].map(function (name) {
    return sheet.getAttribute('href').replace('style.css', 'art/' + name + '.svg');
  }) : [];
  var APP_W = 221;
  var firstApp = pictures.length;   // 이 번호부터가 앱의 그림이다
  apps.forEach(function (src) {
    pictures.push('<image href="' + src + '" width="104" height="104" preserveAspectRatio="xMidYMid slice"/>');
  });

  // 모은 아이콘: sprite.svg 를 한 번 받아서 아이콘마다 그림 한 장(104 × 104)을 만든다. 아이콘(24)은 2.6배로 키워 가운데에 둔다.
  // 바탕색은 관련된 앱의 색이다 (data-app). 한 장 걸러 한 장은 흰 바탕에 앱의 색으로 그린다.
  // 만든 그림은 앱의 그림 앞에 끼워 넣는다. 받지 못하면 아이콘 없이 나머지 그림만 지나간다
  var iconColors = { levityfi: PURPLE, chumsaidee: GREEN, nativeppt: ORANGE, thaisweety: PINK };
  if (sheet && window.fetch) {
    window.fetch(sheet.getAttribute('href').replace('style.css', 'icons/sprite.svg')).then(function (res) {
      return res.ok ? res.text() : '';
    }).then(function (text) {
      var find = /<symbol id="[a-z0-9-]+" data-app="([a-z]+)" viewBox="0 0 24 24">([^]*?)<\/symbol>/g;
      var tiles = [], found, count = 0;
      while ((found = find.exec(text))) {
        var color = iconColors[found[1]];
        if (!color) continue;
        var flip = count++ % 2 === 1;
        tiles.push(bg(flip ? '#fff' : color) + '<g transform="translate(20.8 20.8) scale(2.6)" fill="none" stroke="' + (flip ? color : '#fff') +
          '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + found[2] + '</g>');
      }
      Array.prototype.splice.apply(pictures, [firstApp, 0].concat(tiles));
      firstApp += tiles.length;
    }).catch(function () {});
  }

  // 창문: 빈 칸마다 하나. 안쪽 svg 가 칸 밖으로 나간 그림을 잘라 준다
  var ns = 'http://www.w3.org/2000/svg';
  var group = document.createElementNS(ns, 'g');
  group.setAttribute('class', 'netmap__peek');
  group.setAttribute('aria-hidden', 'true');
  var holes = '';   // 큰 그림이 보일 자리: 빈 칸 열 개
  var wins = Array.prototype.map.call(cells.querySelectorAll('.netmap__cell'), function (cell) {
    var x = cell.getAttribute('x'), y = cell.getAttribute('y');
    var win = document.createElementNS(ns, 'svg');
    win.setAttribute('x', x);
    win.setAttribute('y', y);
    win.setAttribute('width', '104');
    win.setAttribute('height', '104');
    win.setAttribute('viewBox', '0 0 104 104');
    var inner = document.createElementNS(ns, 'g');
    win.appendChild(inner);
    // 창문을 묶음 하나로 싼다. 칸이 기둥처럼 솟을 때 아래의 묶음이 이 묶음을 같이 올린다 (data-at 은 '가로 번호,세로 번호')
    var wrap = document.createElementNS(ns, 'g');
    wrap.setAttribute('class', 'netmap__peek-win');
    wrap.setAttribute('data-at', Math.round(x / 120) + ',' + Math.round(y / 120));
    wrap.appendChild(win);
    group.appendChild(wrap);
    // data-at 은 위의 창문 묶음과 같다: 칸이 솟으면 큰 그림의 창도 같이 올라간다
    holes += '<rect data-at="' + Math.round(x / 120) + ',' + Math.round(y / 120) + '" x="' + x + '" y="' + y + '" width="104" height="104"/>';
    return { inner: inner, busy: false, at: Math.round(x / 120) + ',' + Math.round(y / 120) };
  });
  // 큰 그림의 자리: 모든 창문에 걸친다. 창문 밖(칸 사이, 글자 칸)은 clipPath 가 가린다
  var wide = document.createElementNS(ns, 'g');
  wide.setAttribute('class', 'netmap__peek-wide');
  // 안쪽 묶음은 둘이다: 큰 그림의 것, 한 줄을 지나가는 작은 그림의 것
  wide.innerHTML = '<defs><clipPath id="netmap-peek-holes">' + holes + '</clipPath></defs>' +
    '<g clip-path="url(#netmap-peek-holes)"><g class="netmap__peek-big"></g><g class="netmap__peek-line"></g></g>';
  group.appendChild(wide);
  var wideInner = wide.lastChild.firstChild;
  var lineInner = wide.lastChild.lastChild;
  // 칸 바로 위, 물결과 선의 아래에 둔다
  cells.parentNode.insertBefore(group, cells.nextSibling);

  function pick(n) { return Math.floor(Math.random() * n); }
  // 지나갈 그림의 번호를 고른다. 세 번에 한 번쯤은 앱의 그림이다
  function pickPicture() {
    if (apps.length && Math.random() < 0.34) return firstApp + pick(apps.length);
    return pick(firstApp);
  }
  var showing = [];       // 지금 보이는 작은 그림의 번호 (같은 그림을 한꺼번에 둘 보이지 않는다)
  var MAX = 4;
  var wideOn = false;     // 큰 그림이 지나가는 중
  var wideAt = 0;         // 다음 큰 그림을 보일 때 (ms, performance.now 기준)
  var lineOn = false;     // 작은 그림이 한 줄을 지나가는 중
  var lineAt = 0;         // 다음에 한 줄을 지나가게 할 때
  var SLIDE = 'cubic-bezier(0.2, 0.8, 0.2, 1)', LEAVE = 'cubic-bezier(0.8, 0, 0.8, 0.2)';

  // 작은 그림 한 장이 지나가는 방식. 머묾 45%, 스침 25%, 번짐 30%
  function frames() {
    var r = Math.random();
    var from = Math.random() < 0.5 ? -104 : 104;   // 들어오는 쪽. 반대쪽으로 나간다
    if (r < 0.45) {
      var stay = 700 + pick(900), total = 260 + stay + 260;
      return { total: total, keys: [
        { transform: 'translateX(' + from + 'px)', easing: SLIDE },
        { transform: 'translateX(0)', offset: 260 / total },
        { transform: 'translateX(0)', offset: (260 + stay) / total, easing: LEAVE },
        { transform: 'translateX(' + (-from) + 'px)' }
      ] };
    }
    if (r < 0.7) {
      return { total: 380 + pick(160), keys: [
        { transform: 'translateX(' + from + 'px)' },
        { transform: 'translateX(' + (-from) + 'px)' }
      ] };
    }
    var hold = 500 + pick(700), all = 600 + hold + 900;
    return { total: all, keys: [
      { opacity: 0, transform: 'scale(1.18)', easing: 'ease-out' },
      { opacity: 1, transform: 'scale(1)', offset: 600 / all },
      { opacity: 1, transform: 'scale(1)', offset: (600 + hold) / all, easing: 'ease-in' },
      { opacity: 0, transform: 'scale(1)' }
    ] };
  }

  // 큰 그림: 104 짜리 그림을 3.5배(364, 판의 높이 344 보다 조금 크다)로 키워 판의 한쪽 밖에서 맞은쪽 밖으로 보낸다.
  // 가는 쪽은 여덟 가지 가운데 무작위로 고른다. 바로 앞 번과 같은 쪽은 고르지 않는다
  var lastWay = -1;
  function passWide() {
    var n = pickPicture();
    var app = n >= firstApp;
    var wpx = app ? Math.round(APP_W * 3.5) : 364;   // 키운 그림의 너비. 앱의 그림은 옆으로 길다 (774)
    var L = -wpx, R = 584, T = -364, B = 344;   // 그림의 왼쪽 위 귀퉁이가 판 밖에 있는 자리 (왼쪽, 오른쪽, 위, 아래)
    var mid = app ? -95 : pick(221);            // 위아래로 갈 때의 가로 자리 (0 ~ 584 - 364). 앱의 그림은 판보다 넓어서 가운데에 맞춘다
    var ways = [
      [L, 0, R, 0], [R, 0, L, 0],               // 오른쪽으로, 왼쪽으로
      [mid, T, mid, B], [mid, B, mid, T],       // 아래로, 위로
      [L, T, R, B], [R, T, L, B],               // 왼쪽 위에서 오른쪽 아래로, 오른쪽 위에서 왼쪽 아래로
      [L, B, R, T], [R, B, L, T]                // 왼쪽 아래에서 오른쪽 위로, 오른쪽 아래에서 왼쪽 위로
    ];
    var w = pick(ways.length);
    if (w === lastWay) w = (w + 1 + pick(ways.length - 1)) % ways.length;
    lastWay = w;
    var way = ways[w];
    wideOn = true;
    wideInner.innerHTML = app
      ? '<image href="' + apps[n - firstApp] + '" width="' + APP_W + '" height="104" preserveAspectRatio="xMidYMid slice"/>'
      : pictures[n];
    var run = wideInner.animate([
      { transform: 'translate(' + way[0] + 'px, ' + way[1] + 'px) scale(3.5)' },
      { transform: 'translate(' + way[2] + 'px, ' + way[3] + 'px) scale(3.5)' }
    ], { duration: (app ? 3400 : 2400) + pick(800), easing: 'cubic-bezier(0.45, 0, 0.55, 1)' });
    run.onfinish = run.oncancel = function () {
      wideInner.innerHTML = '';
      wideOn = false;
      wideAt = performance.now() + 6000 + pick(5000);   // 다음 것은 6~11초 뒤
    };
  }

  // 한 줄: 작은 그림(104) 한 장이 가로줄이나 세로줄 하나를 끝에서 끝까지 지나간다. 창문(빈 칸)을 지날 때만 보인다.
  // 세로줄은 빈 칸이 둘 넘게 있는 가운데 세 줄만 쓴다 (맨 왼쪽과 맨 오른쪽 줄에는 빈 칸이 하나뿐이다)
  function passLine() {
    var back = Math.random() < 0.5, from, to, time;
    if (Math.random() < 0.5) {
      var y = pick(3) * 120;                    // 가로줄 셋 가운데 하나
      from = [back ? 584 : -104, y];
      to = [back ? -104 : 584, y];
      time = 1500 + pick(700);
    } else {
      var x = (1 + pick(3)) * 120;              // 세로줄 가운데 셋 가운데 하나
      from = [x, back ? 344 : -104];
      to = [x, back ? -104 : 344];
      time = 1100 + pick(500);
    }
    lineOn = true;
    lineInner.innerHTML = pictures[pickPicture()];
    var run = lineInner.animate([
      { transform: 'translate(' + from[0] + 'px, ' + from[1] + 'px)' },
      { transform: 'translate(' + to[0] + 'px, ' + to[1] + 'px)' }
    ], { duration: time, easing: 'cubic-bezier(0.4, 0, 0.6, 1)' });
    run.onfinish = run.oncancel = function () {
      lineInner.innerHTML = '';
      lineOn = false;
      lineAt = performance.now() + 3000 + pick(4000);   // 다음 것은 3~7초 뒤
    };
  }

  function pass() {
    if (document.hidden || map.matches(':hover, .is-show') || wideOn) return;
    // 큰 그림을 보일 때가 되면 작은 그림을 더 내지 않고, 다 나간 뒤에 큰 그림을 보낸다
    if (performance.now() > wideAt) {
      if (!showing.length && !lineOn) passWide();
      return;
    }
    if (!lineOn && performance.now() > lineAt) passLine();
    // 글자 칸이 덮고 있는 창문은 쓰지 않는다 (그림이 보이지 않는다). 글자 칸의 자리는 자리 바꾸기가 data-at 에 적는다
    var free = wins.filter(function (w) { return !w.busy && !map.querySelector('.netmap__mover[data-at="' + w.at + '"]'); });
    if (showing.length >= MAX || !free.length) return;
    var win = free[pick(free.length)];
    var n = pickPicture();
    if (showing.indexOf(n) >= 0) return;
    var how = frames();
    win.busy = true;
    showing.push(n);
    win.inner.innerHTML = pictures[n];
    var run = win.inner.animate(how.keys, { duration: how.total });
    // 끝나면 창문을 비운다. 떨어지는 칸이 이 창문을 쓰려고 먼저 비울 수도 있다 (아래 peekFall): 두 번 비우지 않는다
    var over = false;
    win.free = function () {
      if (over) return;
      over = true;
      win.inner.innerHTML = '';
      win.busy = false;
      win.free = null;
      var at = showing.indexOf(n);
      if (at >= 0) showing.splice(at, 1);
    };
    win.run = run;
    run.onfinish = run.oncancel = win.free;
  }
  // 칸이 다시 떨어질 때('칸 떨어뜨리기' 묶음의 heroAgain) 그 칸의 창문에 나올 그림을 정해 준다.
  // 떨어지는 칸에 그 그림이 흐리게 실려 오고(html), 바닥에 닿으면(land) 창문에 같은 그림이 잠깐 머물다 꺼진다:
  // 그림이 나오는 때와 칸이 떨어지는 때가 맞는다. 전에는 떨어지는 칸이 파란 네모뿐이었다.
  // 글자 칸이면 null 을 준다. 그 창문에 다른 그림이 지나가는 중이면 그 그림을 거둔다
  map.peekFall = function (c, r) {
    var win = null;
    for (var i = 0; i < wins.length; i++) if (wins[i].at === c + ',' + r) win = wins[i];
    if (!win || !firstApp) return null;
    if (win.free) win.free();
    if (win.run) win.run.cancel();
    var n = pickPicture();
    for (var tries = 0; tries < 6 && showing.indexOf(n) >= 0; tries++) n = pickPicture();
    var html = pictures[n], over = false;
    win.busy = true;
    showing.push(n);
    win.free = function () {
      if (over) return;
      over = true;
      win.inner.innerHTML = '';
      win.busy = false;
      win.free = null;
      var at = showing.indexOf(n);
      if (at >= 0) showing.splice(at, 1);
    };
    var free = win.free;
    return {
      html: html,
      land: function () {
        if (over) return;
        var hold = 700 + pick(700), all = hold + 900;
        win.inner.innerHTML = html;
        var run = win.inner.animate([
          { opacity: 1 },
          { opacity: 1, offset: hold / all, easing: 'ease-in' },
          { opacity: 0 }
        ], { duration: all });
        win.run = run;
        run.onfinish = run.oncancel = free;
      },
      drop: free
    };
  };
  // 판의 칸이 다 내려앉은 뒤(3.3초)부터 0.28초마다 하나씩 시도한다. 첫 한 줄은 그로부터 2.5초 뒤, 첫 큰 그림은 6초 뒤다.
  // 전에는 2초부터였다 (칸이 떨어지는 시간이 길어져서 늦췄다)
  window.setTimeout(function () {
    lineAt = performance.now() + 2500;
    wideAt = performance.now() + 6000;
    window.setInterval(pass, 280);
  }, 3300);
})();

// 홈 카드의 글자 칸 다섯 개(앱 넷, 회사 하나)가 열다섯 자리 어디로나 옮겨 다닌다. 칸의 모양은 그대로다.
// 처음부터 무작위 자리에 떨어져 앉는다 (위의 처음 자리 섞기 묶음). 다 앉은 뒤에 다섯이 한꺼번에 다시 무작위 자리로 흩어진다.
// 처음에는 문서에 적힌 자리(귀퉁이 넷, 한가운데)에 떨어져 앉았다가 흩어졌다.
// 그 뒤로 3~5.5초마다 한 번 옮긴다. 옮기는 방식은 넷이고 그때그때 무작위로 고른다:
//   오가기: 두 칸이 서로 엇갈려 지나가 자리를 바꾼다 (하나는 앞으로 조금 커지고, 하나는 뒤로 작아진다)
//   숨었다 나오기: 한 칸(열에 넷은 두 칸)이 작아지며 사라졌다가 빈 자리에서 다시 나타난다
//   미끄러지기: 한 칸이 빈 자리로 미끄러져 간다
//   바꿔 나오기: 두 칸이 사라졌다가 서로의 자리에서 다시 나타난다
// 전에는 자리가 다섯 곳(귀퉁이 넷, 한가운데)뿐이었고 다섯 칸이 그 안에서만 자리를 바꿨다: 자리가 고정되어 보인다고 해서 바꿨다.
// 그때의 방식 가운데 '돌기'(귀퉁이 네 칸이 가장자리를 따라 돈다)와 '선 따라 오가기'(가운데와 귀퉁이)는 뺐다.
// 글자 칸이 떠난 자리에는 그 밑에 깔린 빈 칸(.netmap__cell--under, 위의 묶음)이 보인다. 전에는 여기서 .netmap__seat 를 그렸다.
// 칸이 앉은 자리는 data-seat(0~14: 세로 번호 × 5 + 가로 번호)와 data-at('가로 번호,세로 번호')에 적는다: 창문, 기둥, 칸 떨어뜨리기가 data-at 을 본다.
// 움직임을 줄인 사람에게는 하지 않는다. 마우스를 올려 판이 사라진 동안과 탭이 가려진 동안에는 쉰다.
(function () {
  var map = document.querySelector('.netmap');
  if (!map || !map.animate || !window.matchMedia) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  var nodes = map.querySelectorAll('.netmap__node, .netmap__hub');
  if (nodes.length !== 5) return;

  var ns = 'http://www.w3.org/2000/svg';
  var SEATS = [];   // 자리 열다섯 곳의 왼쪽 위 귀퉁이. 번호는 세로 번호 × 5 + 가로 번호
  for (var row = 0; row < 3; row++) for (var col = 0; col < 5; col++) SEATS.push([col * 120, row * 120]);
  var items = [];

  function shift(it, seat, scale) {
    return 'translate(' + (SEATS[seat][0] - it.home[0]) + 'px, ' + (SEATS[seat][1] - it.home[1]) + 'px)' +
      (scale ? ' scale(' + scale + ')' : '');
  }
  // 칸을 그 자리에 앉힌다. 움직임이 돌고 있는 동안에는 움직임이 이 값을 덮는다
  function seatAt(it, seat) {
    it.seat = seat;
    it.mover.setAttribute('data-seat', seat);
    it.mover.setAttribute('data-at', (seat % 5) + ',' + Math.floor(seat / 5));
    it.mover.style.transform = shift(it, seat);
  }
  function pick(n) { return Math.floor(Math.random() * n); }
  // 글자 칸이 없는 자리들
  function open() {
    var taken = items.map(function (it) { return it.seat; });
    return SEATS.map(function (s, i) { return i; }).filter(function (i) { return taken.indexOf(i) < 0; });
  }
  // 두 자리 사이를 가는 시간: 멀수록 길다 (700~1400ms)
  function time(a, b) {
    var dx = SEATS[a][0] - SEATS[b][0], dy = SEATS[a][1] - SEATS[b][1];
    return Math.round(700 + Math.sqrt(dx * dx + dy * dy) * 1.3);
  }

  var EASE = 'cubic-bezier(0.65, 0, 0.35, 1)', POP = 'cubic-bezier(0.2, 1.4, 0.4, 1)';

  // 미끄러져 옮기기. lift 는 가는 길 한가운데에서의 크기 (1 보다 크면 앞으로, 작으면 뒤로 지나간다)
  function slide(it, to, ms, lift) {
    var from = it.seat;
    seatAt(it, to);
    var mid = lift || 1;
    // 가는 길의 한가운데: 두 자리의 중간
    var half = 'translate(' + ((SEATS[from][0] + SEATS[to][0]) / 2 - it.home[0]) + 'px, ' +
      ((SEATS[from][1] + SEATS[to][1]) / 2 - it.home[1]) + 'px) scale(' + mid + ')';
    return it.mover.animate([
      { transform: shift(it, from, 1), opacity: 1 },
      { transform: half, opacity: mid < 1 ? 0.6 : 1 },
      { transform: shift(it, to, 1), opacity: 1 }
    ], { duration: ms, easing: EASE });
  }
  // 사라졌다가 다른 자리에서 나타나기
  function hop(it, to, delay) {
    var from = it.seat;
    seatAt(it, to);
    return it.mover.animate([
      { transform: shift(it, from, 1), opacity: 1, easing: 'ease-in' },
      { transform: shift(it, from, 0.8), opacity: 0, offset: 0.28 },
      { transform: shift(it, to, 0.8), opacity: 0, offset: 0.6, easing: POP },
      { transform: shift(it, to, 1), opacity: 1 }
    ], { duration: 1000, delay: delay || 0, fill: 'backwards' });
  }

  // 두 칸이 엇갈려 지나간다. 문서에서 뒤에 적힌 칸이 위에 그려지므로 그 칸을 앞으로 보낸다
  function cross(a, b, ms) {
    var aOnTop = items.indexOf(a) > items.indexOf(b);
    var sa = a.seat, sb = b.seat;
    slide(a, sb, ms, aOnTop ? 1.08 : 0.86);
    return slide(b, sa, ms, aOnTop ? 0.86 : 1.08);
  }
  // 다섯 칸이 한꺼번에 무작위 자리로 흩어진다 (사라졌다가 나타난다). 처음 한 번 쓴다
  function scatter() {
    var all = SEATS.map(function (s, i) { return i; }), run = null;
    items.forEach(function (it, i) {
      run = hop(it, all.splice(pick(all.length), 1)[0], i * 140);
    });
    return run;
  }

  var last = -1;
  function move() {
    var kind = pick(4);
    if (kind === last) kind = (kind + 1 + pick(3)) % 4;   // 같은 방식을 잇달아 쓰지 않는다
    last = kind;
    var n = pick(5), a = items[n], b = items[(n + 1 + pick(4)) % 5], free = open();
    if (kind === 0) return cross(a, b, time(a.seat, b.seat));
    if (kind === 1) {
      var run = hop(a, free.splice(pick(free.length), 1)[0], 0);
      if (Math.random() < 0.4) run = hop(b, free[pick(free.length)], 160);
      return run;
    }
    if (kind === 2) {
      var to = free[pick(free.length)];
      return slide(a, to, time(a.seat, to), 1.06);
    }
    var sa = a.seat, sb = b.seat;
    hop(a, sb, 0);
    return hop(b, sa, 160);
  }

  var busy = false, spread = false;
  function tick() {
    var wait = 600;   // 쉬는 동안에는 0.6초 뒤에 다시 본다
    // 글자 칸이 기둥처럼 솟아 있는 동안(is-up, 아래의 묶음이 붙인다)에는 기다린다.
    // 칸이 떨어지고 있는 동안에도 기다린다 (map.dropUntil 은 파동이 끝날 때다: 그 2.5초 앞이 칸이 앉은 바로 뒤다)
    if (!busy && !document.hidden && !map.matches(':hover, .is-show') && !map.querySelector('.netmap__mover.is-up') &&
        !((map.dropUntil || 0) - 2500 > Date.now())) {
      busy = true;
      var run = spread ? move() : scatter();
      spread = true;
      run.onfinish = run.oncancel = function () { busy = false; };
      wait = 3000 + pick(2500);
    }
    window.setTimeout(tick, wait);
  }

  // 칸이 모두 내려앉은 뒤(3.3초)에 준비하고, 그로부터 0.9초 뒤에 흩어진다. 전에는 2초 뒤에 처음 바꿨다
  window.setTimeout(function () {
    // 칸이 위에서 떨어지는 움직임(style.css 의 cell-drop)을 뗀다. 아래에서 칸을 묶음으로 옮겨 붙일 때 다시 떨어지지 않게 한다
    map.classList.add('is-set');
    // 칸마다 옮기는 묶음(.netmap__mover)으로 싼다. 칸 자신의 나타나는 움직임(netmap-pop)은 건드리지 않는다.
    // 묶음은 칸이 있던 자리에 그대로 넣는다 (칸을 다른 곳으로 옮겨 붙이면 나타나는 움직임이 다시 돈다)
    Array.prototype.forEach.call(nodes, function (node) {
      var box = node.querySelector('.netmap__box');
      var home = [parseFloat(box.getAttribute('x')), parseFloat(box.getAttribute('y'))];
      var mover = document.createElementNS(ns, 'g');
      mover.setAttribute('class', 'netmap__mover');
      map.insertBefore(mover, node);
      mover.appendChild(node);
      var it = { mover: mover, home: home, seat: 0 };
      items.push(it);
      // 처음 앉은 자리: 처음 자리 섞기 묶음이 무작위로 골라 data-start 에 적었다 (없으면 문서의 자리).
      // 그 자리까지는 칸의 translate 로 가 있었다: 이제 묶음의 transform 이 맡는다
      var at = (node.getAttribute('data-start') || '').split(',');
      node.style.translate = '';
      seatAt(it, at.length === 2 ? Number(at[1]) * 5 + Number(at[0]) : Math.round(home[1] / 120) * 5 + Math.round(home[0] / 120));
    });
    window.setTimeout(tick, 900);
  }, 3300);
})();

// 홈 카드의 칸 열다섯 개가 기둥처럼 솟았다 꺼진다. 칸의 윗면(지금의 칸 그대로)이 왼쪽 위로 조금 올라가고,
// 그 오른쪽과 아래쪽에 어두운 옆면 둘이 생겨서 위에서 비스듬히 내려다본 기둥으로 보인다. 평소의 판은 전과 같이 평평하다.
//   하나씩: 1.6~2.8초마다 아무 칸 하나가 솟았다가 꺼진다
//   물결: 아래 셋이 차례로 되풀이된다. 하나가 끝나고 0.2~0.6초 뒤에 다음 것이 나온다
//     1. 가로줄 하나가 칸에서 칸으로 차례로 솟았다가 꺼진다
//     2. 세로줄 하나가 그렇게 한다
//     3. 파도: 판 전체(열다섯 칸)를 한 방향으로 쓸고 간다. 방향은 여덟 가지(좌우, 위아래, 대각선 넷)이고 바로 앞 번과 다르게 고른다
// 솟을 때도 꺼질 때도 천천히 시작해서 천천히 멈춘다 (튀어 오르지 않는다). 물결의 칸은 꼭대기에 머무르지 않고 바로 꺼지기 시작하며,
// 한 칸이 솟았다 꺼지는 시간(1.9초)이 이웃 칸과의 시간 차이(0.14~0.2초)보다 훨씬 길다. 그래서 줄 전체가 하나의 물결로 넘실거린다.
// 빈 칸은 그 위의 창문 그림과 큰 그림의 창도 같이 올라간다. 글자 칸은 자리를 바꾸는 중에는 솟지 않고, 솟아 있는 동안에는 자리를 바꾸지 않는다
// (.netmap__mover 의 is-up 을 위의 자리 바꾸기가 본다).
// 마우스를 올려 판이 사라지고 점 열다섯 개에 앱 그림이 보이는 동안에는, 그 점들이 같은 물결(파도, 가로줄, 세로줄)로 솟았다 꺼진다.
// 옆면은 폭(또는 높이)이 1 인 네모를 45도로 기울이고 솟은 높이만큼 늘인 것이다 (style.css 의 .netmap__side).
// 움직임을 줄인 사람에게는 하지 않는다. 탭이 가려진 동안에는 쉰다.
(function () {
  var map = document.querySelector('.netmap');
  var cells = map ? map.querySelector('.netmap__cells') : null;
  if (!map || !cells || !map.animate || !window.matchMedia) return;
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;

  var ns = 'http://www.w3.org/2000/svg';
  var SIZE = 104, STEP = 120;   // 칸의 크기, 칸에서 다음 칸까지 (틈 16)
  function make(tag, attrs) {
    var node = document.createElementNS(ns, tag);
    Object.keys(attrs).forEach(function (key) { node.setAttribute(key, attrs[key]); });
    return node;
  }
  // 옆면 하나: 칸의 파란색(칸과 같은 진하기) 위에 어두운 색을 덮는다. 네모는 윗면 밑으로 조금 더 들어가서 틈이 보이지 않는다
  // opacity 를 주지 않으면 네모 하나만 넣는다 (마우스를 올렸을 때의 옆면. 색은 style.css 가 정한다)
  function side(kind, opacity) {
    var g = make('g', { class: 'netmap__side netmap__side--' + kind });
    var size = kind === 'right' ? { width: 1.12, height: SIZE } : { width: SIZE, height: 1.12 };
    if (opacity === undefined) {
      g.appendChild(make('rect', size));
      return g;
    }
    var blue = make('rect', size), shade = make('rect', size);
    blue.setAttribute('class', 'netmap__side-blue');
    blue.setAttribute('fill-opacity', opacity);
    shade.setAttribute('class', 'netmap__side-shade');
    g.appendChild(blue);
    g.appendChild(shade);
    return g;
  }
  // 솟은 높이 h 일 때의 옆면 모양. x, y 는 칸의 왼쪽 위 귀퉁이
  function rightAt(x, y, h) { return 'translate(' + (x + SIZE) + 'px, ' + y + 'px) skewY(45deg) scaleX(' + (-h) + ')'; }
  function bottomAt(x, y, h) { return 'translate(' + x + 'px, ' + (y + SIZE) + 'px) skewX(45deg) scaleY(' + (-h) + ')'; }
  function topAt(h) { return 'translate(' + (-h) + 'px, ' + (-h) + 'px)'; }

  var spots = {};   // 자리 열다섯 곳. 이름은 '가로 번호,세로 번호' (0,0 이 왼쪽 위)
  function key(x, y) { return Math.round(x / STEP) + ',' + Math.round(y / STEP); }

  // 빈 칸 열 개: 옆면과 받침을 칸들 밑에 넣는다. 받침은 윗면과 같이 움직이는 바탕색 네모로, 연한 칸 밑으로 옆면이 비치지 않게 한다
  var under = document.createDocumentFragment();
  Array.prototype.forEach.call(cells.querySelectorAll('.netmap__cell'), function (cell) {
    var x = parseFloat(cell.getAttribute('x')), y = parseFloat(cell.getAttribute('y'));
    var opacity = cell.classList.contains('netmap__cell--s') ? 0.45 : cell.classList.contains('netmap__cell--x') ? 0.72 : 1;
    var right = side('right', opacity), bottom = side('bottom', opacity);
    var pad = make('rect', { x: x, y: y, width: SIZE, height: SIZE, class: 'netmap__pad' });
    under.appendChild(bottom);
    under.appendChild(right);
    under.appendChild(pad);
    spots[key(x, y)] = { x: x, y: y, right: right, bottom: bottom, tops: [pad, cell], up: false };
  });
  cells.insertBefore(under, cells.firstChild);
  // 창문(그림이 지나가는 자리)은 위의 창문 그림 묶음이 만든다. 칸과 같이 올라가게 한다
  Array.prototype.forEach.call(map.querySelectorAll('.netmap__peek-win'), function (win) {
    var spot = spots[win.getAttribute('data-at')];
    if (spot) spot.tops.push(win);
  });
  // 큰 그림과 한 줄 그림을 가리는 창(clipPath 의 네모)도 같이 올라간다
  Array.prototype.forEach.call(map.querySelectorAll('#netmap-peek-holes rect'), function (hole) {
    var spot = spots[hole.getAttribute('data-at')];
    if (spot) spot.tops.push(hole);
  });
  Object.keys(spots).forEach(function (name) {
    var s = spots[name];
    s.right.style.transform = rightAt(s.x, s.y, 0);
    s.bottom.style.transform = bottomAt(s.x, s.y, 0);
  });

  // 글자 칸 다섯 개: 옮기는 묶음(.netmap__mover) 안, 칸 밑에 옆면을 넣는다. 묶음은 자리 바꾸기가 만든 뒤에야 있다
  var movers = null;
  function findMovers() {
    var found = map.querySelectorAll('.netmap__mover');
    if (found.length !== 5) return;
    movers = Array.prototype.map.call(found, function (mover) {
      var box = mover.querySelector('.netmap__box');
      var x = parseFloat(box.getAttribute('x')), y = parseFloat(box.getAttribute('y'));
      var right = side('right', 1), bottom = side('bottom', 1);
      right.style.transform = rightAt(x, y, 0);
      bottom.style.transform = bottomAt(x, y, 0);
      mover.insertBefore(right, mover.firstChild);
      mover.insertBefore(bottom, mover.firstChild);
      return { x: x, y: y, right: right, bottom: bottom, tops: [mover.lastChild], up: false, mover: mover };
    });
  }
  function moving() {
    return movers.some(function (m) { return m.mover.getAnimations().length > 0; });
  }
  // 그 자리에 지금 앉아 있는 것: 빈 칸이거나, 그 자리의 글자 칸. 솟을 수 없으면 null
  // 글자 칸은 열다섯 자리 어디에나 앉는다: 자리 바꾸기가 묶음의 data-at 에 자리를 적는다. 글자 칸이 앉은 자리에서는
  // 그 밑의 빈 칸이 아니라 글자 칸이 솟는다. 전에는 자리가 다섯 곳뿐이었다 (data-seat 0~4 를 자리 이름으로 바꿔 찾았다)
  function moverAt(name) {
    if (!movers) return null;
    for (var i = 0; i < movers.length; i++) {
      if (movers[i].mover.getAttribute('data-at') === name) return movers[i];
    }
    return null;
  }
  function spotAt(name) {
    var tile = moverAt(name);
    if (tile) return tile.up || moving() ? null : tile;
    if (spots[name]) return spots[name].up ? null : spots[name];
    return null;
  }

  var upCount = 0;   // 솟아 있는 칸의 수
  // 한 칸이 솟았다가 꺼진다. h 는 높이, up·hold·down 은 솟는 시간·머무는 시간·꺼지는 시간, delay 는 기다렸다 솟는 시간
  // 솟는 것은 모두 파동으로 적어 두고 더한다 (spot.pulses): 평소의 물결, 하나씩 솟는 칸, 칸이 떨어져 앉을 때의 파동이
  // 같은 칸에서 만나면 높이가 더해진다. 실제 움직임은 아래의 sway() 가 만든다.
  // 전에는 칸마다 한 번에 하나만 솟았다 (솟아 있는 칸은 건너뛰었다).
  function rise(spot, h, up, hold, down, delay) {
    if (!window.performance) return;
    var now = window.performance.now();
    if (!spot.pulses) {
      spot.pulses = [];
      spot.up = true;
      upCount++;
      if (spot.mover) spot.mover.classList.add('is-up');
    }
    spot.pulses.push({ at: now + (delay || 0), h: h, up: up, hold: hold || 0, down: down });
    sway(spot, now);
  }

  function pick(n) { return Math.floor(Math.random() * n); }

  // 물결 한 번. kind 는 0 가로줄, 1 세로줄, 2 파도. find 는 자리 이름으로 솟을 것을 찾는 함수다. h 는 높이. 걸리는 시간(ms)을 돌려준다
  var DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]];
  var lastDir = -1;
  function play(find, kind, h) {
    var list = [], c, r, last = 0;   // list 의 하나는 [자리 이름, 기다리는 시간]
    if (kind === 0) {
      r = pick(3);
      for (c = 0; c < 5; c++) list.push([c + ',' + r, c * 140]);
    } else if (kind === 1) {
      c = pick(5);
      for (r = 0; r < 3; r++) list.push([c + ',' + r, r * 200]);
    } else {
      // 파도: 칸마다 그 방향으로 얼마나 나아간 자리인지(dx·가로 + dy·세로)에 따라 늦게 솟는다
      var d;
      do { d = pick(DIRS.length); } while (d === lastDir);
      lastDir = d;
      var dx = DIRS[d][0], dy = DIRS[d][1];
      var step = dx && dy ? 120 : dx ? 150 : 220;   // 대각선은 일곱 단계, 좌우는 다섯 단계, 위아래는 세 단계다
      var low = Math.min(0, dx * 4) + Math.min(0, dy * 2);
      for (r = 0; r < 3; r++) for (c = 0; c < 5; c++) list.push([c + ',' + r, (dx * c + dy * r - low) * step]);
    }
    // 줄은 끝에서부터 거꾸로 가기도 한다
    if (kind < 2 && Math.random() < 0.5) {
      var most = list[list.length - 1][1];
      list.forEach(function (it) { it[1] = most - it[1]; });
    }
    var up = 850, hold = 0, down = 1050;
    list.forEach(function (it) {
      var spot = find(it[0]);
      if (spot) rise(spot, h, up, hold, down, it[1]);
      last = Math.max(last, it[1]);
    });
    return last + up + hold + down;
  }

  function resting() { return document.hidden || map.matches(':hover, .is-show'); }

  // 하나씩
  function single() {
    window.setTimeout(single, 1600 + pick(1200));
    if (resting() || upCount > 2) return;
    if (!movers) findMovers();
    var one = spotAt(pick(5) + ',' + pick(3));
    if (one) rise(one, (9 + pick(4)) / 2, 800, 150 + pick(400), 1000, 0);   // 전에는 9~12. 절반으로 낮췄다
  }

  // 물결: 가로줄, 세로줄, 파도를 차례로 한다.
  // 쉬는 중이거나 다른 칸이 솟아 있으면 0.3초 뒤에 다시 본다
  var turn = 0;
  function wave() {
    if (resting() || upCount > 2) {
      window.setTimeout(wave, 300);
      return;
    }
    if (!movers) findMovers();
    // 높이 5.5: 전에는 11. 잔잔하게 깔리고, 칸이 떨어져 앉을 때의 파동(11~18)이 그 위로 도드라진다
    var total = play(spotAt, turn++ % 3, 5.5);
    window.setTimeout(wave, total + 200 + pick(400));
  }

  // 칸이 모두 나타나고 자리 바꾸기의 묶음이 생긴 뒤(2초)에 시작한다
  // 평소의 물결은 껐다 (2027-01-03): 판은 가만히 있고, 칸이 떨어져 앉을 때만 그 자리에서 파동이 퍼진다 (아래의 drop-land).
  // 마우스를 올렸을 때의 점 물결(dotWave)도 같은 값으로 껐다.
  // 다시 켜려면 EVERYDAY 를 true 로 한다. 코드는 지우지 않았다
  var EVERYDAY = false;
  if (EVERYDAY) {
    window.setTimeout(wave, 4400); // 전에는 3200. 칸이 다 내려앉은 뒤에 시작한다
    window.setTimeout(single, 5200);
  }

  // 칸 하나가 떨어져 앉으면 (위의 칸 떨어뜨리기 묶음이 판에 drop-land 를 낸다) 그 자리를 가운데로 둘레의 열네 칸이 들썩인다:
  // 가까운 칸부터 먼 칸으로 차례로 솟았다 꺼진다. 가까울수록 높이 솟는다 (높이 11 쯤에서 5 쯤까지). 빠르기와 시간은 파동마다 다르다 (아래).
  // 가운데 칸(떨어진 칸)은 솟지 않는다.
  // 파동은 겹친다: 칸마다 그때 지나가는 파동의 높이를 모두 더한다. 두 칸이 이어서 떨어지면 두 파동이 만나는 자리가,
  // 평소의 물결이 지나가는 중에 칸이 떨어지면 그 물결과 만나는 자리가 더 높이 솟는다
  // (평소의 물결 5 쯤, 떨어진 파동 하나 11 쯤, 둘이 겹치면 18 쯤, 셋이면 21 쯤). 끝없이 높아지지 않게 위쪽을 눌러 둔다 (tame, 24).
  // 아래 셋(ease, swell, tame)은 칸 떨어뜨리기 묶음에도 같은 것이 있다. 고치면 같이 고친다
  function ease(p) { return p <= 0 ? 0 : p >= 1 ? 1 : (1 - Math.cos(Math.PI * p)) / 2; }   // 천천히 시작해서 천천히 멈춘다
  // 파동 하나가 t 때 만드는 높이. p 는 { at: 솟기 시작하는 때, h: 높이, up: 솟는 시간, hold: 머무는 시간, down: 꺼지는 시간 }
  function swell(p, t) {
    var d = t - p.at, hold = p.hold || 0;
    if (d <= 0 || d >= p.up + hold + p.down) return 0;
    if (d < p.up) return p.h * ease(d / p.up);
    return d < p.up + hold ? p.h : p.h * (1 - ease((d - p.up - hold) / p.down));
  }
  function ends(p) { return p.at + p.up + (p.hold || 0) + p.down; }
  // 더한 높이를 top 아래로 부드럽게 누른다 (tanh)
  function tame(sum, top) { var e = Math.exp(2 * sum / top); return top * (e - 1) / (e + 1); }
  // 그 자리에 지금 앉아 있는 것 (솟아 있어도 돌려준다)
  function anyAt(name) {
    // 옮기는 묶음이 생기기 전(처음 떨어진 바로 뒤)에는 글자 칸이 덮은 자리를 건너뛴다: 글자 칸은 아직 솟지 못하고, 그 밑의 빈 칸만 솟으면 삐져나온다
    if (!movers && map.querySelector('[data-start="' + name + '"]')) return null;
    return moverAt(name) || spots[name] || null;
  }
  // 칸 하나를 그 칸의 파동들(spot.pulses)을 더한 높이로 움직인다. 파동이 더해질 때마다 지금부터의 움직임을 다시 적는다 (50ms 마다 자른다).
  // 옆면은 하나이거나(판의 칸) 둘이다(마우스를 올렸을 때의 점)
  function sway(spot, now) {
    var end = 0;
    spot.pulses = spot.pulses.filter(function (p) { return ends(p) > now; });
    spot.pulses.forEach(function (p) { end = Math.max(end, ends(p)); });
    var total = end - now, n = Math.max(2, Math.ceil(total / 50)), hs = [];
    for (var i = 0; i <= n; i++) {
      var sum = 0, t = now + total * i / n;
      spot.pulses.forEach(function (p) { sum += swell(p, t); });
      hs.push(i === n ? 0 : tame(sum, 24));
    }
    function keys(at) { return hs.map(function (h) { return { transform: at(h) }; }); }
    (spot.runs || []).forEach(function (run) { run.onfinish = run.oncancel = null; run.cancel(); });
    var timing = { duration: total }, runs = [];
    spot.tops.forEach(function (top) { runs.push(top.animate(keys(topAt), timing)); });
    [].concat(spot.right).forEach(function (part) { runs.push(part.animate(keys(function (v) { return rightAt(spot.x, spot.y, v); }), timing)); });
    [].concat(spot.bottom).forEach(function (part) { runs.push(part.animate(keys(function (v) { return bottomAt(spot.x, spot.y, v); }), timing)); });
    spot.runs = runs;
    runs[runs.length - 1].onfinish = runs[runs.length - 1].oncancel = function () {
      spot.pulses = spot.runs = null;
      spot.up = false;
      upCount--;
      if (spot.mover) spot.mover.classList.remove('is-up');
    };
  }
  var canHover = window.matchMedia('(hover: hover)');
  map.addEventListener('drop-land', function (e) {
    if (document.hidden || !e.detail) return;
    // 점 화면(마우스를 올렸거나 좁은 화면에서 저절로 넘어간 동안)에서는 점 열다섯 개가, 아니면 판의 칸이 들썩인다.
    // 판의 칸이 떨어지는 사이에 점 화면으로 바뀌었으면 하지 않는다 (그 칸은 보이지 않는다).
    // 전에는 점 화면인 동안에는 아무것도 하지 않았다 (resting() 이면 돌아갔다)
    var dotView = map.classList.contains('is-show') || (canHover.matches && map.matches(':hover'));
    if (dotView && (!e.detail.dot || !dots)) return;
    if (!dotView && !movers) findMovers();
    // 퍼지는 모양이 매번 같지 않게 한다: 파동마다 퍼지는 빠르기(거리 1 에 120~230ms)와 솟는 시간(560~840ms), 꺼지는 시간(820~1200ms)을
    // 무작위로 고르고, 칸마다 때(±60ms)와 높이(±15%)를 조금씩 흩는다. 전에는 언제나 거리 1 에 170ms, 솟기 700ms, 꺼짐 1000ms 였다
    var step = 120 + pick(111), up = 560 + pick(281), down = 820 + pick(381);
    for (var r = 0; r < 3; r++) {
      for (var c = 0; c < 5; c++) {
        if (c === e.detail.c && r === e.detail.r) continue;
        var far = Math.sqrt((c - e.detail.c) * (c - e.detail.c) + (r - e.detail.r) * (r - e.detail.r));
        var spot = dotView ? dots[c + ',' + r] : anyAt(c + ',' + r);
        // 자리를 바꾸는 중의 글자 칸은 건너뛴다. 이미 솟아 있는 칸에는 높이를 더한다
        if (!spot || (!dotView && !spot.pulses && spot.mover && moving())) continue;
        rise(spot, Math.max(5, 14 - far * 2) * (0.85 + Math.random() * 0.3), up, 0, down,
          Math.max(0, Math.round((far - 1) * step + Math.random() * 120 - 60)));
      }
    }
  });

  // 마우스를 올렸을 때: 앱 그림이 보이는 점 열다섯 개가 같은 물결로 솟았다 꺼진다.
  // 점(그림을 가리는 막 안의 흰 네모)과 M 의 빛은 위의 묶음이 .netmap__lift 로 싸 두었다. 옆면은 .netmap__mark-sides 둘에 넣는다.
  // 옆면에는 그 자리의 그림이 어둡게 보인다 (그림으로 된 덩어리가 솟는 것처럼)
  // 점의 자리와 크기는 판의 칸과 같다 (둘 다 회사 표시를 13배로 키운 것이다)
  var holeBox = map.querySelector('.netmap__mark-sides--hole'), shadeBox = map.querySelector('.netmap__mark-sides--shade');
  if (!holeBox || !shadeBox) return;   // 표시가 없으면 (위의 묶음이 그리지 않았으면) 하지 않는다
  var dots = {};
  for (var row = 0; row < 3; row++) {
    for (var col = 0; col < 5; col++) {
      // 옆면은 둘씩이다: 막 안의 것(그림이 보이는 자리)과 그 위를 덮는 그늘
      var dot = { x: col * STEP, y: row * STEP, right: [side('right'), side('right')], bottom: [side('bottom'), side('bottom')], tops: [], up: false };
      [holeBox, shadeBox].forEach(function (box, i) {
        dot.right[i].style.transform = rightAt(dot.x, dot.y, 0);
        dot.bottom[i].style.transform = bottomAt(dot.x, dot.y, 0);
        box.appendChild(dot.bottom[i]);
        box.appendChild(dot.right[i]);
      });
      dots[col + ',' + row] = dot;
    }
  }
  Array.prototype.forEach.call(map.querySelectorAll('.netmap__mark .netmap__lift'), function (lift) {
    var dot = dots[lift.getAttribute('data-at')];
    if (dot) dot.tops.push(lift);
  });
  function dotAt(name) { return dots[name] && !dots[name].up ? dots[name] : null; }
  var dotTimer = 0, dotTurn = 0;
  function dotWave() {
    // 파도로 시작한다: 2 파도, 0 가로줄, 1 세로줄
    var total = play(dotAt, (dotTurn++ + 2) % 3, 12);
    dotTimer = window.setTimeout(dotWave, total + 200 + pick(400));
  }
  // 점이 다 찍힌 뒤(0.7초)에 시작한다. 마우스를 떼면 멈추고 솟아 있던 점을 내린다
  map.addEventListener('mouseenter', function () {
    window.clearTimeout(dotTimer);
    dotTurn = 0;
    // 점의 평소 물결도 껐다 (2027-01-03, EVERYDAY): 점 화면에서도 칸이 떨어져 앉을 때만 파동이 퍼진다
    if (EVERYDAY) dotTimer = window.setTimeout(dotWave, 1000);
  });
  map.addEventListener('mouseleave', function () {
    window.clearTimeout(dotTimer);
    Object.keys(dots).forEach(function (name) {
      var dot = dots[name];
      dot.tops.concat(dot.right, dot.bottom).forEach(function (part) {
        part.getAnimations().forEach(function (run) { run.cancel(); });
      });
    });
  });
})();

// ── 주소의 # 자리가 접힌 질문이면 펼친다 (예: faq/#security) ───────────────────────────────
(function () {
  function openTarget() {
    var id = location.hash.slice(1);
    var el = id ? document.getElementById(id) : null;
    if (el && el.tagName === 'DETAILS') el.open = true;
  }
  openTarget();
  window.addEventListener('hashchange', openTarget);
})();

// ── 회사와 제품의 이름은 번역하지 않는다 ─────────────────────────
// 자동 번역과 브라우저의 번역이 이름을 다른 글자로 바꾸지 않게, 글 속의 이름을
// <span class="notranslate" translate="no"> 로 감싼다. 페이지에 이름을 새로 써도 따로 표시하지 않아도 된다.
// 번역이 시작되기 전에 해야 하므로 아래의 "다른 언어로 보기"보다 앞에 둔다.
// 방문자가 쓴 게시판 글은 나중에 그려지고, 건드리지 않는다
(function () {
  if (!document.createTreeWalker || !document.body.closest) return;
  var names = 'MSong34(?: Inc\\.)?|Levityfi|Chumsaidee|NativePPT|ThaiSweety';
  var has = new RegExp(names);
  var skip = 'script, style, textarea, select, svg, .notranslate, [translate="no"]';
  var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
  var found = [];
  var node;
  while ((node = walker.nextNode())) {
    if (has.test(node.nodeValue) && node.parentElement && !node.parentElement.closest(skip)) found.push(node);
  }
  found.forEach(function (one) {
    var parts = one.nodeValue.split(new RegExp('(' + names + ')'));
    var piece = document.createDocumentFragment();
    parts.forEach(function (part, i) {
      if (!part) return;
      if (i % 2 === 0) { piece.appendChild(document.createTextNode(part)); return; }
      var name = document.createElement('span');
      name.className = 'notranslate';
      name.setAttribute('translate', 'no');
      name.textContent = part;
      piece.appendChild(name);
    });
    one.parentNode.replaceChild(piece, one);
  });
})();

// ── 다른 언어로 보기 (자동 번역) ───────────────────────────────
// 한국어와 영어만 직접 썼다. 다른 언어는 Google 번역(웹사이트 번역 도구)이 이 페이지의 글을 그 자리에서 바꿔 보여 준다.
// 게시판에 방문자가 쓴 글도 함께 번역한다. 그래서 원래 언어를 정하지 않고 Google 이 알아보게 한다(auto):
// 영어 페이지에 한국어로 쓴 글이 있어도 그 글까지 번역된다.
// 켜지는 때는 둘이다.
//   1) 방문자가 머리글의 언어 칸에서, 또는 바닥글의 지구본을 누르고 그 오른쪽에 나오는 칸에서 언어를 고른 때.
//      고른 언어를 기억한다 (localStorage 의 translateTo).
//   2) 브라우저 언어가 한국어도 영어도 아닌 때. 묻지 않고 그 언어로 번역하고, 화면 아래의 띠로 알린다.
// 끄는 곳: 두 언어 칸에서 한국어나 영어를 고른다. 자동으로 번역한 때에는 화면 아래 띠의 "Show original"로도 끈다.
// 끈 것도 기억해서(translateTo 가 off) 다시 자동으로 번역하지 않는다.
// 게시판에 방문자가 쓴 글은 위의 어느 때에도 번역하지 않는다. 게시판의 "자동 번역" 단추를 누른 때에만 번역한다 (아래 "게시판의 글").
// Google 번역은 googtrans 쿠키(/원래 언어/바꿀 언어)를 보고, 스크립트를 읽자마자 번역한다. 그래서 켤 때 이 쿠키를 적는다.
// Google 이 만드는 고르기 칸은 쓰지 않는다 (모양을 맞출 수 없다). 보이지 않는 곳(#translate-box)에 둔다.
(function () {
  var button = document.querySelector('.footer-translate');
  var pick = document.querySelector('.footer-translate-pick');
  var top = document.querySelector('.lang-pick');   // 머리글의 언어 칸. 모든 언어가 들어 있고, 지금 보는 언어를 보여 준다
  var note = document.querySelector('.footer-translate-note');
  var box = document.getElementById('translate-box');
  if (!button || !pick || !note || !box) return;
  var pageLang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
  var failText = pageLang === 'ko' ?
    '번역을 불러오지 못했습니다. 브라우저의 번역 기능을 써 주세요.' :
    'The translation did not load. Use the translate feature of your browser.';
  var target = button.getAttribute('data-target');   // 브라우저 언어. 한국어나 영어면 빈 값
  var asked = false;   // Google 의 스크립트를 이미 불렀는지
  var bar = null;
  var quiet = false;   // 한국어·영어 페이지에서 게시판의 글만 번역하는 때. 불러오지 못해도 알리지 않는다

  // ── 보던 자리 ──
  // 언어를 바꾸거나 번역을 끄면 페이지를 다시 읽거나 다른 언어의 같은 페이지로 간다. 그 뒤에 보던 자리로 돌아오도록,
  // 떠나기 전의 모습을 적어 둔다: 스크롤 위치, 그리고 게시판이면 목록에 보이던 글의 수와 펼쳐 놓은 글의 번호.
  // 이 탭에만 남고(sessionStorage), 한 번 쓰면 지운다.
  //   to: 다른 페이지로 갈 때 그 페이지의 주소. 없으면 이 페이지를 다시 읽는 것이다
  var BACK = 'msong34.boardBack';
  var board = document.getElementById('board');
  function remember(to) {
    var path = location.pathname;
    if (to) {
      var link = document.createElement('a');
      link.href = to;
      path = link.pathname;
    }
    var rows = board ? board.querySelectorAll('.board-item-link') : [];
    var open = Array.prototype.filter.call(rows, function (one) {
      return one.getAttribute('aria-expanded') === 'true';
    }).map(function (one) { return one.getAttribute('href'); });
    try {
      sessionStorage.setItem(BACK, JSON.stringify({
        path: path + location.search,
        y: Math.round(window.pageYOffset),
        rows: rows.length,
        open: open
      }));
    } catch (e) { /* 저장을 막아 둔 브라우저: 맨 위에서 다시 시작한다 */ }
  }
  // 돌아온 뒤: 게시판이면 목록이 그려지기를 기다려 보이던 만큼 글을 더 부르고, 펼쳐 놓았던 글을 펼친다. 그리고 보던 자리로 내린다.
  // 글은 조금씩 늦게 그려지므로 잠깐씩 다시 본다. 6초가 지나거나 방문자가 화면을 움직이면 그만둔다
  (function () {
    var saved = null;
    try {
      saved = JSON.parse(sessionStorage.getItem(BACK) || 'null');
      sessionStorage.removeItem(BACK);
    } catch (e) { saved = null; }
    if (!saved || saved.path !== location.pathname + location.search) return;
    var end = Date.now() + 6000;
    var opened = false;
    var still = 0;
    var timer = setInterval(step, 150);
    function stop() {
      clearInterval(timer);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('mousedown', stop);
      window.removeEventListener('keydown', stop);
    }
    window.addEventListener('wheel', stop, { passive: true });
    window.addEventListener('touchstart', stop, { passive: true });
    window.addEventListener('mousedown', stop);
    window.addEventListener('keydown', stop);
    function step() {
      if (Date.now() > end) { stop(); return; }
      if (board && saved.rows) {
        var rows = board.querySelectorAll('.board-item-link');
        if (!rows.length) return;
        var more = board.querySelector('.board-more .btn');
        if (rows.length < saved.rows && more && !more.hidden) {
          if (!more.disabled) more.click();
          return;
        }
        if (!opened) {
          opened = true;
          Array.prototype.forEach.call(rows, function (one) {
            if ((saved.open || []).indexOf(one.getAttribute('href')) > -1 && one.getAttribute('aria-expanded') !== 'true') one.click();
          });
          return;
        }
      }
      var page = document.documentElement;
      var was = page.style.scrollBehavior;
      page.style.scrollBehavior = 'auto';   // 부드럽게 내려가지 않고 바로 그 자리로 간다
      window.scrollTo(0, saved.y);
      page.style.scrollBehavior = was;
      // 글과 그림이 다 그려져 페이지가 충분히 길어지면 그 자리에 닿는다. 몇 번 이어서 닿으면 끝낸다
      still = Math.abs(window.pageYOffset - saved.y) < 2 ? still + 1 : 0;
      if (still >= 4) stop();
    }
  })();

  function saved() {
    try { return window.localStorage.getItem('translateTo') || ''; } catch (err) { return ''; }
  }
  function save(to) {
    try { window.localStorage.setItem('translateTo', to); } catch (err) {}
  }
  // 지금 번역할 언어. 방문자가 고른 것이 먼저이고, 끈 적이 없으면 브라우저 언어다
  function current() {
    var to = saved();
    return to === 'off' ? '' : (to || target);
  }
  // to 가 비면 쿠키를 지운다. Google 이 상위 도메인(.msong34.com)에도 적으므로 두 곳을 함께 다룬다
  function setCookie(to) {
    var body = 'googtrans=' + (to ? '/auto/' + to : '') + '; path=/' +
      (to ? '' : '; expires=Thu, 01 Jan 1970 00:00:00 GMT');
    document.cookie = body;
    document.cookie = body + '; domain=.' + location.hostname;
  }
  // 목록에 없는 언어(브라우저 언어)면 그 언어의 이름으로 한 줄을 더한다
  function addOption(select, to) {
    if (select.querySelector('option[value="' + to + '"]')) return;
    // 바닥글의 칸에 있는 이름을 먼저 쓴다. 없으면 브라우저가 아는 그 언어의 이름을 쓴다
    var known = pick.querySelector('option[value="' + to + '"]');
    var name = known ? known.textContent : to;
    if (!known) {
      try { name = new Intl.DisplayNames([to], { type: 'language' }).of(to) || to; } catch (err) {}
    }
    var option = document.createElement('option');
    option.value = to;
    option.lang = to;
    option.textContent = name;
    select.appendChild(option);
  }
  // 바닥글의 칸을 보였다 감췄다 한다. 지구본 단추에도 펼쳤는지를 적는다 (화면 낭독기)
  function showPick(on) {
    pick.hidden = !on;
    button.setAttribute('aria-expanded', on ? 'true' : 'false');
  }
  // 두 고르기 칸을 지금 상태에 맞춘다. to 가 비면 번역하지 않는 상태다
  function showState(to) {
    // 바닥글의 칸도 머리글의 칸과 같은 언어를 보여 준다
    if (to) addOption(pick, to);
    if (top) {
      if (to) addOption(top, to);
      top.value = to || pageLang;
    }
    pick.value = to || pageLang;
    if (to) showPick(true);   // 번역하는 동안에는 칸을 보여 둔다: 무슨 언어인지 보이고, 여기서 끈다
  }
  function fail() {
    if (quiet) return;
    note.hidden = false;
    note.textContent = failText;
  }

  // Google 의 스크립트를 부른다. 쿠키에 적힌 언어로 곧바로 번역한다
  function load() {
    if (asked) return;
    asked = true;
    window.googleTranslateElementInit = function () {
      try {
        new window.google.translate.TranslateElement({ pageLanguage: 'auto', autoDisplay: false }, 'translate-box');
      } catch (err) { fail(); }
    };
    var script = document.createElement('script');
    script.src = 'https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
    script.onerror = fail;
    document.head.appendChild(script);
  }

  // 번역은 영어 페이지를 바탕으로 한다: 회사 이름이 한국어 이름(엠송삼사)이 아니라 영어 이름(MSong34)으로 나온다.
  // 한국어 페이지에 있으면 같은 내용의 영어 페이지로 간다 (글 번호와 보던 위치는 그대로). 갔으면 true.
  // 영어 페이지의 lang.js 는 번역하는 동안에는 한국어 페이지로 되돌려 보내지 않는다
  function toEnglish() {
    var other = document.querySelector('.lang-switch');
    if (pageLang !== 'ko' || !other) return false;
    remember(other.href);
    location.replace(other.href + location.search + location.hash);
    return true;
  }

  // 번역을 끄고 원문으로 돌아간다
  function turnOff() {
    save('off');
    setCookie('');
    remember();
    location.reload();
  }

  // 지구본: 고르기 칸을 단추 오른쪽에 보였다 감췄다 한다. 보일 때는 목록까지 바로 펼친다 (되는 브라우저에서만)
  button.addEventListener('click', function () {
    showPick(pick.hidden);
    if (pick.hidden) return;
    pick.focus();
    try { if (pick.showPicker) pick.showPicker(); } catch (err) {}
  });

  // 언어를 골랐을 때. 머리글의 칸과 바닥글의 칸이 함께 쓴다
  function choose(to) {
    if (!to) return;
    var other = document.querySelector('.lang-switch');
    if (to === pageLang) {
      // 이 페이지의 언어를 골랐다: 번역하고 있었으면 끈다
      if (current()) turnOff();
      else { showState(''); showPick(false); }
      return;
    }
    if (other && to === other.getAttribute('hreflang')) {
      // 한국어나 영어를 골랐으면 번역하지 않고 직접 쓴 그 언어의 페이지로 간다
      save('off');
      setCookie('');
      try { window.localStorage.setItem('lang', to); } catch (err) {}
      // 글 번호(?id=3)와 보던 위치(#about)는 그대로 가져간다. 스크롤 위치와 펼친 글도 가져간다 (remember)
      remember(other.href);
      location.href = other.href + location.search + location.hash;
      return;
    }
    save(to);
    setCookie(to);
    // 번역은 영어 페이지를 바탕으로 한다. 한국어 페이지에서 골랐으면 같은 내용의 영어 페이지로 가서 번역한다
    if (toEnglish()) return;
    // 이미 다른 언어로 번역한 화면이면 페이지를 다시 읽어서 새 언어로 번역한다
    if (asked) { remember(); location.reload(); return; }
    showState(to);
    if (bar) bar.remove();
    load();
  }
  pick.addEventListener('change', function () { choose(pick.value); });
  if (top) top.addEventListener('change', function () { choose(top.value); });
  // 바닥글의 한국어·영어 링크를 누르면 번역을 끈다. 끄지 않으면 번역이 먼저 적용되어 언어가 바뀌지 않는다
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a.lang-switch') : null;
    if (!link) return;
    save('off');
    setCookie('');
  });

  // ── 게시판의 글 ──
  // 방문자가 쓴 글(제목, 글, 댓글, 답변)은 언어를 바꿔도 번역하지 않는다: board.js 가 그 글에 notranslate 를 붙여 둔다.
  // 게시판 제목 아래의 "자동 번역" 단추를 누른 때에만, 지금 보는 언어(머리글의 언어 칸에 보이는 언어)로 번역한다.
  //   한국어·영어 페이지: 그때 Google 의 스크립트를 부른다. 머리글과 바닥글, 게시판의 제목은 번역에서 뺀다 (이미 그 언어다).
  //   다른 언어로 번역하는 화면: 이미 부른 Google 번역이 글까지 번역한다.
  // 다시 누르면 페이지를 다시 읽어서 원문으로 돌아간다. 켠 것은 기억하지 않는다. 다시 읽은 뒤에는 보던 자리로 돌아온다 (위의 "보던 자리").
  (function () {
    var head = document.querySelector('.board-head');
    if (!board || !head || !window.MutationObserver) return;
    // 셋째 말은 글을 미리 읽는 동안 잠깐 보인다
    var labels = pageLang === 'ko' ? ['자동 번역', '원문 보기', '번역 중…'] : ['Translate posts', 'Show original', 'Translating…'];
    var on = false;
    var go = document.createElement('button');
    go.type = 'button';
    go.className = 'btn btn-line board-translate';
    go.setAttribute('aria-pressed', 'false');
    go.textContent = labels[0];
    board.parentNode.insertBefore(go, board);

    // 단추는 처음부터 화면 오른쪽의 가운데 높이에 떠 있다 (style.css 의 .board-translate.is-floating). 목록을 내려도 그 자리에 있다.
    // 전에는 제목 줄의 오른쪽 끝에 있다가 목록을 내린 때에만 떴다.
    // 가로로는 목록 오른쪽 바깥의 빈 곳에 둔다: 글 줄을 가리지 않는다. 빈 곳이 좁으면 (휴대폰) 목록의 오른쪽 끝에 둔다.
    // 단추는 제목 줄 밖(게시판 바로 앞)에 넣는다: 제목 줄은 나타날 때 움직여서(transform), 그 안의 fixed 는 화면이 아니라 제목 줄을 따라간다
    var place = function () {
      var box = head.getBoundingClientRect();
      var page = document.documentElement;
      var room = page.clientWidth - box.right;   // 목록 오른쪽의 빈 너비
      var wide = room >= go.offsetWidth + 32;
      go.style.top = Math.round((page.clientHeight - go.offsetHeight) / 2) + 'px';
      go.style.right = Math.round(wide ? room - go.offsetWidth - 16 : Math.max(room, 12)) + 'px';
    };
    go.classList.add('is-floating');
    place();
    window.addEventListener('resize', place);
    window.addEventListener('load', place);

    // 글 하나를 번역에 넣는다. 뺐다가 제자리에 다시 넣어야 Google 번역이 새 글로 알아본다
    function open(one) {
      var parent = one.parentNode;
      var next = one.nextSibling;
      one.classList.remove('notranslate');
      parent.removeChild(one);
      parent.insertBefore(one, next);
    }
    // 글은 나중에도 그려진다 (다음 쪽, 펼친 글, 새 댓글). 게시판이 바뀔 때마다 다시 본다
    function sweep() {
      if (!on) return;
      Array.prototype.forEach.call(board.querySelectorAll('.board-words.notranslate'), open);
    }
    // ── 덮개 ──
    // 아래의 again() 은 Google 번역에게 언어를 바꿨다가 되돌리게 한다. 그 사이에 이미 번역한 글이 원문으로 돌아갔다가 다시
    // 번역된다: 글이 깜빡이고, 줄 수가 달라져서 페이지의 길이가 오르내린다 (스크롤바가 왔다 갔다 한다).
    // 그래서 그동안 게시판의 지금 모습을 그대로 베낀 덮개를 게시판 위에 덮고, 게시판의 높이를 묶어 둔다.
    // 번역이 다시 끝나면 덮개를 걷는다: 화면은 한 번만 바뀐다 (새로 그린 글이 번역된 모습으로).
    var cover = null, coverWatch = null, coverEnd = null, coverQuiet = null;
    // 게시판 뒤의 바탕색: 덮개가 비치지 않게 칠한다
    function paper() {
      for (var one = board; one && one.nodeType === 1; one = one.parentNode) {
        var color = window.getComputedStyle(one).backgroundColor;
        if (color && color !== 'transparent' && !/,\s*0\)$/.test(color)) return color;
      }
      return '#fff';
    }
    function release() {
      clearTimeout(coverQuiet);
      clearTimeout(coverEnd);
      if (coverWatch) coverWatch.disconnect();
      if (cover && cover.parentNode) cover.parentNode.removeChild(cover);
      cover = coverWatch = null;
      board.style.height = '';
      board.style.overflow = '';
      board.style.overflowAnchor = '';
    }
    function hold() {
      clearTimeout(coverQuiet);
      clearTimeout(coverEnd);
      coverEnd = setTimeout(release, 3000);   // 번역이 오지 않아도 3초 뒤에는 걷는다
      if (cover) return;                      // 이미 덮었다: 더 기다리기만 한다
      // 소수점까지 잰다: 반올림한 높이로 묶으면 페이지가 1px 길어졌다 줄어든다
      var box = board.getBoundingClientRect();
      var high = box.height;
      if (!high) return;
      cover = board.cloneNode(true);
      cover.removeAttribute('id');
      cover.removeAttribute('data-board');
      cover.className = (board.className ? board.className + ' ' : '') + 'board-cover notranslate';
      cover.setAttribute('translate', 'no');
      cover.setAttribute('aria-hidden', 'true');
      cover.setAttribute('inert', '');
      Array.prototype.forEach.call(cover.querySelectorAll('[id]'), function (one) { one.removeAttribute('id'); });
      // 쓰던 글도 그대로 보이게 한다 (베낀 칸에는 쓰던 값이 따라오지 않는다)
      var from = board.querySelectorAll('input, textarea, select');
      var to = cover.querySelectorAll('input, textarea, select');
      for (var i = 0; i < from.length && i < to.length; i++) {
        try { to[i].value = from[i].value; to[i].checked = from[i].checked; } catch (err) {}
      }
      cover.style.cssText = 'position:absolute;left:0;top:0;margin:0;max-width:none;box-sizing:border-box;overflow:hidden;' +
        'pointer-events:none;z-index:1;width:' + box.width + 'px;height:' + high + 'px;background:' + paper();
      board.style.height = high + 'px';
      board.style.overflow = 'hidden';
      board.style.overflowAnchor = 'none';   // 덮개 밑에서 글이 움직여도 화면이 따라 움직이지 않는다
      board.parentNode.insertBefore(cover, board.nextSibling);
      // 게시판과 똑같은 자리에 놓는다
      var a = board.getBoundingClientRect();
      var b = cover.getBoundingClientRect();
      cover.style.left = (a.left - b.left) + 'px';
      cover.style.top = (a.top - b.top) + 'px';
      // Google 이 번역한 글(font 요소)을 다시 넣고 잠잠해지면 번역이 끝난 것이다
      coverWatch = new MutationObserver(function (records) {
        var done = records.some(function (one) {
          return Array.prototype.some.call(one.addedNodes, function (node) {
            return node.nodeType === 1 && node.tagName === 'FONT';
          });
        });
        if (!done) return;
        clearTimeout(coverQuiet);
        coverQuiet = setTimeout(release, 300);
      });
      coverWatch.observe(board, { childList: true, subtree: true });
    }

    // Google 번역은 처음 번역하고 얼마 지나면 새로 그린 글을 보지 않는다 (나중에 펼친 글, 다음 쪽).
    // 그래서 게시판에 새 줄이 그려지면 다시 번역하게 한다: Google 의 고르기 칸에서 다른 언어를 골랐다가 곧바로 되돌린다.
    // 그동안 이미 번역한 글이 깜빡이므로 덮개로 가린다 (위의 hold). Google 이 번역하며 넣는 font 요소는 새 줄로 치지 않는다 (치면 끝없이 되풀이한다)
    var timer = null;
    function again() {
      var to = current() || (on ? pageLang : '');
      var combo = document.querySelector('select.goog-te-combo');
      if (!to || !combo || !combo.querySelector('option[value="' + to + '"]')) return;
      hold();
      combo.value = to === 'en' ? 'ko' : 'en';
      combo.dispatchEvent(new Event('change'));
      combo.value = to;
      combo.dispatchEvent(new Event('change'));
    }
    var watch = new MutationObserver(function (records) {
      var drawn = records.some(function (one) {
        return Array.prototype.some.call(one.addedNodes, function (node) {
          return node.nodeType === 1 && node.tagName !== 'FONT';
        });
      });
      sweep();
      watch.takeRecords();   // sweep 이 글을 뺐다 넣은 것은 새로 그린 것이 아니다: 세지 않는다
      if (!asked || !drawn || waiting) return;   // 게시판이 글을 읽는 동안에는 기다린다: 끝나면 ready 가 한 번에 번역한다
      clearTimeout(timer);
      timer = setTimeout(again, 400);
    });
    watch.observe(board, { childList: true, subtree: true });

    // ── 닫힌 글도 미리 번역한다 ──
    // 단추를 누르면 게시판(board.js)에 board:translate 를 알린다. 게시판은 목록의 글을 모두 미리 읽어 와서 숨긴 채로 그려 두고,
    // 읽기 시작할 때와 다 읽은 때에 board:ahead 로 알려 준다 (detail.busy). 다 읽은 뒤에 한 번에 번역한다:
    // 줄을 누르면 번역된 글이 바로 보인다 (전에는 펼친 뒤에 원문이 보였다가 번역문으로 바뀌었다).
    // 5초가 지나도 소식이 없으면 그때까지 그려진 것만 번역한다
    var waiting = false;
    var waitEnd = null;
    function ready() {
      waiting = false;
      clearTimeout(waitEnd);
      go.removeAttribute('aria-busy');
      if (on) go.textContent = labels[1];
      sweep();
      watch.takeRecords();
      // 처음 부르는 Google 번역은 지금 있는 글을 (숨긴 글까지) 모두 번역한다.
      // 이미 부른 뒤에는 Google 이 새 글을 보지 않으므로 다시 번역하게 한다 (again)
      if (!asked) { load(); return; }
      clearTimeout(timer);
      timer = setTimeout(again, 50);
    }
    function wait() {
      waiting = true;
      clearTimeout(waitEnd);
      waitEnd = setTimeout(ready, 5000);
    }
    board.addEventListener('board:ahead', function (e) {
      if (!on) return;
      if (e.detail && e.detail.busy) wait();
      else ready();
    });

    go.addEventListener('click', function () {
      if (on) { remember(); location.reload(); return; }
      on = true;
      go.setAttribute('aria-pressed', 'true');
      go.setAttribute('aria-busy', 'true');
      go.textContent = labels[2];
      if (!current()) {
        // 한국어·영어 페이지: 직접 쓴 글은 Google 에 보내지 않는다. 불러오지 못해도 알리지 않는다 (원문은 그대로 보인다)
        quiet = true;
        Array.prototype.forEach.call(document.querySelectorAll('.site-header, .site-footer, .board-head'), function (one) {
          one.classList.add('notranslate');
        });
        setCookie(pageLang);
      }
      // 게시판에 알린다: 닫힌 글도 미리 그려 달라. 다 그리면 (그릴 것이 없으면 곧바로) ready 가 번역한다.
      // (전에는 여기서 곧바로 번역했고, 넣은 글을 새로 그린 글로 잘못 세어서 한 번 더 번역했다: 글이 한 번 깜빡였다.)
      wait();
      try { board.dispatchEvent(new CustomEvent('board:translate')); } catch (err) { ready(); }
    });
  })();

  var now = current();
  showState(now);
  if (!now) {
    // 번역하지 않는데 쿠키만 남았으면 지운다
    if (document.cookie.indexOf('googtrans=') > -1) setCookie('');
    return;
  }
  setCookie(now);
  if (toEnglish()) return;
  // 앱의 이름은 번역하지 않는다 (Levityfi 가 다른 글자로 바뀌면 찾을 수 없다)
  Array.prototype.forEach.call(document.querySelectorAll('.biz-card-name, #app-title'), function (one) {
    one.classList.add('notranslate');
  });

  // ── 알림 띠 ──
  // 방문자가 고르지 않았는데 브라우저 언어로 번역한 때에만 화면 아래에 띄운다. 이 글도 함께 번역된다.
  // 닫으면 다시 띄우지 않는다 (localStorage 의 translateBar)
  var barOff = false;
  try { barOff = window.localStorage.getItem('translateBar') === 'off'; } catch (err) {}
  if (!saved() && !barOff) {
    bar = document.createElement('div');
    bar.className = 'translate-bar';
    bar.lang = 'en';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', 'Translation');
    var text = document.createElement('p');
    text.textContent = 'This page was translated automatically by Google Translate.';
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'translate-bar-go';
    back.textContent = 'Show original';
    var close = document.createElement('button');
    close.type = 'button';
    close.className = 'translate-bar-close notranslate';
    close.setAttribute('aria-label', 'Close');
    close.textContent = '\u00d7';
    bar.append(text, back, close);
    document.body.appendChild(bar);
    close.addEventListener('click', function () {
      bar.remove();
      try { window.localStorage.setItem('translateBar', 'off'); } catch (err) {}
    });
    back.addEventListener('click', turnOff);
  }

  load();
})();

// ── 방문 통계 (Google Analytics) ──
// 쿠키 띠를 화면 아래에 띄우고, 방문자의 선택을 localStorage 의 analytics 에 적는다 ('on' 동의, 'off' 거부).
// - 유럽(시간대로 짐작한다)에서는 "동의"를 누르기 전에는 Google 태그를 부르지 않는다.
// - 그 밖의 곳에서는 바로 세고, "거부"를 누르면 끄고 쿠키를 지운다.
// - 브라우저가 추적 거부 신호(Global Privacy Control, Do Not Track)를 보내면 켜지 않는다.
// - 실제 사이트(msong34.com)에서만 센다. 로컬 미리보기에서는 띠만 뜬다.
(function () {
  var TAG = 'GTM-WLD434WG';       // Google 태그. Google Analytics 가 준 설치 코드에 있는 값이다
  var MEASURE = 'G-X638FYJCZW';   // 측정 ID (스트림 msong34.com)
  // 유럽경제지역 + 영국 + 스위스. Google 이 접속한 나라를 보고 이 나라들에서는 동의 전에 쿠키를 쓰지 않는다
  var EUROPE = ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV',
    'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE', 'IS', 'LI', 'NO', 'GB', 'CH'];
  var live = /(^|\.)msong34\.com$/.test(window.location.hostname);
  var ko = document.documentElement.lang === 'ko';
  var started = false;
  var bar = null;

  function choice() {
    try { return window.localStorage.getItem('analytics') || ''; } catch (err) { return ''; }
  }
  function save(value) {
    try {
      if (value) window.localStorage.setItem('analytics', value);
      else window.localStorage.removeItem('analytics');
    } catch (err) {}
  }
  function gtag() { window.dataLayer.push(arguments); }

  // 시간대가 유럽이면 동의를 먼저 받는다
  function inEurope() {
    try {
      return /^(Europe|Atlantic|Arctic)\//.test(Intl.DateTimeFormat().resolvedOptions().timeZone || '');
    } catch (err) { return false; }
  }
  // 브라우저의 추적 거부 신호
  function refused() {
    return navigator.globalPrivacyControl === true || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  }

  function start() {
    if (started || !live) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    // 광고에는 쓰지 않는다
    gtag('consent', 'default', {
      ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied', analytics_storage: 'granted'
    });
    if (choice() !== 'on') gtag('consent', 'default', { analytics_storage: 'denied', region: EUROPE });
    // 게시판의 글 제목이 Google 로 가지 않게, 페이지의 원래 제목만 보낸다
    gtag('set', 'page_title', document.title);
    gtag('js', new Date());
    var script = document.createElement('script');
    script.async = true;
    script.src = 'https://www.googletagmanager.com/gtm.js?id=' + TAG;
    document.head.appendChild(script);
  }

  function stop() {
    window['ga-disable-' + MEASURE] = true;
    if (started) gtag('consent', 'update', { analytics_storage: 'denied' });
    // 통계 쿠키(_ga 로 시작한다)를 지운다
    document.cookie.split(';').forEach(function (one) {
      var name = one.split('=')[0].trim();
      if (name.indexOf('_ga') !== 0) return;
      var end = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      document.cookie = end;
      document.cookie = end + '; domain=' + window.location.hostname;
      document.cookie = end + '; domain=.' + window.location.hostname.replace(/^www\./, '');
    });
  }

  function closeBar() {
    if (bar) bar.remove();
    bar = null;
  }

  function showBar(ask) {
    if (bar) return;
    bar = document.createElement('div');
    bar.className = 'consent-bar';
    bar.setAttribute('role', 'region');
    bar.setAttribute('aria-label', ko ? '쿠키' : 'Cookies');
    var text = document.createElement('p');
    if (ko) text.textContent = ask ? '방문 통계를 내려고 쿠키를 써도 될까요? ' : '방문 통계를 내려고 쿠키를 씁니다. ';
    else text.textContent = ask ? 'Can we use cookies to count visits? ' : 'We use cookies to count visits. ';
    var more = document.createElement('a');
    more.href = (ko ? '/ko/privacy/' : '/privacy/') + '#cookies';
    more.textContent = ko ? '자세히' : 'Details';
    text.appendChild(more);
    var yes = document.createElement('button');
    yes.type = 'button';
    yes.className = 'consent-bar-yes';
    yes.textContent = ko ? '동의' : 'Accept';
    var no = document.createElement('button');
    no.type = 'button';
    no.className = 'consent-bar-no';
    no.textContent = ko ? '거부' : 'Decline';
    bar.append(text, yes, no);
    document.body.appendChild(bar);
    yes.addEventListener('click', function () {
      save('on');
      window['ga-disable-' + MEASURE] = false;
      if (started) gtag('consent', 'update', { analytics_storage: 'granted' });
      else start();
      closeBar();
    });
    no.addEventListener('click', function () {
      save('off');
      stop();
      closeBar();
    });
  }

  // 개인정보 처리방침의 "쿠키 선택 다시 하기": 선택을 지우고 띠를 다시 띄운다
  document.addEventListener('click', function (event) {
    var again = event.target.closest ? event.target.closest('[data-consent-reset]') : null;
    if (!again) return;
    save('');
    showBar(!started);
  });

  var now = choice();
  if (now === 'off' || (now !== 'on' && refused())) { stop(); return; }
  if (now === 'on') { start(); return; }
  if (inEurope()) { showBar(true); return; }
  start();
  showBar(false);
})();

// 바닥글 아이콘 줄의 왼쪽 끝을 위 링크 묶음의 둘째 묶음(APP)에 맞춘다.
// 묶음의 폭은 글 길이(언어)에 따라 달라서 그때마다 다시 잰다. 넓은 화면에서만 쓴다 (style.css 의 .footer-bar).
(function () {
  var bar = document.querySelector('.footer-bar');
  var cols = document.querySelectorAll('.footer-links .footer-col');
  if (!bar || cols.length < 2 || !window.ResizeObserver) return;
  function place() {
    var first = cols[0].getBoundingClientRect();
    var second = cols[1].getBoundingClientRect();
    // 칸 사이 간격(16px)을 뺀 값이 첫 칸의 폭이다
    var width = Math.round(second.left - bar.getBoundingClientRect().left) - 16;
    // 둘째 묶음이 다음 줄로 내려갔거나 너무 왼쪽이면 맞추지 않는다
    if (Math.abs(second.top - first.top) < 2 && width >= 60) bar.style.setProperty('--icons-col', width + 'px');
    else bar.style.removeProperty('--icons-col');
  }
  var watch = new ResizeObserver(place);
  watch.observe(cols[0]);
  watch.observe(cols[0].parentNode);
  place();
})();
