# 사이트 구조 지도

이 문서는 msong34.com 저장소의 지도다. 작업을 시작할 때 코드를 다시 훑지 말고 이 문서를 먼저 읽는다.

- 기준: 2027-01-03, 버전 `20261231gl`. 숫자가 다르면 `style.css` 와 `main.js` 의 값이 맞다.
- 줄 번호는 적지 않는다. 파일 이름, 선택자, 함수 이름, 주석 제목, id 로 찾는다. 구조를 바꾸면 이 문서의 그 절도 같이 고친다. 이 문서와 코드가 다르면 코드가 맞다.
- 빌드 단계는 없다. GitHub Pages 가 저장소를 그대로 올린다. 영어가 기본 주소(`/`)이고 한국어는 `/ko/` 아래에 있다. 이 문서는 코드를 읽고 적었다. 움직임을 브라우저에서 확인한 것은 아니다.

## 0. 파일 지도

| 자리 | 내용 |
| --- | --- |
| `index.html`, `ko/index.html` | 첫 화면 (영어, 한국어) |
| `<이름>/index.html`, `ko/<이름>/index.html` | 나머지 페이지. 폴더 이름이 곧 `data-page` 값이다 |
| `404.html` | 없는 주소의 화면. 루트에 하나뿐이고 두 언어의 글이 함께 들어 있다 |
| `assets/style.css` | 모든 페이지의 스타일 한 파일 |
| `assets/layout.js` | 머리글, 바닥글, 회사 표시 |
| `assets/main.js` | 모든 페이지의 동작 (메뉴, 첫 화면 카드, 나타나는 효과, 번역, 통계 등) |
| `assets/board.js` | 게시판 화면 (커뮤니티, 문의, 공지) |
| `assets/lang.js` | 영어 페이지에서 한국어 페이지로 보내는 규칙 |
| `assets/art/*.svg` | 네 앱의 그림 (levityfi, chumsaidee, nativeppt, thaisweety). 560 × 264 비율 |
| `assets/icons/` | Lucide 아이콘 30개와 `sprite.svg`. `README.md`, `LICENSE` 가 같이 있다 |
| `assets/mark.svg`, `*-paint.jpg`, `og*.png`, `icon*.png` | 파비콘(회사 표시와 같은 모양), 인사말 그림, 공유 그림, 홈 화면 아이콘 |
| `tools/serve.js`, `docs/`, `supabase/` | 미리보기 서버, 문서, DB 스크립트 (12절) |
| `sitemap.xml`, `robots.txt`, `CNAME`, `_config.yml`, `site.webmanifest`, `.well-known/security.txt` | 검색, 도메인, 배포 설정 |

## 1. 페이지 목록

| 페이지 | 영어 | 한국어 | `data-page` | `<main>` 의 뼈대 | 더 읽는 스크립트 |
| --- | --- | --- | --- | --- | --- |
| 첫 화면 | `index.html` | `ko/index.html` | `home` | `section.hero#top`, `#about`, `#greeting`, `#history`(hidden) | 없음 |
| APP 목록 | `business/` | `ko/business/` | `business` | `section.block.block-tint#business` > `.biz-head`, `ul.biz-cards` | 없음 |
| 앱 소개 4개 | `levityfi/`, `chumsaidee/`, `nativeppt/`, `thaisweety/` | `ko/…` | 앱 이름 | `section.block.app-top.is-<앱>` > `.app-back`, `.app-hero`(`.app-hero-text`, `.app-art`). 그 아래 `section.block.block-line` > `.wrap.block-row` (`.app-features`, `.app-facts`, `.app-note`, `.app-others`) | 없음 |
| 커뮤니티 | `community/` | `ko/community/` | `community` | `section.block.board-page` > `.board-head`, `#board[data-board="community"]` | `board.js` |
| 문의 | `inquiry/` | `ko/inquiry/` | `inquiry` | 같은 뼈대, `data-board="inquiry"` | `board.js` |
| 공지 | `notice/` | `ko/notice/` | `notice` | 같은 뼈대, `data-board="notice"`. 메뉴에서는 숨겨 두었다 (`showNotice`) | `board.js` |
| 자주 묻는 질문 | `faq/` | `ko/faq/` | `faq` | `.faq-lead`, `.faq-list` > `details.faq-item` > `.faq-answer` | 없음 |
| 개인정보 처리방침 | `privacy/` | `ko/privacy/` | `privacy` | `.wrap.doc`, `.doc-date`, `#cookies`, `[data-consent-reset]` 단추 | 없음 |
| 이용약관 | `terms/` | `ko/terms/` | `terms` | `.wrap.doc`, `.doc-date` | 없음 |
| 없는 주소 | `404.html` | (같은 파일) | `notfound` | `.wrap.notfound`, `svg.notfound-no`, `.only-en`, `.only-ko` | 없음 |

모든 페이지의 공통 순서는 아래와 같다.

1. `<head>`: `color-scheme` 메타, canonical 과 hreflang, og 메타, 파비콘, (있으면) `application/ld+json`, Pretendard 글꼴 CSS(jsdelivr).
2. 영어 페이지만: `<script src="…/assets/lang.js" data-ko="<한국어판 경로>">`. `style.css` 보다 앞에 둔다. `defer`, `async` 를 붙이지 않는다.
3. 짧은 inline 스크립트: `<html>` 에 `js` 클래스를 붙이고, `localStorage.theme` 값을 `data-theme` 에 넣는다. 모든 HTML 에 같은 글이 복사되어 있다.
4. `style.css`.
5. `<body>`: `a.skip`, `layout.js`(`data-part="header"`), `<main id="main">`, `layout.js`(`data-part="footer"`), `main.js`, (게시판만) `board.js`.

- `data-part` 는 `header` 또는 `footer` 이다. `data-page` 는 머리글과 바닥글에 같은 값을 넣는다. `layout.js` 는 이 값으로 현재 위치 표시와 링크 경로를 정한다.
- `404.html` 은 `/assets/…` 처럼 `/` 로 시작하는 경로를 쓴다. `<head>` 의 inline 스크립트가 주소와 `localStorage.lang` 을 보고 `<html lang>` 을 정한다.
- `?v=` 값: 모든 HTML 의 `lang.js`, `layout.js`, `main.js`, `board.js`, `style.css`, `mark.svg`, 인사말 그림 주소에 같은 값 하나가 붙는다 (작성 때 `20261231gl`, 모두 147곳). 자산을 하나라도 고치면 모든 HTML 에서 이 값을 함께 올린다.
- 앱 그림의 `?v=` 는 따로다. `style.css` 의 `.biz-card-top::before` 와 `.is-<앱> .app-art` 두 곳에 `art/levityfi.svg?v=6` 같은 값이 있다. 그림 파일을 바꾸면 두 곳을 같이 올린다. `layout.js` 와 `main.js` 는 앱 그림 주소를 자기 주소(`layout.js` 의 `src`, `style.css` 의 `href`)에서 만든다. 그래서 그 주소에는 사이트 공통 `?v=` 값이 붙는다. CSS 의 주소(`?v=6` 등)와는 다른 주소다.
- ld+json: 첫 화면은 Organization, 앱 페이지는 BreadcrumbList(쓸 수 있는 앱에는 앱 정보도 있다: Levityfi 는 SoftwareApplication, Chumsaidee 는 WebApplication), 자주 묻는 질문은 FAQPage 다. APP 목록, 게시판, 처리방침, 약관에는 없다.

## 2. `assets/layout.js`

한 개의 IIFE 다. `document.currentScript` 자리에 HTML 을 넣고(`insertAdjacentHTML('beforebegin')`) 자기 `<script>` 를 지운다. 머리글과 바닥글에서 한 번씩 따로 실행된다.

| 이름 | 종류 | 하는 일 |
| --- | --- | --- |
| `part`, `page`, `lang`, `isHome`, `lost`, `home` | 변수 | `home` 은 이 언어의 첫 화면까지의 경로다. 첫 화면은 `''`, 다른 페이지는 `'../'`, 404 는 `/` 또는 `/ko/` |
| `showNotice` (false) | 스위치 | 공지 게시판 링크를 메뉴와 바닥글에 넣는다. 켜면 `sitemap.xml` 의 공지 주소도 되살린다 |
| `showRoadmap` (false, `footerHtml` 안) | 스위치 | 바닥글의 로드맵 링크. 켜면 두 첫 화면의 `#history` 에서 `hidden` 을 지운다. 앱 페이지의 `.app-note` 와 자주 묻는 질문의 숨은 `.faq-item` 도 같이 본다 |
| `showAbout` (false, `footerHtml` 안) | 스위치 | 바닥글의 회사 개요(`.footer-about`). 내용은 `footerText` 의 `name`, `facts` 에 있다 |
| `social[].url` | 스위치 | 비어 있으면 아이콘만 보인다. 주소를 넣으면 새 탭 링크가 된다 |
| `apps` | 배열 | 앱 페이지 이름 넷. 앱 페이지에서는 메뉴의 APP 에 `aria-current="true"` 를 붙인다 |
| `headerText.ko`, `headerText.en` | 글자 표 | 회사 이름, 메뉴 이름, 다른 언어 링크(`otherName`, `otherLang`, `otherHome`), 밝게·어둡게 단추 글 |
| `footerText.ko`, `footerText.en` | 글자 표 | 바닥글 묶음 제목, 링크 이름, `reg`, 회사 개요 |
| `otherUrl` | 변수 | 다른 언어의 같은 페이지 주소. 숨겨 둔 `a.lang-switch` 의 `href` 가 된다 |
| `seenLang`, `googleName`, `translateTo` | 변수 | 브라우저 언어를 Google 번역의 언어 이름으로 바꾼 값. 한국어·영어면 빈 값. 바닥글 단추의 `data-target` 이 된다 |
| `translateList`, `optionsOf`, `translateOptions` | 목록 | 언어 31개. 머리글 `select.lang-pick` 과 바닥글 `select.footer-translate-pick` 이 같이 쓴다 |
| `markRows`, `markSet`, `markPanels`, `markFilm`, `markSvg(className)` | 회사 표시 | 8절 |
| `headerHtml()` | 함수 | `header.site-header` > `.wrap.header-row` > `a.brand`(`svg.brand-mark`, `.brand-name`), `button.nav-toggle`, `nav#site-nav.site-nav` > `ul` |
| `footerHtml()` | 함수 | 11절 |

