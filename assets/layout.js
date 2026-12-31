// 머리글(메뉴)과 바닥글 — 모든 페이지가 이 파일 하나를 쓴다.
// 메뉴 이름, 회사 정보를 고칠 때는 이 파일만 고치면 모든 페이지에 적용된다.
//
// 페이지에서 쓰는 법: 머리글·바닥글이 들어갈 자리에 아래 줄을 그대로 넣는다.
//   <script src="…/assets/layout.js" data-part="header" data-page="home"></script>
//   <script src="…/assets/layout.js" data-part="footer" data-page="home"></script>
//   data-page 는 지금 페이지 이름: home | business | community | inquiry | login
//   (메뉴에서 현재 위치를 표시하고 링크 경로를 정하는 데 쓴다. 머리글과 바닥글에 같은 값을 넣는다)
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
      business: '사업분야',
      community: '커뮤니티',
      inquiry: '문의 게시판',
      otherName: 'English',
      otherLang: 'en',
      otherHome: '../',
      toDark: '어둡게 보기',
      toLight: '밝게 보기',
      login: '로그인',
      logout: '로그아웃'
    },
    en: {
      brandLabel: 'MSong34 Inc. home',
      brandName: 'MSong34 Inc.',
      menuOpen: 'Open menu',
      menuLabel: 'Main menu',
      about: 'About',
      business: 'Business',
      community: 'Community',
      inquiry: 'Inquiries',
      otherName: '한국어',
      otherLang: 'ko',
      otherHome: 'ko/',
      toDark: 'Dark mode',
      toLight: 'Light mode',
      login: 'Log in',
      logout: 'Log out'
    }
  };

  // 언어 바꾸기: 다른 언어의 같은 페이지로 간다. 머리글과 바닥글이 함께 쓴다
  var otherUrl = home + headerText[lang].otherHome + (isHome ? '' : page + '/');

  // ── 바닥글에 쓰는 글자 ───────────────────────────────
  // 메뉴 이름(회사소개, 사업분야 …)은 위의 headerText 를 함께 쓴다.
  // facts: 회사 개요. 연도(#year)는 main.js 가 올해로 바꾼다.
  var footerText = {
    ko: {
      navLabel: '바닥글 메뉴',
      company: '회사',
      history: '연혁',
      boards: '게시판',
      contact: '연락처',
      soon: '준비 중',
      newTab: ' (새 탭에서 열림)',
      langLabel: '언어 바꾸기: ',
      name: '(주)엠송삼사 <span>MSong34 Inc.</span>',
      facts: `
        <div><dt>대표자</dt><dd>신민규</dd></div>
        <div><dt>기술이사</dt><dd>홍우연</dd></div>
        <div><dt>설립일</dt><dd>2026년 11월 1일</dd></div>
        <div><dt>사업자등록번호</dt><dd>182-81-04312</dd></div>
        <div class="wide"><dt>업종</dt><dd>정보통신업 / 응용 소프트웨어 개발 및 공급업</dd></div>
        <div class="wide"><dt>주소</dt><dd>서울특별시 도봉구 도봉로169가길 69-5</dd></div>
        <div><dt>이메일</dt><dd><a href="mailto:admin@msong34.com">admin@msong34.com</a></dd></div>`
    },
    en: {
      navLabel: 'Footer menu',
      company: 'Company',
      history: 'History',
      boards: 'Boards',
      contact: 'Contact',
      soon: 'Soon',
      newTab: ' (opens in a new tab)',
      langLabel: 'Change language: ',
      name: 'MSong34 Inc.',
      facts: `
        <div><dt>CEO</dt><dd>Mingyu Shin</dd></div>
        <div><dt>Technical Director</dt><dd>Wooyeon Hong</dd></div>
        <div><dt>Founded</dt><dd>November 1, 2026</dd></div>
        <div><dt>Business registration no.</dt><dd>182-81-04312</dd></div>
        <div class="wide"><dt>Business type</dt><dd>Information and communications / Application software development and supply</dd></div>
        <div class="wide"><dt>Address</dt><dd>69-5 Dobong-ro 169ga-gil, Dobong-gu, Seoul, Republic of Korea</dd></div>
        <div><dt>Email</dt><dd><a href="mailto:admin@msong34.com">admin@msong34.com</a></dd></div>`
    }
  };

  // ── 소셜 계정 아이콘 (바닥글 맨 아래 줄) ───────────────────────────────
  // 맨 앞에는 회사 표시(첫 화면으로 가는 링크)가 오고, 그 뒤에 아래 목록이 차례로 온다.
  // 아직 계정이 없어서 주소(url)가 비어 있다. 지금은 아이콘만 보이고 눌리지 않는다.
  // 계정이 생기면 url 에 주소를 넣는다. 그러면 그 아이콘이 새 탭으로 여는 링크가 된다.
  var social = [
    {
      name: 'YouTube',
      url: '',
      icon: '<path fill="currentColor" fill-rule="evenodd" d="M6 5h12a4 4 0 0 1 4 4v6a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V9a4 4 0 0 1 4-4zm4 3.6v6.8l6-3.4z"/>'
    },
    {
      name: 'X',
      url: '',
      icon: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" d="M5 5l14 14M19 5L5 19"/>'
    },
    {
      name: 'Facebook',
      url: '',
      icon: '<path fill="currentColor" d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.2 0-3.7 1.3-3.7 3.8v2.4H8.2v3h2.5V21z"/>'
    },
    {
      name: 'Instagram',
      url: '',
      icon: '<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.2" cy="6.8" r="1.2" fill="currentColor"/>'
    },
    {
      name: 'TikTok',
      url: '',
      icon: '<path fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5M14 4c.3 2.5 2 4.2 4.5 4.5"/>'
    }
  ];

  // ── 바닥글 ───────────────────────────────
  // 위에서부터: 링크 묶음 네 개, 회사 개요, 맨 아래 줄(언어·소셜 아이콘·저작권)
  function footerHtml() {
    var t = footerText[lang];
    var h = headerText[lang];
    var newTab = '<span class="sr-only">' + t.newTab + '</span>';
    var soonTag = ' <span class="footer-tag">' + t.soon + '</span>';

    // 링크 묶음 하나: 제목과 그 아래 링크 목록
    function column(title, links) {
      return '<div class="footer-col"><h2 class="footer-head">' + title + '</h2><ul><li>' +
        links.join('</li><li>') + '</li></ul></div>';
    }
    // 다른 사이트로 가는 링크는 새 탭에서 연다
    function outside(name, url) {
      return '<a href="' + url + '" target="_blank" rel="noopener">' + name + newTab + '</a>';
    }

    var columns = [
      column(t.company, [
        '<a href="' + home + '#about">' + h.about + '</a>',
        '<a href="' + home + '#history">' + t.history + '</a>'
      ]),
      column(h.business, [
        outside('Levityfi', 'https://levitfy.com/'),
        outside('Chumsaidee', 'https://chumsaidee.com/'),
        '<a href="' + home + 'business/">NativePPT' + soonTag + '</a>',
        '<a href="' + home + 'business/">ThaiSweety' + soonTag + '</a>'
      ]),
      column(t.boards, [
        '<a href="' + home + 'community/">' + h.community + '</a>',
        '<a href="' + home + 'inquiry/">' + h.inquiry + '</a>'
      ]),
      column(t.contact, [
        '<a href="mailto:admin@msong34.com">admin@msong34.com</a>'
      ])
    ].join('\n        ');

    // 소셜 아이콘: 주소가 있으면 링크, 없으면 그림만. 그림만 있는 것은 화면낭독기에 읽히지 않게 한다
    var socialItems = social.map(function (s) {
      var svg = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + s.icon + '</svg>';
      if (!s.url) return '<li aria-hidden="true"><span class="footer-social-item" title="' + s.name + '">' + svg + '</span></li>';
      return '<li><a class="footer-social-item" href="' + s.url + '" target="_blank" rel="noopener" aria-label="' +
        s.name + t.newTab + '">' + svg + '</a></li>';
    }).join('');
    // 맨 앞: 회사 표시. 누르면 첫 화면으로 간다 (머리글의 회사 이름과 같은 곳)
    var homeItem = '<li><a class="footer-social-item is-home" href="' + (isHome ? '#top' : home) + '" aria-label="' + h.brandLabel + '">' +
      '<svg viewBox="0 0 40 30" aria-hidden="true" focusable="false"><g fill="currentColor">' +
      [0, 11, 22].map(function (y) {
        return [0, 10.67, 21.33, 32].map(function (x) { return '<rect x="' + x + '" y="' + y + '" width="8" height="8"/>'; }).join('');
      }).join('') +
      '</g></svg></a></li>';

    // 회사 정보 줄 (상호, 대표자, 사업자등록번호, 주소 등). 지금은 숨겨 둔다.
    // 다시 보이려면 아래 showAbout 을 true 로 바꾼다. 내용은 위 footerText 의 name, facts 에 그대로 있다.
    var showAbout = false;
    var aboutHtml = showAbout ? `<div class="footer-about">
        <p class="footer-name">${t.name}</p>
        <dl class="footer-facts">${t.facts}
        </dl>
      </div>` : '';

    return `
  <footer class="site-footer">
    <div class="wrap">
      <nav class="footer-links" aria-label="${t.navLabel}">
        ${columns}
      </nav>
      ${aboutHtml}
      <div class="footer-bar">
        <a class="footer-lang lang-switch" href="${otherUrl}" lang="${h.otherLang}" hreflang="${h.otherLang}">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></g></svg>
          <span class="sr-only" lang="${lang}">${t.langLabel}</span>${h.otherName}
        </a>
        <ul class="footer-social">${homeItem}${socialItems}</ul>
        <p class="footer-copy">© <span id="year">2026</span> MSong34 Inc. All rights reserved.</p>
      </div>
    </div>
  </footer>`;
  }

  // ── 머리글 ───────────────────────────────
  function headerHtml() {
    var t = headerText[lang];

    // 다른 페이지로 가는 메뉴 한 줄. 지금 보고 있는 페이지에는 현재 위치 표시를 붙인다
    function item(name) {
      var current = page === name ? ' aria-current="page"' : '';
      return '<li><a href="' + home + name + '/"' + current + '>' + t[name] + '</a></li>';
    }

    // 로그인 · 로그아웃 메뉴. 로그인했는지는 assets/auth.js 가 적어 둔 값(ms-auth)으로 안다.
    // 여기서 미리 읽어야 화면이 뜰 때 글자가 바뀌며 깜빡이지 않는다. 누를 때의 동작은 auth.js 에 있다.
    var signedIn = false;
    try { signedIn = !!JSON.parse(window.localStorage.getItem('ms-auth')).access_token; } catch (e) {}
    var loginCurrent = page === 'login' ? ' aria-current="page"' : '';

    return `
  <header class="site-header">
    <div class="wrap header-row">
      <a class="brand" href="${isHome ? '#top' : home}" aria-label="${t.brandLabel}">
        <svg class="brand-mark" viewBox="0 0 40 30" aria-hidden="true" focusable="false">
          <g fill="currentColor">
            <rect x="0" y="0" width="8" height="8"/><rect x="10.67" y="0" width="8" height="8"/><rect x="21.33" y="0" width="8" height="8"/><rect x="32" y="0" width="8" height="8"/>
            <rect x="0" y="11" width="8" height="8"/><rect x="10.67" y="11" width="8" height="8"/><rect x="21.33" y="11" width="8" height="8"/><rect x="32" y="11" width="8" height="8"/>
            <rect x="0" y="22" width="8" height="8"/><rect x="10.67" y="22" width="8" height="8"/><rect x="21.33" y="22" width="8" height="8"/><rect x="32" y="22" width="8" height="8"/>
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
          ${item('business')}
          ${item('community')}
          ${item('inquiry')}
          <li><a class="nav-login" href="${home}login/" data-login data-in="${t.login}" data-out="${t.logout}"${loginCurrent}>${signedIn ? t.logout : t.login}</a></li>
          <li><a class="lang-switch" href="${otherUrl}" lang="${t.otherLang}" hreflang="${t.otherLang}">${t.otherName}</a></li>
          <li>
            <button class="theme-toggle" type="button" data-to-dark="${t.toDark}" data-to-light="${t.toLight}">
              <svg class="icon-moon" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z"/></svg>
              <svg class="icon-sun" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/></g></svg>
              <span class="theme-toggle-label">${t.toDark}</span>
            </button>
          </li>
        </ul>
      </nav>
    </div>
  </header>`;
  }

  var html = part === 'header' ? headerHtml() : part === 'footer' ? footerHtml() : '';
  if (html) slot.insertAdjacentHTML('beforebegin', html.trim());
  // 자리 표시였던 script 는 치운다: 머리글 다음이 곧바로 본문이 되게
  slot.parentNode.removeChild(slot);
})();
