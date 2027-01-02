// 머리글(메뉴)과 바닥글 — 모든 페이지가 이 파일 하나를 쓴다.
// 메뉴 이름, 회사 정보를 고칠 때는 이 파일만 고치면 모든 페이지에 적용된다.
//
// 페이지에서 쓰는 법: 머리글·바닥글이 들어갈 자리에 아래 줄을 그대로 넣는다.
//   <script src="…/assets/layout.js" data-part="header" data-page="home"></script>
//   <script src="…/assets/layout.js" data-part="footer" data-page="home"></script>
//   data-page 는 지금 페이지 이름: home | business | notice | community | inquiry | privacy | terms | faq | notfound (404.html)
//   앱 페이지는 앱 이름이다: levityfi | chumsaidee | nativeppt | thaisweety (아래 apps). 페이지의 폴더 이름과 같아야 한다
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
  // 404 페이지(404.html)는 없는 주소 어디에서나 뜬다. 그래서 그 페이지의 링크는 / 로 시작하는 경로를 쓴다
  var lost = page === 'notfound';
  // 이 언어의 첫 화면까지 가는 경로. 첫 화면은 그 자리, 나머지 페이지는 한 단계 위
  var home = lost ? (lang === 'ko' ? '/ko/' : '/') : (isHome ? '' : '../');
  // 공지 게시판은 숨겨 두었다: 메뉴와 바닥글에 링크를 넣지 않는다. 페이지(notice/, ko/notice/)와 글은 그대로 있다.
  // 다시 보이려면 true 로 바꾸고, sitemap.xml 에서 주석으로 막아 둔 두 주소를 되살린다
  var showNotice = false;
  // 앱마다 소개 페이지가 하나씩 있다 (levityfi/ …). 그 페이지에서는 메뉴의 APP 에 현재 위치 표시를 붙인다
  var apps = ['levityfi', 'chumsaidee', 'nativeppt', 'thaisweety'];

  // ── 머리글에 쓰는 글자 ───────────────────────────────
  // otherHome: 이 언어의 첫 화면에서 다른 언어의 첫 화면으로 가는 경로
  var headerText = {
    ko: {
      brandLabel: '(주)엠송삼사 홈',
      // 머리글의 회사 이름은 한국어 화면에서도 영어 이름으로 쓴다. 전에는 '엠송삼사<span class="brand-en">MSong34 Inc.</span>' 였다
      brandName: 'MSong34 Inc.',
      menuOpen: '메뉴 열기',
      menuLabel: '주 메뉴',
      about: '회사소개',
      business: 'APP', // 전에는 솔루션스라 불렀다
      notice: '공지사항',
      community: '커뮤니티',
      inquiry: '문의 게시판',
      otherName: 'English',
      otherLang: 'en',
      otherHome: '../',
      toDark: '어둡게 보기',
      toLight: '밝게 보기'
    },
    en: {
      brandLabel: 'MSong34 Inc. home',
      brandName: 'MSong34 Inc.',
      menuOpen: 'Open menu',
      menuLabel: 'Main menu',
      about: 'About',
      business: 'Apps', // 전에는 Solutions 라 불렀다
      notice: 'Notices',
      community: 'Community',
      inquiry: 'Inquiries',
      otherName: '한국어',
      otherLang: 'ko',
      otherHome: 'ko/',
      toDark: 'Dark mode',
      toLight: 'Light mode'
    }
  };

  // 언어 바꾸기: 다른 언어의 같은 페이지로 간다. 머리글과 바닥글이 함께 쓴다
  // 404 페이지에서는 다른 언어의 첫 화면으로 간다
  var otherUrl = lost ? (lang === 'ko' ? '/' : '/ko/') : home + headerText[lang].otherHome + (isHome ? '' : page + '/');

  // ── 다른 언어로 보기 (자동 번역) ───────────────────────────────
  // 한국어와 영어만 직접 썼다. 다른 언어는 Google 번역이 이 페이지의 글을 그 자리에서 바꿔 보여 준다 (main.js 의 "다른 언어로 보기").
  // translateTo: 방문자의 브라우저 언어를 Google 번역의 언어 이름으로 적은 것. 한국어나 영어면 비워 둔다.
  // 바닥글의 단추가 이 값을 갖고 있고(data-target), main.js 가 가져다 쓴다: 값이 있으면 묻지 않고 그 언어로 번역한다
  var seenLang = String((navigator.languages && navigator.languages[0]) || navigator.language || '').toLowerCase();
  var googleName = { he: 'iw', jv: 'jw', nb: 'no', fil: 'tl' };
  var translateTo = /^(ko|en)(-|$)/.test(seenLang) ? '' :
    (/^zh(-|$)/.test(seenLang) ? (/-(tw|hk|mo|hant)/.test(seenLang) ? 'zh-TW' : 'zh-CN') :
      (googleName[seenLang.split('-')[0]] || seenLang.split('-')[0]));

  // 언어 고르기 칸에 넣는 언어. 이름은 그 언어로 쓴다. 한국어와 영어는 번역하지 않고 직접 쓴 페이지로 보낸다 (main.js).
  // 머리글의 언어 칸(.lang-pick)과 바닥글의 칸(.footer-translate-pick)이 함께 쓴다.
  // 머리글의 한국어·영어 링크(.lang-switch)는 숨겨 두었다: 그 주소를 main.js 가 가져다 쓴다
  var translateList = [
    ['ko', '한국어'], ['en', 'English'], ['ja', '日本語'], ['zh-CN', '中文 (简体)'], ['zh-TW', '中文 (繁體)'],
    ['th', 'ไทย'], ['vi', 'Tiếng Việt'], ['id', 'Bahasa Indonesia'], ['ms', 'Bahasa Melayu'], ['tl', 'Filipino'],
    ['mn', 'Монгол'], ['hi', 'हिन्दी'], ['bn', 'বাংলা'], ['ne', 'नेपाली'], ['my', 'မြန်မာ'], ['km', 'ខ្មែរ'], ['lo', 'ລາວ'],
    ['uz', 'Oʻzbek'], ['kk', 'Қазақ'], ['ru', 'Русский'], ['uk', 'Українська'],
    ['es', 'Español'], ['pt', 'Português'], ['fr', 'Français'], ['de', 'Deutsch'], ['it', 'Italiano'],
    ['nl', 'Nederlands'], ['pl', 'Polski'], ['tr', 'Türkçe'], ['ar', 'العربية'], ['fa', 'فارسی']
  ];
  function optionsOf(list) {
    return list.map(function (one) {
      return '<option value="' + one[0] + '" lang="' + one[0] + '">' + one[1] + '</option>';
    }).join('');
  }
  // 머리글의 칸과 바닥글의 칸에 같은 목록을 넣는다: 묶음 이름 없이 모든 언어를 한 줄씩 이어서 보인다.
  // 목록에 없는 언어로 번역하고 있으면 main.js 가 그 언어를 두 칸에 한 줄 더한다
  var translateOptions = optionsOf(translateList);

  // ── 바닥글에 쓰는 글자 ───────────────────────────────
  // 메뉴 이름(회사소개, APP …)은 위의 headerText 를 함께 쓴다.
  // facts: 회사 개요. reg: 맨 아래 줄의 저작권 글 왼쪽에 쓰는 사업자등록번호의 이름.
  // 저작권 글의 연도는 2026 으로 둔다 (회사를 세운 해). 전에는 main.js 가 올해로 바꿨다.
  var footerText = {
    ko: {
      navLabel: '바닥글 메뉴',
      company: '회사',
      history: '로드맵',
      privacy: '개인정보 처리방침',
      terms: '이용약관',
      faq: '자주 묻는 질문',
      boards: '게시판',
      contact: '연락처',
      soon: '준비 중',
      newTab: ' (새 탭에서 열림)',
      choose: '언어 고르기',
      pickLabel: '번역할 언어',
      reg: '사업자등록번호',
      name: '(주)엠송삼사 <span>MSong34 Inc.</span>',
      facts: `
        <div><dt>대표자</dt><dd>신민규</dd></div>
        <div><dt>기술이사</dt><dd>Jone cena</dd></div>
        <div><dt>설립일</dt><dd>2026년 11월 1일</dd></div>
        <div><dt>사업자등록번호</dt><dd>182-81-04312</dd></div>
        <div class="wide"><dt>업종</dt><dd>정보통신업 / 응용 소프트웨어 개발 및 공급업</dd></div>
        <div class="wide"><dt>주소</dt><dd>서울특별시 도봉구 도봉로169가길 69-5</dd></div>
        <div><dt>이메일</dt><dd><a href="mailto:admin@msong34.com">admin@msong34.com</a></dd></div>`
    },
    en: {
      navLabel: 'Footer menu',
      company: 'Company',
      history: 'Roadmap',
      privacy: 'Privacy',
      terms: 'Terms',
      faq: 'FAQ',
      boards: 'Boards',
      contact: 'Contact',
      soon: 'Soon',
      newTab: ' (opens in a new tab)',
      choose: 'Choose a language',
      pickLabel: 'Translation language',
      reg: 'Business registration no.',
      name: 'MSong34 Inc.',
      facts: `
        <div><dt>CEO</dt><dd>Mingyu Shin</dd></div>
        <div><dt>Technical Director</dt><dd>Jone cena</dd></div>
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
  // 위에서부터: 링크 묶음 네 개, 회사 개요, 맨 아래 줄(지구본 단추와 언어 고르기 칸·소셜 아이콘·저작권)
  // 지구본을 누르면 그 오른쪽에 언어 고르기 칸이 나온다 (main.js). 글자는 없고 그림만 있다
  function footerHtml() {
    var t = footerText[lang];
    var h = headerText[lang];
    var soonTag = ' <span class="footer-tag">' + t.soon + '</span>';

    // 링크 묶음 하나: 제목과 그 아래 링크 목록
    function column(title, links) {
      return '<div class="footer-col"><h2 class="footer-head">' + title + '</h2><ul><li>' +
        links.join('</li><li>') + '</li></ul></div>';
    }
    // 이 사이트 안의 페이지로 가는 링크. 지금 보고 있는 페이지에는 현재 위치 표시를 붙인다
    function inside(name, label) {
      return '<a href="' + home + name + '/"' + (page === name ? ' aria-current="page"' : '') + '>' + label + '</a>';
    }

    // 로드맵은 숨겨 둔다 (첫 화면의 #history 구획도 hidden 이다). 다시 보이려면 true 로 바꾼다
    var showRoadmap = false;
    var columns = [
      column(t.company, [
        '<a href="' + home + '#about">' + h.about + '</a>'
      ].concat(showRoadmap ? ['<a href="' + home + '#history">' + t.history + '</a>'] : [], [
        inside('privacy', t.privacy),
        inside('terms', t.terms)
      ])),
      column(h.business, [
        // 앱의 소개 페이지로 간다. 앱의 사이트 주소는 그 페이지에 있다
        // 앱의 이름은 자동 번역이 바꾸지 않게 한다 (notranslate)
        inside('levityfi', '<span class="notranslate">Levityfi</span>'),
        inside('chumsaidee', '<span class="notranslate">Chumsaidee</span>'),
        inside('nativeppt', '<span class="notranslate">NativePPT</span>' + soonTag),
        inside('thaisweety', '<span class="notranslate">ThaiSweety</span>' + soonTag)
      ]),
      column(t.boards, (showNotice ? ['<a href="' + home + 'notice/">' + h.notice + '</a>'] : []).concat([
        '<a href="' + home + 'community/">' + h.community + '</a>',
        '<a href="' + home + 'inquiry/">' + h.inquiry + '</a>',
        inside('faq', t.faq)
      ])),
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
    // reveal-on: 화면에 들어올 때 점 열다섯 개가 위에서 떨어진다 (main.js 가 is-in 을 붙인다)
    var homeItem = '<li class="reveal-on"><a class="footer-social-item is-home" href="' + (isHome ? '#top' : home) + '" aria-label="' + h.brandLabel + '">' +
      markSvg('') + '</a></li>';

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
        <div class="footer-langs">
          <button class="footer-lang footer-translate" type="button" data-target="${translateTo}" aria-label="${t.choose}" title="${t.choose}" aria-expanded="false">
            <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3.2 3 14.8 0 18M12 3c-3 3.2-3 14.8 0 18"/></g></svg>
          </button>
          <select class="footer-translate-pick notranslate" aria-label="${t.pickLabel}" hidden>${translateOptions}</select>
          <span class="footer-translate-note" hidden></span>
          <span class="footer-translate-box notranslate" id="translate-box" aria-hidden="true"></span>
        </div>
        <ul class="footer-social">${homeItem}${socialItems}</ul>
        <p class="footer-copy">
          <span class="footer-reg">${t.reg} <span class="notranslate">182-81-04312</span></span>
          <span class="footer-rights">© <span id="year">2026</span> MSong34 Inc. All rights reserved.</span>
        </p>
      </div>
    </div>
  </footer>`;
  }

  // ── 회사 표시 ─────────────────────────────
  // 네모 점으로 그린 M 과 S 가 겹친 모양. 가로 5칸, 세로 3줄.
  // S 는 점 9개(가로 3, 세로 3)이고 M 의 두 다리 사이에 있다.
  // M = M 만 쓰는 점(진하게), S = S 만 쓰는 점(연하게), X = 두 글자가 겹치는 점, . = 빈 칸.
  // 겹치는 점(.mark-mix)은 진한 색과 연한 색 사이를 천천히 오간다. 움직임은 style.css 의 mark-mix 에 있다.
  // 머리글과 바닥글이 함께 쓴다. 파비콘 assets/mark.svg 도 같은 모양이다 (움직이지 않는다). 여기를 바꾸면 그 파일도 바꾼다.
  // 마우스를 올리면 점들이 창이 되고, 그 안으로 네 솔루션의 그림(markFilm)이 옆으로 지나간다. 움직임은 style.css 의 mark-film 에 있다.
  var markRows = [
    'MSSSM',
    'MXSXM',
    'MSXSM'
  ];
  // 점 안으로 지나가는 그림 띠. 한 칸이 48 × 28 이고 여덟 칸이다: 네 앱의 그림 한 벌(Levityfi, Chumsaidee, NativePPT, ThaiSweety)이
  // 두 번 들어간다. 전에는 한 벌(네 칸)이었다.
  // 끝에 첫 칸을 한 번 더 붙여서 끊기지 않고 돈다. 칸 수를 바꾸면 style.css 의 mark-film 거리(칸 수 × 48)와
  // mark-film-auto 거리((칸 수 - 1) × 48)도 바꾼다.
  // 그림은 지금의 앱 그림 파일(assets/art/*.svg)을 그대로 쓴다: APP 카드, 첫 화면 카드에 마우스를 올렸을 때의 그림과 같다.
  // 그림 파일의 주소는 이 파일(layout.js)의 주소에서 만든다 (같은 assets 폴더다. 뒤의 ?v= 도 그대로 붙는다:
  // main.js 가 첫 화면 카드에 쓰는 주소와 같아져서 그림을 한 번만 받는다)
  var layoutSrc = slot.getAttribute('src') || '';
  var markSet = ['levityfi', 'chumsaidee', 'nativeppt', 'thaisweety'].map(function (name) {
    return '<image href="' + layoutSrc.replace('layout.js', 'art/' + name + '.svg') + '" width="48" height="28" preserveAspectRatio="xMidYMid slice"/>';
  });
  var markPanels = markSet.concat(markSet);   // 한 벌을 두 번
  // 전에 쓰던 그림 네 장 (여기서 직접 그린 옛 그림). 지금은 쓰지 않는다 (지우지 않고 둔다)
  var oldMarkPanels = [
    '<rect width="48" height="28" fill="#146ef5"/><g fill="#fff"><rect x="5" y="14" width="6" height="11"/><rect x="14" y="5" width="6" height="20"/><rect x="23" y="16" width="6" height="9"/><rect x="32" y="9" width="6" height="16"/><rect x="41" y="18" width="6" height="7"/></g>',
    '<rect width="48" height="28" fill="#0e9f6e"/><g fill="#fff" opacity="0.28"><rect x="2" y="2" width="12" height="9"/><rect x="34" y="3" width="11" height="8"/><rect x="3" y="16" width="10" height="9"/><rect x="35" y="16" width="10" height="9"/></g><circle cx="24" cy="13" r="8" fill="#fff"/><circle cx="24" cy="13" r="3" fill="#0e9f6e"/>',
    '<rect width="48" height="28" fill="#ff6b2c"/><rect x="8" y="5" width="32" height="18" rx="2" fill="#fff"/><rect x="11" y="8" width="14" height="3" fill="#111"/><circle cx="16" cy="17" r="3.5" fill="#146ef5"/><g fill="#ff6b2c"><rect x="27" y="15" width="3" height="6"/><rect x="32" y="12" width="3" height="9"/></g>',
    '<rect width="48" height="28" fill="#e5398d"/><circle cx="24" cy="30" r="20" fill="#7b2fd0"/><circle cx="24" cy="30" r="14" fill="#ffc93c"/><g fill="#fff"><rect x="6" y="5" width="3" height="3"/><rect x="39" y="8" width="3" height="3"/></g>'
  ];
  var markFilm = markPanels.concat(markPanels[0]).map(function (panel, i) {
    return '<g transform="translate(' + (i * 48) + ' 0)">' + panel + '</g>';
  }).join('');
  // 한 페이지에 회사 표시가 여럿이라 clipPath 이름을 서로 다르게 한다.
  // 이 파일은 머리글과 바닥글에서 한 번씩 따로 돌기 때문에 이름에 part(header, footer)도 넣는다
  var markCount = 0;

  function markSvg(className) {
    var dark = '';
    var mix = '';
    var light = '';
    var holes = '';
    var clipId = 'mark-holes-' + part + '-' + (++markCount);
    // 점이 떨어지는 차례: 무작위 (0~14 를 섞는다)
    var drops = [];
    for (var n = 0; n < markRows.length * markRows[0].length; n++) drops.splice(Math.floor(Math.random() * (n + 1)), 0, n);
    markRows.forEach(function (row, r) {
      row.split('').forEach(function (cell, c) {
        if (cell === '.') return;
        var at = ' x="' + (c * 10) + '" y="' + (r * 10) + '" width="8" height="8"/>';
        // 점마다 떨어지는 차례(--d: 무작위)와 표시의 가운데에서 그 점까지의 칸 수(--cx, --cy)를 넣는다 (style.css 의 mark-drop)
        var order = ' style="--d:' + drops[r * row.length + c] + ';--cx:' + (c - (row.length - 1) / 2) + ';--cy:' + (r - (markRows.length - 1) / 2) + '"';
        holes += '<rect' + at;
        if (cell === 'S') light += '<rect class="mark-dot"' + order + at;
        else if (cell === 'X') mix += '<rect class="mark-dot mark-mix"' + order + at;
        else dark += '<rect class="mark-dot"' + order + at;
      });
    });
    return '<svg' + (className ? ' class="' + className + '"' : '') +
      ' viewBox="0 0 ' + (markRows[0].length * 10 - 2) + ' ' + (markRows.length * 10 - 2) +
      '" aria-hidden="true" focusable="false"><defs><clipPath id="' + clipId + '">' + holes + '</clipPath></defs>' +
      '<g fill="currentColor">' + dark + '<g opacity="0.45">' + light + '</g><g>' + mix + '</g></g>' +
      '<g class="mark-show" clip-path="url(#' + clipId + ')"><g class="mark-film">' + markFilm + '</g></g></svg>';
  }

  // ── 머리글 ───────────────────────────────
  function headerHtml() {
    var t = headerText[lang];

    // 다른 페이지로 가는 메뉴 한 줄. 지금 보고 있는 페이지에는 현재 위치 표시를 붙인다
    function item(name) {
      // 앱 페이지(levityfi/ …)는 APP 에 딸린 페이지다
      var current = page === name ? ' aria-current="page"' :
        (name === 'business' && apps.indexOf(page) > -1 ? ' aria-current="true"' : '');
      return '<li><a href="' + home + name + '/"' + current + '>' + t[name] + '</a></li>';
    }

    return `
  <header class="site-header">
    <div class="wrap header-row">
      <a class="brand" href="${isHome ? '#top' : home}" aria-label="${t.brandLabel}">
        ${markSvg('brand-mark')}
        <span class="brand-name notranslate">${t.brandName}</span>
      </a>

      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="nav-toggle-bars" aria-hidden="true"></span>
        <span class="nav-toggle-label">${t.menuOpen}</span>
      </button>

      <nav id="site-nav" class="site-nav" aria-label="${t.menuLabel}">
        <ul>
          <li><a href="${home}#about">${t.about}</a></li>
          ${item('business')}
          ${showNotice ? item('notice') : ''}
          ${item('community')}
          ${item('inquiry')}
          <li class="nav-lang">
            <a class="lang-switch notranslate" href="${otherUrl}" lang="${t.otherLang}" hreflang="${t.otherLang}" hidden>${t.otherName}</a>
            <select class="lang-pick notranslate" aria-label="${lang === 'ko' ? '언어' : 'Language'}">${translateOptions}</select>
          </li>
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