머리글 `ul` 의 순서: 회사소개(`#about`), APP, (공지), 커뮤니티, 문의, `li.nav-lang`(`a.lang-switch[hidden]` + `select.lang-pick`), `button.theme-toggle`(`.icon-moon`, `.icon-sun`, `.theme-toggle-label`, `data-to-dark`, `data-to-light`).

## 3. `assets/main.js`

최상위 IIFE 가 파일 순서대로 19개 있다. 아래 표의 이름은 이 문서가 붙인 것이다. 다른 절은 이 이름으로 묶음을 가리킨다 (번호는 묶음이 끼어들면 밀린다). 파일에서는 주석의 첫머리로 찾는다.

하나의 `<script>` 이므로 앞 묶음에서 예외가 나면 뒤 묶음이 모두 돌지 않는다. 첫 묶음은 `.nav-toggle` 이 없으면 예외가 난다. 그래서 `main.js` 는 머리글이 있는 페이지에서만 쓴다.

| 이름 | 주석의 첫머리 | 하는 일과 건드리는 것 | 숫자, 붙이는 클래스 |
| --- | --- | --- | --- |
| 메뉴 | 모바일 메뉴 열기·닫기 | `.nav-toggle`, `#site-nav`, `.nav-toggle-label`. 메뉴 밖 누름, 스크롤, Esc 에서 닫는다 | `.is-open`, `aria-expanded`. 스크롤 8px 넘으면 닫는다 |
| 언어 기억 | 메뉴에서 언어를 고르면 기억해 둔다 | `a.lang-switch` 누름 | `localStorage.lang` |
| 기울이기 | 첫 화면 연결 그림: 마우스 위치에 맞춰 기울인다 | `.hero` 의 `pointermove`, `.netmap` | `--tilt-y` = x × 44deg, `--tilt-x` = −y × 36deg. `(hover: hover) and (pointer: fine)` 에서만 |
| 점 표시 | 첫 화면 연결 그림: 마우스를 올리면 판이 사라지고 | `.netmap` 끝에 `g.netmap__mark` 를 붙인다. `.brand .brand-mark` 에서 점의 자리와 진하기를 읽는다. `shuffleFilm`, `autoShow` | `W 584, H 344, SIZE 104, STEP 120`. `(max-width: 767.98px)` 에서 `.is-show` 를 8400ms 붙이고(`autoHide`) 14000ms 쉰다 (2027-01-03 까지는 7000ms). 칸이 떨어지는 중이면(`map.dropUntil` 이 지금보다 뒤) 끝난 뒤에 넘어가고 돌아온다. 첫 시작 12000ms, 조건이 안 맞으면 1500ms 뒤 재시도 |
| 흐르는 줄 | 사업분야 카드: 옆으로 천천히 흐르며 | `.biz-cards` 를 `div.biz-marquee` 로 감싼다. 카드를 복사한다 | `li.is-copy`, `.is-dragging`, `--page-w`. `SPEED 30`px/초, 끌기 기준 4px. 조건 `flows` 는 CSS 와 같아야 한다 |
| 머리글 높이 | 메뉴나 회사 표시를 눌러 구획으로 갈 때 | `.site-header` 의 `clientHeight` 를 `<html>` 의 `--header-real` 에 넣는다. `ResizeObserver` 로 다시 잰다 | CSS 의 `html { scroll-padding-top: var(--header-real, var(--header-h)) }` 가 쓴다 |
| 그림 칸 | 인사말의 그림을 칸 열다섯 개로 나눈다 | `.greeting-who img` 를 `span.greeting-pic.has-cells` 로 감싸고 `span.greeting-cell` 15개를 넣는다 | `COLS 3, ROWS 5, STEP 9.2, W 26.4, H 44.8`. 칸마다 `left`, `top`, `background-position`, `--d`, `--cx`, `--cy` |
| 칸 떨어뜨리기 | 칸 열다섯 개가 화면 전체에서 제자리로 떨어지게 한다 | `aim(items, cols, rows, box, pitch, cell, unit, name, step)` 이 칸마다 `--tx`, `--ty`, `--from` 과 무작위 차례를 넣는다 (`from()`: 칸 하나가 화면 전체의 두 배 크기에서 시작한다. 화면의 긴 쪽의 두 배가 칸의 한 변이다. 처음 자리는 화면 한가운데에서 15% 까지 어긋나고 그 쪽은 무작위다. 2027-01-03 까지는 화면을 열다섯 칸이 나눠 덮는 크기였다). 첫 화면 카드는 페이지가 열릴 때, `.greeting-pic` 은 `reveal-in` 이벤트 때. 칸이 앉으면 그 자리를 가운데로 둘레의 열네 칸이 들썩인다 (가까운 칸부터 솟았다 꺼진다): 카드는 `landed(map, c, r)` 가 판에 `drop-land` 이벤트를 내고 '기둥' 묶음이 솟게 한다. 인사말 그림은 `bump(pic, at)` 가 칸을 왼쪽 위로 올리고 `box-shadow` 로 옆면을 그린다. 파동은 겹친다: 칸마다 파동(`el.pulses`)의 높이를 더하고(`swell`), 위쪽을 부드럽게 누른다(`tame`, 칸 폭의 24%). 하나일 때 칸 폭의 12%쯤, 둘이 겹치면 15~20%. 파동마다 빠르기(거리 1 에 120~230ms), 솟는 시간(560~840ms), 꺼지는 시간(820~1200ms)이 무작위이고 칸마다 때(±60ms)와 높이(±15%)가 흩어진다. 처음에는 마지막 칸이 앉은 뒤에 한 번만, 다시 떨어지는 칸은 앉을 때마다 한다. 전에 있던 동심원 고리(`rings`, `.netmap__splash`, `.greeting-splash`)는 2027-01-03 에 뺐다. 떨어지는 동안에는 흐릿하다가 닿을 때 또렷해진다 (`filter: blur`, CSS 의 `--blur`: 카드 0.5px, 그림 0.22px. `fall(copy, f, blur, done)` 도 같은 값을 쓴다). 다 나온 뒤에는 `heroAgain`(9~14초마다), `picAgain`(7~11초마다)이 열다섯 칸 가운데 한두 개의 복사본(`g.netmap__fall`, `.greeting-cell.is-copy`)을 화면 어딘가에서 다시 떨어뜨린다 (`fall()`, 2200ms) | 상수 `WAIT` 150, `LENGTH` 1300, `AGAIN` 2200, 간격 카드 110ms·인사말 90ms: CSS 의 `cell-drop` 규칙과 같아야 한다. `.hero-visual` 에 `.is-dropping` 을 3100ms 붙인다. 차례의 이름은 카드 `--drop`, 인사말 `--d`. 카드의 다시 떨어지기는 9~12초 뒤에 시작하고, 화면 밖이면 쉰다. 점 화면(`dotView()`: 마우스를 올렸거나 `.is-show`)에서는 `dropDots(count)` 가 점 하나만 한 그림 조각(`g.netmap__fall--dot` > `clipPath` + `g.netmap__drop` > `image`. `artNow()` 가 지금 보이는 그림을 그림 띠에서 고른다. 그 장이 나온 지 1초가 넘었으면 다음 장까지 기다린다 (`filmAt`). 없으면 파란 `rect.netmap__drop`)을 떨어뜨리고 `drop-land` 에 `dot: true` 를 넣는다. 점 화면으로 넘어간 지 1200ms 뒤에 한 번 떨어진다 (`mouseenter`). `.is-show` 동안에는 그 한 번뿐이다 (기다려야 하면 떨어지지 않는다). `busy(count)` 가 `map.dropUntil` 을 적는다 |
| 나타나기 | 화면에 들어오면 밀려 들어오는 효과 | `.reveal-on` 을 `IntersectionObserver` 로 본다. `show(el)` 은 `reveal-in` 이벤트를 낸 뒤 `.is-in` 을 붙인다. `replay(section)` | `.is-in`, `.reveal-reset`. `threshold 0.15` (6절) |
| 밝게·어둡게 | 밝게·어둡게 바꾸기 | `.theme-toggle`, `<html data-theme>`, `meta[name="color-scheme"]`, `meta[name="theme-color"]` | `data-mode`, `localStorage.theme` |
| 맨 위로 | 맨 위로 가는 단추 | `button.to-top` 을 `body` 끝에 만든다 | `.is-on` (`scrollY > innerHeight`) |
| 창문 | 첫 화면 연결 그림: 글자가 없는 빈 칸 열 개는 창문이다 | `.netmap__cells` 바로 뒤에 `g.netmap__peek` 를 넣는다. `pictures`, `passWide`, `passLine`, `pass` | 시작 3300ms, `setInterval(pass, 280)`, `MAX 4`. 한 줄은 3000~7000ms 마다, 큰 그림은 6000~11000ms 마다 |
| 자리 바꾸기 | 홈 카드의 글자 칸 다섯 개(앱 넷, 회사 하나)가 서로 자리를 바꾼다 | `.netmap__node`, `.netmap__hub` 를 `g.netmap__mover` 로 감싼다. `rect.netmap__seat` 5개. `slide`, `hop`, `cross`, `move`, `tick` | 준비 3300ms (이때 `.netmap` 에 `.is-set` 을 붙인다), 첫 이동은 그 2000ms 뒤, 다음은 3000~5500ms 마다. `data-seat` 0~4 |
| 기둥 | 홈 카드의 칸 열다섯 개가 기둥처럼 솟았다 꺼진다 | `.netmap__cells` 맨 앞에 옆면과 받침을 넣는다. `.netmap__mover` 안에도 옆면을 넣는다. `rise`, `play`, `single`, `wave`, `dotWave`. 솟는 것은 모두 파동으로 적어 더한다: `rise()` 가 `spot.pulses` 에 파동을 넣고 `sway()` 가 더한 높이(`swell`, `tame` 24)로 50ms 마다 자른 움직임을 만든다. 판의 `drop-land` 이벤트(`detail` 은 `{ c, r }`)를 들으면 그 자리 둘레의 칸을 가까운 것부터 솟게 한다 (높이 11~5 쯤, 둘이 겹치면 18 쯤. 빠르기와 시간은 파동마다 무작위: 인사말 그림과 같은 값). `anyAt` 은 솟아 있는 칸도 돌려준다 | 평소의 물결(`wave`, `single`)은 2027-01-03 에 껐다 (`EVERYDAY = false`. 켜면 `wave` 시작 4400ms, `single` 시작 5200ms, 높이는 전의 절반인 5.5 와 4.5~6). 마우스를 올렸을 때의 점 물결(`dotWave`, 높이 12)도 같은 값으로 껐다. `drop-land` 의 `detail.dot` 이 참이고 점 화면이면 판의 칸 대신 점(`dots`)이 들썩인다. `.is-up` (5절) |
| # 펼치기 | 주소의 # 자리가 접힌 질문이면 펼친다 | `location.hash` 의 `details` | `open` |
| 이름 보호 | 회사와 제품의 이름은 번역하지 않는다 | 본문 글 속의 `MSong34`, `Levityfi`, `Chumsaidee`, `NativePPT`, `ThaiSweety` 를 `span.notranslate` 로 감싼다 | `translate="no"` |
| 번역 | 다른 언어로 보기 (자동 번역) | `.footer-translate`, `.footer-translate-pick`, `.lang-pick`, `.footer-translate-note`, `#translate-box`. 안에 "보던 자리"와 "게시판의 글" 묶음이 있다 | `localStorage.translateTo`, `translateBar`, 쿠키 `googtrans`, `sessionStorage` 의 `msong34.boardBack`. `.translate-bar`, `.board-translate.is-floating`, `.board-cover` |
| 통계 | 방문 통계 (Google Analytics) | `div.consent-bar` 를 만든다. `[data-consent-reset]` 누름을 듣는다 | `localStorage.analytics` (`on`, `off`). 실제 도메인에서만 센다 |
| 아이콘 줄 | 바닥글 아이콘 줄의 왼쪽 끝을 … 맞춘다 | `.footer-bar`, `.footer-links .footer-col` | `--icons-col` (11절) |

