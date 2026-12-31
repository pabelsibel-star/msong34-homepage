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

// 화면에 들어오면 밀려 들어오는 효과. 한 번만 한다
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
})();

// 바닥글 연도
document.getElementById('year').textContent = new Date().getFullYear();
