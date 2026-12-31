// 머리글(메뉴)과 바닥글 — 모든 페이지가 이 파일 하나를 쓴다.
// 메뉴 이름, 회사 정보를 고칠 때는 이 파일만 고치면 모든 페이지에 적용된다.
//
// 페이지에서 쓰는 법: 머리글·바닥글이 들어갈 자리에 아래 줄을 그대로 넣는다.
//   <script src="…/assets/layout.js" data-part="header" data-page="home"></script>
//   <script src="…/assets/layout.js" data-part="footer"></script>
//   data-page 는 지금 페이지 이름: home | business | community | inquiry
//   (메뉴에서 현재 위치를 표시하고 링크 경로를 정하는 데 쓴다)
// 언어는 <html lang> 을 따른다 (ko 또는 en).
//
// 이 파일은 페이지를 읽는 도중에 바로 실행되어 그 자리에 HTML 을 넣는다.
// 그래서 화면이 깜빡이지 않는다. script 에 defer, async 를 붙이면 안 된다.
(function () {
  var slot = document.currentScript;
  if (!slot) return;

  var part = slot.getAttribute('data-part');
  var page = slot.getAttribute('data-page') || 'home';
  var lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
  var isHome = page === 'home';
  // 이 언어의 첫 화면까지 가는 경로. 첫 화면은 그 자리, 나머지 페이지는 한 단계 위
  var home = isHome ? '' : '../';

  // ── 머리글에 쓰는 글자 ───────────────────────────────
  // otherHome: 이 언어의 첫 화면에서 다른 언어의 첫 화면으로 가는 경로
  var headerText = {
    ko: {
      brandLabel: '(주)엠송삼사 홈',
      brandName: '엠송삼사<span class="brand-en">MSong34 Inc.</span>',
      menuOpen: '메뉴 열기',
      menuLabel: '주 메뉴',
      about: '회사소개',
      history: '연혁',
      business: '사업분야',
      community: '커뮤니티',
      inquiry: '문의 게시판',
      otherName: 'English',
      otherLang: 'en',
      otherHome: '../'
    },
    en: {
      brandLabel: 'MSong34 Inc. home',
      brandName: 'MSong34 Inc.',
      menuOpen: 'Open menu',
      menuLabel: 'Main menu',
      about: 'About',
      history: 'History',
      business: 'Business',
      community: 'Community',
      inquiry: 'Inquiries',
      otherName: '한국어',
      otherLang: 'ko',
      otherHome: 'ko/'
    }
  };

  // ── 바닥글 ───────────────────────────────
  // 연도(#year)는 main.js 가 올해로 바꾼다.
  var footerHtml = {
    ko: `
  <footer class="site-footer">
    <div class="wrap">
      <p class="footer-name">(주)엠송삼사 <span>MSong34 Inc.</span></p>
      <dl class="footer-facts">
        <div><dt>대표자</dt><dd>신민규</dd></div>
        <div><dt>기술이사</dt><dd>홍우연</dd></div>
        <div><dt>설립일</dt><dd>2026년 11월 1일</dd></div>
        <div><dt>사업자등록번호</dt><dd>182-81-04312</dd></div>
        <div class="wide"><dt>업종</dt><dd>정보통신업 / 응용 소프트웨어 개발 및 공급업</dd></div>
        <div class="wide"><dt>주소</dt><dd>서울특별시 도봉구 도봉로169가길 69-5</dd></div>
        <div><dt>이메일</dt><dd><a href="mailto:admin@msong34.com">admin@msong34.com</a></dd></div>
      </dl>
      <p class="footer-copy">© <span id="year">2026</span> MSong34 Inc. All rights reserved.</p>
    </div>
  </footer>`,
    en: `
  <footer class="site-footer">
    <div class="wrap">
      <p class="footer-name">MSong34 Inc.</p>
      <dl class="footer-facts">
        <div><dt>CEO</dt><dd>Mingyu Shin</dd></div>
        <div><dt>Technical Director</dt><dd>Wooyeon Hong</dd></div>
        <div><dt>Founded</dt><dd>November 1, 2026</dd></div>
        <div><dt>Business registration no.</dt><dd>182-81-04312</dd></div>
        <div class="wide"><dt>Business type</dt><dd>Information and communications / Application software development and supply</dd></div>
        <div class="wide"><dt>Address</dt><dd>69-5 Dobong-ro 169ga-gil, Dobong-gu, Seoul, Republic of Korea</dd></div>
        <div><dt>Email</dt><dd><a href="mailto:admin@msong34.com">admin@msong34.com</a></dd></div>
      </dl>
      <p class="footer-copy">© <span id="year">2026</span> MSong34 Inc. All rights reserved.</p>
    </div>
  </footer>`
  };

  // ── 머리글 ───────────────────────────────
  function headerHtml() {
    var t = headerText[lang];

    // 다른 페이지로 가는 메뉴 한 줄. 지금 보고 있는 페이지에는 현재 위치 표시를 붙인다
    function item(name) {
      var current = page === name ? ' aria-current="page"' : '';
      return '<li><a href="' + home + name + '/"' + current + '>' + t[name] + '</a></li>';
    }

    // 언어 바꾸기: 다른 언어의 같은 페이지로 간다
    var otherUrl = home + t.otherHome + (isHome ? '' : page + '/');

    return `
  <header class="site-header">
    <div class="wrap header-row">
      <a class="brand" href="${isHome ? '#top' : home}" aria-label="${t.brandLabel}">
        <svg class="brand-mark" viewBox="0 0 30 40" aria-hidden="true" focusable="false">
          <g fill="currentColor">
            <rect x="0" y="0" width="8" height="8"/><rect x="11" y="0" width="8" height="8"/><rect x="22" y="0" width="8" height="8"/>
            <rect x="0" y="10.67" width="8" height="8"/><rect x="11" y="10.67" width="8" height="8"/><rect x="22" y="10.67" width="8" height="8"/>
            <rect x="0" y="21.33" width="8" height="8"/><rect x="11" y="21.33" width="8" height="8"/><rect x="22" y="21.33" width="8" height="8"/>
            <rect x="0" y="32" width="8" height="8"/><rect x="11" y="32" width="8" height="8"/><rect x="22" y="32" width="8" height="8"/>
          </g>
        </svg>
        <span class="brand-name">${t.brandName}</span>
      </a>

      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="nav-toggle-bars" aria-hidden="true"></span>
        <span class="nav-toggle-label">${t.menuOpen}</span>
      </button>

      <nav id="site-nav" class="site-nav" aria-label="${t.menuLabel}">
        <ul>
          <li><a href="${home}#about">${t.about}</a></li>
          <li><a href="${home}#history">${t.history}</a></li>
          ${item('business')}
          ${item('community')}
          ${item('inquiry')}
          <li><a class="lang-switch" href="${otherUrl}" lang="${t.otherLang}" hreflang="${t.otherLang}">${t.otherName}</a></li>
        </ul>
      </nav>
    </div>
  </header>`;
  }

  var html = part === 'header' ? headerHtml() : part === 'footer' ? footerHtml[lang] : '';
  if (html) slot.insertAdjacentHTML('beforebegin', html.trim());
  // 자리 표시였던 script 는 치운다: 머리글 다음이 곧바로 본문이 되게
  slot.parentNode.removeChild(slot);
})();