- '나타나기' 묶음과 '밝게·어둡게' 묶음 사이에 지운 묶음 하나가 주석으로 남아 있다 ("바닥글 연도": 연도는 2026 으로 둔다).
- '번역' 묶음의 세부: `remember(to)` 는 떠나기 전의 스크롤 위치와 펼친 글을 적는다. 돌아온 뒤에는 150ms 마다 다시 보고 6초 뒤에 그만둔다. `choose(to)` 는 두 언어 칸이 같이 쓴다. `toEnglish()` 는 한국어 페이지에서 번역을 켜면 영어 페이지로 보낸다. `hold()` 는 게시판 덮개를 씌우고 3000ms 뒤에 걷는다. `again()` 은 400ms(새 줄) 또는 50ms(`ready`) 뒤에 다시 번역시킨다. `wait()` 는 5000ms 를 기다린다.
- 묶음끼리는 이벤트로 말한다: `reveal-in`('나타나기' → '칸 떨어뜨리기'), `drop-land`('칸 떨어뜨리기' → '기둥'), `board:translate`('번역' → `board.js`), `board:ahead`(`board.js` → '번역', `detail.busy`), 합성한 `mouseenter`·`mouseleave`('점 표시'의 `autoShow` → '기둥').

## 4. 첫 화면의 구획

두 파일(`index.html`, `ko/index.html`)의 뼈대는 같다. 글을 고치면 두 파일을 함께 고친다.

| 차례 | 뼈대 | CSS | main.js |
| --- | --- | --- | --- |
| 1 | `section.hero#top` > `.wrap.hero-row` > `.hero-text`(`p.hero-en[hidden]`(한국어판만), `h1` > `span.phrase`, `span.phrase.hero-accent`; `p.hero-lead[hidden]`; `.hero-actions` > `a.btn.btn-primary`, `a.btn.btn-line`) + `.hero-visual` > `svg.netmap` | "── 첫 화면 ──". `hero-scale`, `hero-fade` 1.2s | '기울이기', '칸 떨어뜨리기', '점 표시', '창문', '자리 바꾸기', '기둥' |
| 2 | `section.block#about` > `.wrap.block-row` > `h2#about-title` + `.block-body` > `.about-intro.reveal-on`(`.about-lead`, 문단, 숨긴 `dl.about-facts`, 숨긴 `.about-work-part`), `h3.about-label`, `dl.about-goals.reveal-on`, `h3.about-label`, `ol.about-rules.reveal-on` > `li`(`svg.about-rule-icon`, `strong`, `span`) | "── 구획 공통 ──" 아래 `.about-*` | '나타나기' |
| 3 | `section.block.block-line#greeting` > `.wrap.block-row` > `h2` + `.block-body` > `.greeting-slot.reveal-on` 2개 (7절) | `.greeting`, `.greeting-slot`, `.greeting-who`, `.greeting-pic`, `.greeting-cell`, `.greeting-text`, `.greeting-quote` | '그림 칸', '칸 떨어뜨리기', '나타나기' |
| 4 | `section.block.block-line#history[hidden]` > `.timeline-wrap.reveal-on` > `svg.timeline-road`(`path.timeline-road__bed`, `path.timeline-road__line`) + `ol.timeline` > `li.is-<방향>[.is-plan]` > `.timeline-item.reveal.reveal-down`(`time`, `p`); `p.timeline-legend[hidden]` | "연혁 — 첫 화면의 마지막 구획 (#history)" | '나타나기' |

- 로드맵(`#history`)은 숨겨 두었다. `li` 의 inline 값은 `--x`, `--y`(점의 자리 %), `--f`(길 위의 거리 0~1), `--n`(차례), `--w`(글 상자 너비)다. 넓은 화면에서는 길 그림 위에 찍힌다 (`--draw: 12s`).
- 카드(`.biz-cards`)는 첫 화면에 없다. APP 목록 페이지에 있다: `ul.biz-cards` > `li.reveal-on` > `article.biz-card.reveal.reveal-left` > `.biz-card-top`(`span.biz-no[hidden]`, `h2` > `a.biz-card-name`), `.biz-card-body`(`p.biz-kind`, `p`), `p.biz-card-go`(`a.biz-card-more`, 앱 사이트 링크). CSS 는 "사업분야 — 네 사업영역 카드", main.js 는 '흐르는 줄' 묶음이다.
- `.block-row` 는 왼쪽 제목(4fr)과 오른쪽 내용(8fr)의 두 단이다. `(max-width: 1023.98px)` 에서 한 단이 된다.

## 5. 첫 화면 카드 (`svg.netmap`)

HTML 에 손으로 적은 SVG 다. `viewBox="0 0 584 344"`. 칸은 가로 5, 세로 3 이다. 칸 하나는 104 × 104 이고 다음 칸까지 120 이다 (틈 16). 칸의 왼쪽 위 귀퉁이는 `x = 가로 번호 × 120`, `y = 세로 번호 × 120` 이다.

