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

// 첫 화면 연결 그림: 마우스 위치에 맞춰 살짝 기울인다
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
    map.style.setProperty('--tilt-y', (x * 22).toFixed(2) + 'deg');
    map.style.setProperty('--tilt-x', (-y * 18).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', function () {
    map.style.removeProperty('--tilt-x');
    map.style.removeProperty('--tilt-y');
  });
})();

// 사업분야 카드: 왼쪽으로 천천히 흐르며 끝없이 되풀이된다 (style.css 의 .biz-marquee)
// 카드 묶음을 화면이 찰 만큼 복사해 뒤에 잇는다. 묶음 하나의 폭만큼 움직이면 처음 자리로 돌아가므로 이음매가 보이지 않는다.
// 흐를지 말지는 style.css 가 정한다. 흐르지 않는 화면에서는 복사본이 숨겨져 있다.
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

  var SPEED = 30; // 1초에 움직이는 거리(px)
  function measure() {
    box.style.setProperty('--page-w', document.documentElement.clientWidth + 'px');
    var setWidth = list.children[originals.length].offsetLeft - originals[0].offsetLeft;
    if (setWidth <= 0) return; // 복사본이 숨겨진 화면: 흐르지 않는다
    while (list.children.length / originals.length < Math.ceil(window.innerWidth / setWidth) + 1) addCopies();
    list.style.setProperty('--set-w', setWidth + 'px');
    list.style.setProperty('--slide-time', Math.round(setWidth / SPEED) + 's');
  }
  measure();
  window.addEventListener('resize', measure);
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
