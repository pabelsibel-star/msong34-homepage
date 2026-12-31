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

// 바닥글 연도
document.getElementById('year').textContent = new Date().getFullYear();