| 세로\가로 | 0 (x 0) | 1 (x 120) | 2 (x 240) | 3 (x 360) | 4 (x 480) |
| --- | --- | --- | --- | --- | --- |
| 0 (y 0) | `.netmap__node` Levityfi | cell `--s` `--i:0` | cell `--s` `--i:1` | cell `--s` `--i:2` | `.netmap__node--b` Chumsaidee |
| 1 (y 120) | cell `--i:3` | cell `--x` `--i:4` | `.netmap__hub` 회사 | cell `--x` `--i:5` | cell `--i:6` |
| 2 (y 240) | `.netmap__node--c` NativePPT | cell `--s` `--i:7` | cell `--x` `--i:8` | cell `--s` `--i:9` | `.netmap__node--d` ThaiSweety |

- 빈 칸 10개는 `g.netmap__cells` 안의 `rect.netmap__cell` 이다. inline 으로 `--i`(0~9, 겹치는 칸이 오가는 차례), `--drop`(떨어지는 차례), `--cx`, `--cy`(판의 가운데에서 그 칸까지의 칸 수)를 갖는다. `--s` 는 S 만 쓰는 칸(`fill-opacity 0.45`), `--x` 는 M 과 S 가 겹치는 칸(`0.72`), 표시 없는 칸은 M 의 칸(1)이다. 모양은 `layout.js` 의 `markRows` 와 같다.
- 글자 칸 5개는 `g` 이다. 안에 `rect.netmap__box`, `path.netmap__rings`, `g.netmap__icon`, `text.netmap__label`, `text.netmap__sub` 가 있다. 회사 칸의 한글 이름은 `display="none"` 이고 영어 이름에 `netmap__sub--solo` 가 붙는다.
- HTML 에 적힌 순서: `defs`(`pattern#netmap-dots`) → `rect.netmap__grid` → `g.netmap__cells` → `circle.netmap__ripple` 2개(`--late`) → `line.netmap__link` 4개 → `circle.netmap__pulse` 8개 → 앱 칸 4개 → 회사 칸 → `text.netmap__found`(`display="none"`).
- 물결 2개는 중심 (292, 172), 반지름 52 다. 선 4개는 (292, 172) 에서 (52, 52), (532, 52), (52, 292), (532, 292) 로 간다. 빛은 선마다 2개이고 `--dx` ±240px, `--dy` ±120px 를 inline 으로 갖는다 (`--b`, `--c`, `--d`, `--late`).
- `(max-width: 767.98px)` 에서는 앱 칸의 `.netmap__sub` 를 숨기고 `.netmap__label` 을 14px 내린다. 카드에는 바탕, 테두리, 그림자가 없다. 테두리를 넣지 않는다.

### main.js 가 실행 중에 넣는 것

| 넣는 것 | 묶음 | 자리와 내용 |
| --- | --- | --- |
| `g.netmap__mark` | '점 표시' | SVG 의 맨 끝. `rect.netmap__mark-back`, `mask#netmap-mark-holes`(`g.netmap__stamps` > `g.netmap__lift[data-at]` > `rect` `--i` 0~14; `g.netmap__mark-sides--hole`), `g.netmap__show` > `g.netmap__film` > `image` 5장(584 × 344, 네 앱 + 첫 장), `g.netmap__mark-sides--shade`, `g.netmap__fx` > `g.netmap__m` > `g.netmap__lift` > `rect` `--j` |
| `g.netmap__peek` | '창문' | `.netmap__cells` 바로 뒤. `g.netmap__peek-win[data-at]` > `svg` > `g` 가 빈 칸마다 하나. `g.netmap__peek-wide` > `clipPath#netmap-peek-holes`, `g.netmap__peek-big`, `g.netmap__peek-line` |
| `rect.netmap__seat` 5개 | '자리 바꾸기' | 첫 앱 칸 앞. 칸이 떠난 자리에 보이는 빈 칸 |
| `g.netmap__mover[data-seat]` 5개 | '자리 바꾸기' | 글자 칸을 하나씩 감싼다. `style.transform` 으로 자리를 옮긴다. '기둥' 묶음이 솟는 동안 `.is-up` 을 붙인다 |
| `g.netmap__side.netmap__side--right`, `--bottom` | '기둥' | 빈 칸의 것은 `.netmap__cells` 맨 앞에, 글자 칸의 것은 `.netmap__mover` 맨 앞에 넣는다. 안에 `rect.netmap__side-blue`, `rect.netmap__side-shade` |
| `rect.netmap__pad` 10개 | '기둥' | `.netmap__cells` 맨 앞. 빈 칸 밑에 까는 바탕색 네모 |
| 옆면 (마우스를 올렸을 때) | '기둥' | `.netmap__mark-sides--hole` 과 `--shade` 에 15칸분씩 |

- `data-at` 은 `'가로 번호,세로 번호'` 다. '기둥' 묶음이 이 값으로 같이 올릴 것(`tops`)을 찾는다. `data-seat`: 0 왼쪽 위, 1 오른쪽 위, 2 왼쪽 아래, 3 오른쪽 아래, 4 한가운데. '기둥' 묶음의 `SEATS`(`'0,0', '4,0', '0,2', '4,2', '2,1'`)와 CSS 의 `[data-seat="n"]` 규칙이 같은 차례를 쓴다. '점 표시' 묶음의 `order` 는 M 을 쓰는 차례다. `markRows` 를 바꾸면 같이 바꾼다.
- '자리 바꾸기' 묶음의 이동: 오가기(`EDGES`, 1200ms 가로, 850ms 세로), 숨었다 나오기(`hop` 1000ms, 둘째는 160ms 늦게), 돌기(`RING`, 1100ms), 가운데와 귀퉁이 오가기(1000ms). 쉬는 동안은 600ms 마다 다시 본다.
- 평소의 물결은 2027-01-03 에 껐다 (`EVERYDAY = false`). 아래 줄은 켰을 때의 값이고, 높이는 그날 절반으로 낮췄다 (`single` 4.5~6, `wave` 5.5). 마우스를 올렸을 때의 점 물결은 같은 `play()` 를 높이 12 로 쓴다 (이것도 꺼져 있다).
- '기둥' 묶음의 솟기: `single` 은 1600~2800ms 마다 한 칸(높이 9~12, 솟기 800ms, 머묾 150~550ms, 꺼짐 1000ms). `wave` 는 가로줄(칸 사이 140ms), 세로줄(200ms), 파도(대각선 120ms, 좌우 150ms, 위아래 220ms)를 차례로 한다 (높이 11, 솟기 850ms, 꺼짐 1050ms, 다음 물결은 200~600ms 뒤). 솟은 칸이 2개를 넘으면 쉰다.
- '점 표시', '창문', '자리 바꾸기', '기둥' 묶음은 `.netmap:hover` 또는 `.is-show` 인 동안과 탭이 가려진 동안 쉰다. 모두 `prefers-reduced-motion: no-preference` 에서만 돈다.
- 주의: '기둥' 묶음은 실행되자마자 `.netmap__cells` 맨 앞에 옆면과 받침 30개를 넣는다. 그래서 빈 칸을 `nth-child` 로 고르면 맞지 않는다. 칸마다 다른 값은 HTML 의 inline 값으로 준다.
- 주의: '자리 바꾸기' 묶음이 글자 칸을 `.netmap__mover` 안으로 옮겨 붙인다. 옮겨 붙은 요소는 CSS animation 이 처음부터 다시 돈다. 그래서 그 직전에 `.is-set` 으로 `cell-drop` 을 뗀다.

### `@keyframes` 와 쓰는 규칙

모두 `@media (prefers-reduced-motion: no-preference)` 안에서 건다.

| keyframes | 쓰는 규칙 | 길이, 기다림 |
| --- | --- | --- |
| `cell-drop` | `.netmap__hub`, `.netmap__node`, `.netmap__cell` (인사말의 `.greeting-cell` 도 쓴다) | 1.3s, `0.15s + --drop × 110ms`, `both`. 보는 사람 쪽에서 떨어진다: `--tx`, `--ty` 만큼 떨어진 자리에서 `--from` 배로 옅게 나타나 0.96 까지 줄었다가 제 크기가 된다. `.netmap.is-set` 이 붙으면 `animation: none` |
| `netmap-mix` | `.netmap__cell--x` (cell-drop 과 함께. `.is-set` 뒤에는 혼자) | 2.6s ease-in-out, `--i × 0.3s`, infinite |
| `netmap-draw` | `.netmap__link` (`stroke-dasharray: 269`) | 0.6s ease-out, 2.6s |
| `netmap-fade` | `.netmap__found` | 0.5s ease-out, 1.8s |
| `netmap-ripple` | `.netmap__ripple` | 3.2s ease-out infinite. `--late` 는 1.6s |
| `netmap-pulse` | `.netmap__pulse` | 2.6s linear infinite. 기다림 1.5s, `--b` 1.7s, `--c` 1.9s, `--d` 2.1s. `--late` 는 각각 2.8s, 3s, 3.2s, 3.4s |
| `netmap-hit` | `.netmap__node .netmap__box`, `.netmap [data-seat="0~3"] .netmap__box` | 1.3s ease-out infinite. 2.6s, 2.8s, 3s, 3.2s. `data-seat="4"` 는 `animation: none` |
| `dot-breathe` | `.netmap__grid` (`.biz-card::after` 와 함께 쓴다) | 5s ease-in-out infinite |
| `netmap-stamp` | `.netmap:hover .netmap__stamps rect`, `.netmap.is-show …` | 0.32s `var(--drop-ease)`, `--i × 26ms`, `both`. `scale(2.4)` 에서 제 크기로 |
| `netmap-show` | `… .netmap__fx` | 0.01s linear, 0.7s |
| `netmap-film` | `… .netmap__film` | 16s, 0.7s, infinite. 한 장 3.7s + 넘김 0.3s, 한 장에 −584px. main.js 의 `FRAME`(4000)과 같아야 한다 |
| `netmap-m` | `… .netmap__m rect` | 4s, `0.7s + --j × 70ms`, infinite |
| `netmap-pop` | 지금은 쓰지 않는다 (되돌릴 때를 위해 둔다) | — |

- 떨어지는 값은 두 겹이다. CSS 의 기본값: `--drop`, `--cx`, `--cy` 는 글자 칸은 CSS 에(`.netmap__node` 0, `--b` 4, `.netmap__hub` 7, `--c` 10, `--d` 14), 빈 칸은 HTML 의 inline 값에 있다. `--pitch`, `--from` 은 `.netmap` 과 `.greeting-pic` 에 있다. 그 위에 main.js 의 '칸 떨어뜨리기' 묶음이 `--tx`, `--ty`, `--from`, `--drop` 을 inline 으로 덮어쓴다: 칸 15개가 처음에 화면 전체를 덮고, 차례와 처음 자리는 무작위다. `--drop-ease` 는 `:root` 에 있다.
- 떨어지는 동안(3100ms) `.hero-visual.is-dropping` 이 판을 머리글 위로 올리고(`z-index: 60`) 마우스를 받지 않게 한다. 커진 칸이 가로 스크롤을 만들지 않게 `main { overflow-x: clip }` 이 있다 ("── 구획 공통 ──").
- 마우스 규칙은 `@media (hover: hover) and (prefers-reduced-motion: no-preference)` 의 `.netmap:hover …` 에 있다. 휴대폰 규칙은 바로 아래 `.netmap.is-show …` 에 있다. 두 묶음은 값이 같아야 한다. 두 묶음 모두 `.netmap > :not(.netmap__mark)` 를 `visibility: hidden` 으로, `.netmap__mark` 를 `visible` 로 바꾼다.
- 카드의 빈 칸이 다시 떨어질 때: '창문' 묶음의 `map.peekFall(c, r)` 이 그 창문에 나올 그림을 정한다. 떨어지는 묶음(`g` > 칸의 복사본 + `g.netmap__peek.netmap__peek--fall` > `svg` > `g`)에 그 그림이 흐리게 실리고, 닿으면 `peek.land()` 가 창문에 같은 그림을 0.7~1.4초 보였다가 0.9초에 끈다. 글자 칸은 전처럼 복사본만 떨어진다. 창문마다 `win.free`, `win.run` 이 있다.
- 카드의 동심원(`.netmap__ripple`), X자 선(`.netmap__link`), 선의 빛(`.netmap__pulse`), 번쩍임(`netmap-hit`)은 2027-01-03 에 숨겼다: style.css 의 `@keyframes netmap-ripple` 바로 위 묶음. HTML 과 규칙은 그대로 있다.
- 카드의 글자 칸 다섯 개는 열다섯 자리 어디로나 옮겨 다닌다 (2027-01-03 부터. 전에는 귀퉁이 넷과 한가운데뿐이었다). '자리 바꾸기' 묶음: `SEATS` 15곳(번호 = 세로 × 5 + 가로), 다 앉은 뒤 0.9초에 `scatter()` 로 흩어지고 3~5.5초마다 `move()`(오가기, 숨었다 나오기, 미끄러지기, 바꿔 나오기). 자리는 `.netmap__mover` 의 `data-seat`(0~14)와 `data-at`('가로,세로')에 적는다. '창문'의 `pass()`, '기둥'의 `moverAt()`/`spotAt()`/`anyAt()`, '칸 떨어뜨리기'의 `itemAt()` 이 `data-at` 을 본다. 글자 칸의 처음 자리 밑에는 빈 칸 `rect.netmap__cell.netmap__cell--under` 다섯 개가 깔려 있다 (창문 묶음 바로 앞의 묶음이 만든다. `.is-set` 뒤에 보인다). 그래서 빈 칸, 창문, 기둥 자리는 모두 15개다. `.netmap__seat` 는 이제 만들지 않는다 (규칙은 남아 있다).
- 글자 칸의 처음 자리도 무작위다 (2027-01-03). '칸 떨어뜨리기' 앞의 '처음 자리 섞기' 묶음이 다섯 자리를 골라 글자 칸의 `data-start`('가로,세로')에 적고, 문서의 자리에서 그 자리까지를 칸의 CSS `translate` 로 준다. 그 자리에 있던 빈 칸 `rect.netmap__cell` 은 글자 칸이 비운 자리로 `x`, `y` 를 바꾼다. `heroItems`, 밑의 빈 칸(`--under`), 자리 바꾸기의 첫 `seatAt()`(이때 `translate` 를 지운다), 기둥의 `anyAt()` 이 `data-start` 를 본다. `translate` 를 모르는 브라우저는 문서의 자리에 나온다.
- 언어 칸 둘(머리글 `.lang-pick`, 바닥글 `.footer-translate-pick`)의 펼친 목록: `style.css` 끝의 `@supports (appearance: base-select)` 묶음이 목록(`::picker(select)`)을 직접 그린다. 너비는 칸과 같고(`anchor-size(width)`) 칸에서 4px 떨어져 놓인다. 높이는 브라우저가 남은 화면에 맞춘다. Chrome·Edge 135 부터(안드로이드 포함). 그 밖에는 브라우저가 그린다. 바닥글 칸은 이 묶음 안에서 너비 `9.75rem`.
- 스크롤 막대: `html { overflow-y: auto; } body { overflow-y: clip; }` (style.css 의 body 규칙 바로 앞). 떨어지는 칸이 문서 아래로 넘쳐 문서 높이가 늘었다 줄던 것을 막는다. 화면 스크롤을 body 의 overflow 로 잠그면 안 된다 (html 에 값이 있어서 옮겨 가지 않는다).
- 첫 화면의 점 무늬: '칸 떨어뜨리기' 바로 앞의 묶음이 `.hero` 의 첫 자식으로 `div.hero-dots` 를 넣고 `.hero.has-dots` 를 붙인다. 녹색(`--hero-dot`: 밝은 화면 `#169c52`, 어두운 화면 `#3ddc84`), 지름 0.7px 쯤(보일락 말락), 16px 간격. 넓고 부드러운 띠 모양의 mask(구역의 세 배 크기, `--wave-angle`)를 씌우고 14~22초에 걸쳐 아주 천천히 켰다 끈다 (`opacity` 0 → 0.8 → 0, 그 사이 mask 자리 72% ↔ 28% 로 천천히 흐른다. 여덟 방향, 1.2~3.6초 쉰다). 전에는 지름 1.7px, 24px 간격, 좁은 띠가 3.2~5.8초에 지나갔다. 평소 `opacity: 0`. 움직임 줄이기에는 `.is-still`(옅게 가만히). `.hero-text`, `.hero-visual` 은 `position: relative` (z-index 없음). 카드의 `.netmap__dot` 은 숨긴다.
- 떨어지는 칸의 투명도: 40% 까지 0.1, 62% 에 0.28, 80% 에 1 (밑의 글이 읽혀야 한다). `cell-drop` 과 main.js 의 `fall()` 이 같은 값을 쓴다: 바꾸면 둘 다 바꾼다.
- `autoShow` 의 8400ms 는 점이 찍히는 0.7s 와 그림 두 장(3.7s + 0.3s + 3.7s)이다. CSS 의 시간을 바꾸면 이 값도 바꾼다.
- 카드의 색 변수(`--card-dot`, `--card-cell`, `--card-hit`, `--aqua`, `--spark`)는 `.netmap` 에 있다. 어두운 화면 값은 그 아래 두 묶음에 있다.

## 6. 화면에 들어올 때 나타나는 효과

- 바깥 상자에 `.reveal-on` 을, 움직일 것에 `.reveal` 과 방향(`.reveal-left` −32px, `.reveal-up` +24px, `.reveal-down` `--reveal-y`, 기본 −24px)을 붙인다. 기다림은 inline `--reveal-delay` 다.
- main.js 의 '나타나기' 묶음이 `.reveal-on` 이 15% 보이면 `.is-in` 을 붙이고 관찰을 끝낸다. `IntersectionObserver` 가 없으면 바로 붙인다. `show(el)` 은 `.is-in` 을 붙이기 바로 앞에 그 요소에서 `reveal-in` 이벤트(위로 올라간다)를 낸다.
- CSS 는 `.js .reveal-on .reveal`(opacity 0, transition 1.2s `var(--ease)`)과 `.js .reveal-on.is-in .reveal` 이다. `<html>` 의 `js` 클래스와 `prefers-reduced-motion: no-preference` 가 있어야 숨는다.
- 다시 보기: 같은 페이지의 `a[href*="#"]` 를 누르고 그 대상이 `<section>` 이면 `replay(section)` 이 돈다. `.reveal-reset` 을 붙이고(`transition: none`) `.is-in` 을 뗀 뒤 다시 관찰한다.
- `.reveal-on` + `.is-in` 만 쓰는 것도 있다: `.greeting-cell`(cell-drop), 바닥글 `li.reveal-on` 안의 `.mark-dot`(mark-drop), `.timeline-wrap` 의 점과 길.

| 쓰는 곳 | `.reveal-on` | `.reveal` 과 기다림 |
| --- | --- | --- |
| 첫 화면 `#about` | `.about-intro` | 안쪽 `div.reveal.reveal-down` 0.2s |
| | `dl.about-goals` | `div.reveal.reveal-down` 0.10s, 0.22s, 0.34s |
| | `ol.about-rules` | `li.reveal.reveal-left` `--i` 0~2, 0.20s, 0.45s, 0.70s. 넓은 화면에서는 0.15s 로 덮고 3.2s 동안 부채처럼 펼친다 (`(min-width: 768px) and (prefers-reduced-motion: no-preference)`) |
| 첫 화면 `#greeting` | `.greeting-slot` | `figcaption.reveal.reveal-up` 1.2s, `.greeting-text.reveal.reveal-up` 0.3s (둘 다 0.6s 동안 나타난다: style.css 의 `.js .reveal-on .greeting-text.reveal` 규칙), `.greeting-cell`(cell-drop) |
| 첫 화면 `#history` | `.timeline-wrap` | `.timeline-item.reveal.reveal-down`. 기다림은 `--n` 또는 `--f` 로 CSS 가 계산한다 |
| APP 목록 | `.biz-head`, 카드의 `li` | `div.reveal.reveal-up`; `article.biz-card.reveal.reveal-left` 0.2s, 0.5s, 0.8s, 1.1s (좁은 화면은 0.1s) |
| 게시판 | `.board-head` 를 감싼 `div` | `.board-head.reveal.reveal-up` |
| 앱 소개 | `.app-hero` | `.app-hero-text.reveal.reveal-up` |
| 바닥글 (모든 페이지) | 회사 표시의 `li` | `.mark-dot` |
| 자주 묻는 질문, 처리방침, 약관 | 본문에는 없다 | — |

## 7. 인사말의 그림

```
.greeting-slot.reveal-on
  .greeting
    figure.greeting-who
      span.greeting-pic.has-cells      ← main.js 의 '그림 칸' 묶음이 만든다
        img (400 × 400, loading="lazy")
        span.greeting-cell × 15        ← --d 0~14
      figcaption.reveal.reveal-up      (.greeting-name, .greeting-role)
    .greeting-text.reveal.reveal-up    (h3.sr-only, p.greeting-quote, p …)
```

- 그림은 가로 3칸, 세로 5칸으로 보인다. 칸 8, 틈 1.2 (칸에서 칸까지 9.2), 그림 자리 26.4 × 44.8 이다.
- 스크립트가 없을 때: `.greeting-who img` 에 `aspect-ratio: 26.4 / 44.8`, `object-fit: cover` 와 15칸 `mask`(data URI SVG, `-webkit-mask` 와 `mask` 두 줄)가 걸린다.
- 스크립트가 있을 때: `img` 는 `visibility: hidden` 이 되고 칸 15개가 같은 그림의 제 부분을 바탕으로 깐다. 칸의 크기는 `width: 30.303%`, `height: 17.857%`, `background-size: 560% 560%` 다.
- 떨어지는 규칙: `.js .reveal-on .greeting-cell { opacity: 0 }`, `.js .reveal-on.is-in .greeting-cell { animation: cell-drop 0.8s calc(0.15s + var(--d, 0) * 50ms) both }` (main.js 의 `PIC_STEP` 50, `PIC_LENGTH` 800 과 같아야 한다. 처음에는 1.3s, 90ms). `.is-in` 이 붙기 바로 앞에 '칸 떨어뜨리기' 묶음이 `--tx`, `--ty`, `--from`, `--d` 를 화면에 맞춰 넣는다.
- 칸의 수와 크기는 여러 곳에 있다: CSS 의 `mask` 두 줄, CSS 의 `.greeting-cell` 과 `.greeting-pic` 의 `--pitch`, main.js 의 '그림 칸' 묶음의 상수, '칸 떨어뜨리기' 묶음에 적힌 수. 하나를 바꾸면 모두 바꾼다.
- `.greeting` 은 `176px` 과 나머지의 두 단이다. `.greeting-slot + .greeting-slot` 에 구분선이 있다. 휴대폰(`(max-width: 767.98px)`): `.greeting` 은 한 단(`gap: 16px`)이 된다. `.greeting-who` 는 `grid-template-columns: 88px minmax(0, 1fr)` 로 작은 그림과 이름을 한 줄에 둔다.

## 8. 회사 표시

`markSvg(className)` 이 만든다. `viewBox="0 0 48 28"` 이고 점은 8 × 8, 10 마다 하나다.

- `markRows` = `'MSSSM'`, `'MXSXM'`, `'MSXSM'`. `M` 은 M 만 쓰는 점, `S` 는 S 만 쓰는 점, `X` 는 겹치는 점, `.` 는 빈 칸이다.
- 구조: `<g fill="currentColor">` 바로 아래에 M 의 `rect`, `<g opacity="0.45">` 안에 S 의 `rect`, `<g>` 안에 X 의 `rect.mark-mix`. 모든 점에 `class="mark-dot"` 과 inline `--d`(떨어지는 차례. `drops` 배열이 무작위로 섞는다), `--cx`, `--cy`(표시의 가운데에서 그 점까지의 칸 수)가 있다.
- 그 뒤에 `g.mark-show[clip-path]` > `g.mark-film` 이 있다. 그림 띠는 48 × 28 칸 9개다 (네 앱 두 벌 + 첫 칸). `clipPath` 의 id 는 `mark-holes-<part>-<번호>` 다.
- main.js 의 '점 표시' 묶음은 이 구조(`g[fill]`, 부모의 `opacity` 속성, `rect` 의 x·y)를 읽는다. 구조를 바꾸면 '점 표시' 묶음도 본다.

| 나오는 곳 | 만드는 곳 | 크기와 색 |
| --- | --- | --- |
| 머리글 `a.brand` > `svg.brand-mark` | `headerHtml` | 41 × 24px, `var(--accent)` |
| 바닥글 `li.reveal-on` > `a.footer-social-item.is-home` > `svg` | `footerHtml` 의 `homeItem` | 31 × 18px, 흑백(`--ink-soft`) |
| 첫 화면 회사 칸의 `g.netmap__icon` | HTML 에 손으로 적은 `rect` 15개 (5 × 5, 6.5 마다) | 흰색, opacity 1, 0.5, 0.75 |
| 첫 화면 카드의 점 15개 | main.js 의 '점 표시' 묶음 | 104 × 104 칸 |
| 파비콘 `assets/mark.svg` | 파일 | `viewBox="0 -10 48 48"` |
| 404 의 숫자 `svg.notfound-no` | `404.html` | 같은 네모 점으로 그린 숫자 |

| 클래스 | keyframes | 규칙 |
| --- | --- | --- |
| `.mark-dot` | `mark-drop` | `.js .mark-dot`: 0.9s `var(--drop-ease)`, `0.2s + --d × 70ms`, `both`. `--cx`, `--cy` 의 625% 만큼 벌어진 자리에서 `scale(6)` 으로 나타나 제자리로 모인다. `.js .reveal-on:not(.is-in) .mark-dot` 는 `animation: none; fill-opacity: 0` |
| `.mark-mix` | `mark-mix` | 2.6s ease-in-out infinite. `--mix-delay` 는 `nth-child(2)` 0.3s, `nth-child(3)` 0.6s. 움직임이 없을 때는 `opacity: 0.72` |
| `.mark-show`, `.mark-film` | `mark-film` | `(hover: hover) and (prefers-reduced-motion: no-preference)`: `.brand` 와 `.footer-social-item.is-home` 에 마우스나 초점이 오면 보이고 14s 에 −384px 를 민다 |
| 같은 것 (휴대폰) | `mark-auto`, `mark-film-auto` | `(max-width: 767.98px) and (prefers-reduced-motion: no-preference)`: 21s 마다 저절로. −336px. 바닥글의 것은 `grayscale(1)` |

그림 띠의 칸 수를 바꾸면 `mark-film` 의 거리(칸 수 × 48)와 `mark-film-auto` 의 거리((칸 수 − 1) × 48)도 바꾼다. `mark-auto` 와 `mark-film-auto` 의 길이(21s)는 같아야 한다.

## 9. 게시판 (`assets/board.js`)

한 개의 IIFE 다. `#board[data-board]` 안에 화면을 그린다. 주소로 화면을 고른다: 목록(`./`), 글 보기(`?id=12`), 글쓰기(`?write=1`). 맨 아래 `start()` 가 고른다. DB 는 Supabase 의 RPC 함수만 부른다 (`rpc(name, args)`). 주소와 공개용 키는 파일 맨 위에 있다.

| 부분 | 주석 제목과 함수 | 부르는 RPC |
| --- | --- | --- |
| 글자 표 | `text` (언어별) | — |
| 도구 | `el`, `show`, `closePanel`, `forgetPanels`, `field`, `setError`, `statusLine`, `badge`, `formatDate` | — |
| 미리 그려 두기 (번역) | `aheadStart`, `aheadEnd`, `aheadTrack`, `aheadDo`, `ahead`. `board:translate` 를 듣고 `board:ahead` 로 알린다. 한 번에 6개까지 읽는다 | `board_read` 등 |
| 목록 | `listItem`(줄, 그 자리에서 펼침: `reveal`, `make`, `toggle`, `prepare`), `noticeItem`, `postSource`, `showList` > `draw`. `PAGE_SIZE 10`. 끝까지 내리면 다음 묶음을 부른다. "더 보기" 단추도 있다 | `board_list`, `board_search` |
| 제목 옆 숫자 | `numMark`, `setNum`, `askNum` | `board_comment_counts` |
| 글 보기 | `showPost`, `drawPost`, `showLocked`, `copyLinkButton`, `backLink` | `board_read`, `board_read_session` |
| 관리자 | `setAdminToken`, `adminLine`, `adminLoginForm`, `adminMessage`, `adminExpired`, `refresh`, `answerForm` | `board_admin_login`, `board_admin_logout`, `board_answer_session` |
| 작은 칸 | `openMini`, `miniClosed`, `smallPassword` (댓글 지우기, 글 지우기, 비밀글 열기, 관리자 로그인이 함께 쓴다) | — |
| 글 지우기 | `deleteBox` | `board_delete`, `board_delete_session` |
| 신고 | `reportedList`, `markReported`, `reportKey`, `reportButton`, `reportForm`, `drawReports` | `board_report`, `board_report_list`, `board_report_done` |
| 댓글 (커뮤니티) | `commentsBox` > `commentItem`, `load`, `fitBody`; `face`, `setFace` | `board_comment_list`, `board_comment_write`, `board_comment_delete`, `board_comment_delete_session` |
| 글쓰기, 글 고치기 | `showWrite(editing)` | `board_write`, `board_edit`, `board_edit_session`, `board_notice_write` |

- 저장: `sessionStorage` 의 `msong34.boardAdmin`(관리자 표), `msong34.boardReported`(이 탭에서 신고한 것).
- 방문자가 쓴 글에는 `.board-words.notranslate` 가 붙는다. main.js 의 '번역' 묶음의 "자동 번역" 단추가 이것을 뗀다.
- CSS 는 "── 게시판 (커뮤니티, 문의) ──" 에 있다. 묶음 이름: `.board-page`, `.board-head`, `.board-lead`, `.board-bar`, `.board-search`, `.board-count`, `.board-list`, `.board-item-*`, `.board-notice*`, `.board-open*`, `.board-post*`, `.board-answer*`, `.board-admin*`, `.board-inline*`, `.board-mini*`, `.board-lock`, `.board-delete`, `.board-report*`, `.board-reports*`, `.board-comment*`, `.board-comments*`, `.board-more`, `.board-empty`, `.board-text-btn`, `.board-back`. 입력 칸은 `.field*`, `.form-grid`, `.form-note`, `.form-status`, 상태 표시는 `.badge`, `.badge-done`, `.badge-wait` 다.
- 파일의 끝쪽에 따로 있는 것: `.board-translate`, `.board-translate.is-floating`, `.board-item-head`, `.board-item-num`, `.board-cover`(바닥글 절 안). 목록의 줄은 `board-flow-down` 으로 나타난다 (0.6s, `--i × 0.05s`. 펼친 글 `.board-open` 은 0.3s).

## 10. `assets/style.css`

| 차례 | 주석 제목 또는 첫 선택자 | 내용 |
| --- | --- | --- |
| 1 | `:root` | 색 변수, `--wrap 1120px`, `--pad 24px`, `--header-h 68px`, `--page-top`, `--radius 4px`, `--radius-card 8px`, `--ease`, `--drop-ease`, `--font` |
| 2 | "어두운 화면" 두 묶음 | 12절 |
| 3 | `html`, `body`, `a`, `:focus-visible`, `.wrap`, `.fill`, `.skip` | 기본, 채울 곳 표시, 본문 바로가기 |
| 4 | "── 글 링크 ──" (위의 `a` 와 `:focus-visible` 사이에 있다) | 글 속 링크의 모양. 자리를 새로 만들면 `:is(…)` 목록에 더한다 |
| 5 | "── 머리글 ──" | `.site-header`, `.brand`, 회사 표시, `.site-nav`, `.lang-pick`, `.theme-toggle`, `.nav-toggle` |
| 6 | "── 첫 화면 ──" | `.hero*`, `.hero-visual`, `.netmap*` 와 그 keyframes |
| 7 | "── 버튼 ──" | `.btn`, `.btn-primary`, `.btn-line` |
| 8 | "── 번역 안내 띠 ──", "── 쿠키 띠 ──", "── 맨 위로 가는 단추 ──" | `.translate-bar`, `.consent-bar`, `.to-top` (main.js 가 만든다) |
| 9 | "── 404 페이지 ──", "── 글만 있는 페이지 ──" | `.only-en`, `.only-ko`, `.notfound*`, `.doc` |
| 10 | "── 앱 소개 페이지 ──" | `.app-*` |
| 11 | "── 자주 묻는 질문 ──" | `.faq-*` |
| 12 | "── 구획 공통 ──" | `main { overflow-x: clip }`, `.block`, `.block-row`, `.block-body`, `.block-line`, `.about-*`, `.greeting-*`, `.phrase` |
| 13 | "사업분야 — 네 사업영역 카드" | `.biz-*`, `dot-breathe`, `.biz-marquee` |
| 14 | "화면에 들어올 때 옆에서 … 밀려 들어온다" | `.reveal-on`, `.reveal*`, `.sr-only` |
| 15 | "연혁 — 첫 화면의 마지막 구획 (#history)" | `.timeline*` |
| 16 | "── 게시판 (커뮤니티, 문의) ──" | `.board-*`, 단추, 입력 양식 |
| 17 | "── 바닥글 ──" | `.site-footer`, `.footer-*`, Google 번역이 넣는 것 숨기기 |
| 18 | "── 좁은 화면 ──" | 아래 세 묶음이 차례로 있다 |
| 19 | "── 글 링크와 같은 모양을 쓰는 곳 ──" | 색 규칙보다 뒤에 와야 해서 끝에 있다 |
| 20 | `.board-translate`, `#history[hidden]`, `.board-item-num`, `.board-translate.is-floating` | 나중에 더한 것 |
| 21 | "기본 규칙 (docs/web-page-rules.md)", "언어 목록" | 입력 칸 16px, 누르는 곳 24px, `select` 의 스크롤 막대 감추기 |

쓰는 미디어 조건은 아래가 전부다. 폭의 경계는 `767.98px`, `1023.98px` 로 적는다 (까닭은 "── 좁은 화면 ──" 의 주석에 있다). main.js 도 `(max-width: 767.98px)` 을 쓴다 ('점 표시' 묶음의 `small`). CSS 의 값을 바꾸면 같이 바꾼다.

| 조건 | 쓰임 |
| --- | --- |
| `(max-width: 1023.98px)` | `.block-row` 한 단, `.hero-row` 간격, `.app-hero` 한 단 |
| `(min-width: 768px) and (max-width: 1023.98px)` | 태블릿: 메뉴 간격, 카드 2 × 2, 바닥글 줄 |
| `(max-width: 767.98px)` | 휴대폰: `--pad 16px`, `--header-h 64px`, 접는 메뉴, 한 단 배치 |
| `(min-width: 768px)` | `.theme-toggle-label` 숨김, 로드맵의 길 그림 |
| `(min-width: 768px) and (max-width: 820.98px)` | 로드맵 글 상자 좁히기 |
| `(max-width: 560px)` | 띠, 맨 위로 단추, 게시판의 작은 화면 (5곳) |
| `(max-width: 767.98px), (pointer: coarse)` | 입력 칸 글자 16px |
| `(hover: hover) and (prefers-reduced-motion: no-preference)` | 회사 표시와 카드의 마우스 효과 |
| `(hover: hover) and (pointer: fine) and (min-width: 768px) and (prefers-reduced-motion: no-preference)` | `.biz-marquee` (main.js 의 '흐르는 줄' 묶음의 `flows` 와 같다) |
| `(max-width: 767.98px) and (prefers-reduced-motion: no-preference)` | 회사 표시가 저절로 바뀐다 |
| `(min-width: 768px) and (prefers-reduced-motion: no-preference)` | `.about-rules` 펼침, 로드맵의 길 그리기 |
| `(prefers-reduced-motion: no-preference)` | 모든 움직임 (17곳) |
| `(prefers-reduced-motion: reduce)` | `scroll-behavior: auto`, `.to-top` |
| `(prefers-color-scheme: dark)` | 2곳 (12절) |
| `print` | 띠와 단추 숨김 (3곳) |

## 11. 바닥글

```
footer.site-footer > .wrap
  nav.footer-links
    .footer-col × 4   (h2.footer-head + ul)   회사 / APP / 게시판 / 연락처
  .footer-about       (showAbout 이 true 일 때만: p.footer-name, dl.footer-facts)
  .footer-bar
    .footer-langs     button.footer-lang.footer-translate[data-target], select.footer-translate-pick[hidden],
                      span.footer-translate-note[hidden], span#translate-box.footer-translate-box
    ul.footer-social  li.reveal-on > a.footer-social-item.is-home (회사 표시), li > .footer-social-item × 5
    p.footer-copy     span.footer-reg, span.footer-rights (#year)
```

- 앱 이름 옆의 "준비 중" 표시는 `span.footer-tag` 다. 지금 페이지의 링크에는 `aria-current="page"` 가 붙는다. 저작권 연도는 2026 으로 고정이다.
- `.footer-bar` 는 grid 다: `grid-template-columns: var(--icons-col, minmax(0, 1fr)) auto minmax(0, 2fr)`, `gap: 16px`. 위의 선은 `.footer-bar::before` 가 화면 끝까지 긋는다.
- main.js 의 '아이콘 줄' 묶음이 `--icons-col` 을 넣는다. 값은 둘째 묶음(APP)의 왼쪽 끝에서 `.footer-bar` 의 왼쪽 끝을 뺀 뒤 16 을 뺀 것이다. 둘째 묶음이 다음 줄로 내려갔거나 값이 60 보다 작으면 지운다. `ResizeObserver` 로 다시 잰다. 코드의 16 은 CSS 의 `gap: 16px` 과 같아야 한다.
- 태블릿 폭에서는 `auto minmax(0, 1fr) auto` 로, 휴대폰에서는 한 단으로 바뀐다. 그 폭의 규칙은 `--icons-col` 을 읽지 않는다.

## 12. 그 밖의 것

### 언어 (`assets/lang.js`)

- 영어 페이지에서만 읽는다. `data-ko` 가 한국어판 경로다. 한국어 페이지는 어디로도 보내지 않는다.
- 차례: `localStorage.translateTo` 가 있고 `off` 가 아니면 보내지 않는다. 그다음 `localStorage.lang` 이 있으면 그 값을, 없으면 브라우저의 첫 언어를 본다. 한국어면 `location.replace(ko + search + hash)` 로 보낸다.
- `localStorage` 의 값: `lang`('언어 기억', '번역'), `translateTo`('번역' 묶음), `translateBar`('번역' 묶음), `theme`('밝게·어둡게' 묶음), `analytics`('통계' 묶음).

### 어두운 화면

- 방문자가 고르면 `<html data-theme="dark">` 또는 `"light"` 가 붙는다. 고른 적이 없으면 기기 설정을 따른다. 화면을 그리기 전의 값은 각 HTML `<head>` 의 inline 스크립트가 넣는다. 단추는 main.js 의 '밝게·어둡게' 묶음이다.
- 같은 값을 두 번 적은 곳이 두 쌍 있다: `:root` 변수와 `.netmap` 변수. 쌍마다 `@media (prefers-color-scheme: dark) { :root:not([data-theme="light"]) … }` 와 `:root[data-theme="dark"] …` 가 있다. 색을 고치면 두 곳을 함께 고친다.

### 쿠키 띠와 방문 통계 (main.js 의 '통계' 묶음)

- 차례: 선택이 `off` 이거나 브라우저가 추적 거부 신호를 보내면 끈다. `on` 이면 센다. 시간대가 유럽이면 띠로 먼저 묻는다. 그 밖에는 세면서 띠로 알린다.
- `.consent-bar` > `p`(글과 `#cookies` 로 가는 "자세히" 링크), `button.consent-bar-yes`, `button.consent-bar-no`. `.translate-bar` 와 같이 뜨면 그 위에 놓인다. `[data-consent-reset]` 단추(개인정보 처리방침)는 선택을 지우고 띠를 다시 띄운다.

### 미리보기 서버 (`tools/serve.js`)

- `node tools/serve.js [폴더] [포트]`. 기본은 프로젝트 폴더와 5500 이다. `127.0.0.1` 에서만 열린다. `.vscode/tasks.json` 은 5500 을, `.claude/launch.json`(저장소에 올리지 않는 파일)은 8080 을 쓴다.
- `/` 로 끝나는 주소에는 `index.html` 을 붙인다. 없는 주소에는 `404.html` 을 보낸다. 점으로 시작하는 폴더는 내보내지 않는다. `Cache-Control: no-store` 다.

### `docs/`

| 파일 | 쓰임 |
| --- | --- |
| `owner-todo.md` | 대표만 할 수 있는 일의 목록. 끝낸 항목에는 `[끝]` 을 붙인다 |
| `web-page-rules.md` | 웹페이지 기본 규칙. 화면을 고친 뒤 "늘 먼저 보는 15가지"를 본다 |
| `webflow-design-reference.md` | 화면 스타일의 참조 기록 (글꼴, 색, 화면 구성, 움직임) |

### `supabase/`

Supabase 대시보드의 SQL Editor 에서 돌리는 파일이다. 저장소에서 자동으로 돌지 않는다.

| 파일 | 내용 | 돌리는 차례 |
| --- | --- | --- |
| `boards.sql` | 표 `board_posts`, `board_admins`. 함수 `board_list`, `board_search`, `board_read`, `board_write`, `board_delete`, `board_answer`, `board_is_admin` | 1 |
| `board_replies.sql` | 표 `board_comments`, `board_admin_secret`, `board_admin_tries`, `board_admin_sessions`. 댓글 함수, 관리자 로그인 함수, `…_session` 함수 | 2 |
| `board_edit_notice.sql` | `edited_at` 열, `board_edit`, `board_edit_session`, `board_notice_write`. `board_read`, `board_read_session` 을 다시 만든다 | 3. 앞의 두 파일을 다시 돌렸으면 이것도 다시 돌린다 |
| `board_comment_counts.sql` | `board_comment_counts` | 2 뒤 |
| `board_reports.sql` | 스팸 규칙(`board_link_count`, `board_write`, `board_comment_write`, `board_edit` 를 다시 만든다), 표 `board_reports`, `board_report`, `board_report_list`, `board_report_done` | 파일에 차례가 적혀 있지 않다. 다시 만드는 함수로 보아 3 뒤로 보인다 |
| `inquiries.sql` | 표 `inquiries` (쓰기만 되는 문의 저장). `board.js` 는 이 표를 쓰지 않는다. 지금 쓰이는지는 확인하지 못했다 | — |

### 두 곳을 같이 고쳐야 하는 것 (모음)

1. 영어 HTML 과 한국어 HTML. 그리고 모든 HTML 의 `?v=` 값과 `<head>` 의 inline 스크립트.
2. 어두운 화면 변수 두 쌍 (위).
3. `.netmap:hover` 규칙과 `.netmap.is-show` 규칙. 그리고 `autoShow` 의 8400ms, '칸 떨어뜨리기' 묶음의 `FRAME`(그림 한 장 4000ms).
4. 회사 표시의 모양: `markRows`, `assets/mark.svg`, 두 첫 화면의 `.netmap__cells` 와 회사 칸 그림, main.js 의 '점 표시' 묶음의 `order`, '창문' 묶음 `pictures` 의 마지막 그림.
5. 그림 띠 둘: 회사 표시는 `markPanels` 의 칸 수, `mark-film`(−384px), `mark-film-auto`(−336px), `mark-auto` 와 `mark-film-auto` 의 21s. 카드는 main.js 의 '점 표시' 묶음의 `W` 와 장 수, `netmap-film` 의 −584px 단계.
6. 카드의 자리: '자리 바꾸기' 묶음의 자리 차례, '기둥' 묶음의 `SEATS`, CSS 의 `[data-seat]`. 떨어지는 값(`--drop`, `--cx`, `--cy`)은 CSS(글자 칸)와 두 첫 화면의 inline 값(빈 칸)에 나뉘어 있다.
7. 인사말 그림의 칸: `mask` 두 줄, `.greeting-cell`, main.js 의 '그림 칸' 묶음의 상수, '칸 떨어뜨리기' 묶음에 적힌 수(3, 5, 26.4, 9.2, 8), `.greeting-pic` 의 `--pitch`. 카드도 같다: '칸 떨어뜨리기' 묶음의 5, 3, 584, 120, 104 와 `.netmap` 의 `--pitch`.
8. `.biz-marquee` 의 미디어 조건과 main.js 의 '흐르는 줄' 묶음의 `flows`. `.about-rules` 의 `gap: 16px` 과 펼침 계산의 `16px`.
9. 앱 그림의 `?v=`: `.biz-card-top::before` 와 `.app-art`. 카드 순서를 바꾸면 `nth-child(4n+…)` 네 줄도 바꾼다.
10. `showRoadmap` 과 `#history[hidden]`, `.app-note[hidden]`, 숨긴 `.faq-item`. `showNotice` 와 `sitemap.xml`.
11. `.footer-bar` 의 `gap: 16px` 과 main.js 의 '아이콘 줄' 묶음의 16.
12. 파동을 더하는 셈: main.js 의 '칸 떨어뜨리기' 묶음과 '기둥' 묶음에 `ease`, `swell`, `tame` 이 하나씩 있다. `drop-land` 와 `bump` 의 무작위 값(빠르기 120~230ms, 솟기 560~840ms, 꺼짐 820~1200ms, 때 ±60ms, 높이 ±15%)도 두 곳에 있다.
