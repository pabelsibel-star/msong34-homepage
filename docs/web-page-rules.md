# 웹페이지 기본 규칙

엠송삼사 홈페이지를 고칠 때마다 지키는 기본 규칙이다. 화면을 하나 고치면, 끝났다고 말하기 전에 이 문서의 "늘 먼저 보는 15가지"를 본다.

- 만든 날: 2027-01-02
- 만든 까닭: "원문 보기"를 누르면 페이지를 다시 읽으면서 화면이 맨 위로 올라갔다. 이런 기본 동작은 지시가 없어도 지켜야 한다.
- 조사 방법: 아래 출처의 페이지를 읽고 규칙을 우리말로 다시 적었다. 출처의 글을 옮겨 적지 않았다.
- 한계: "(확인 못 함)"이라고 적은 규칙은 출처에서 그 내용을 찾지 못했다. Material Design 사이트와 영국 ICO 의 쿠키 안내는 읽지 못했다. 법에 관한 규칙(쿠키 동의)은 법률 검토가 아니다.

주로 본 곳: W3C WCAG 2.2 와 WAI-ARIA 작성 방법(APG), web.dev, MDN, Nielsen Norman Group(NN/g), GOV.UK Design System, Baymard, Google 검색 센터, Apple HIG, OWASP.

## 늘 먼저 보는 15가지

작은 사이트에서 가장 자주 어기는 것들이다. 화면을 고친 뒤에 하나씩 본다.

1. 단추를 눌러도 보던 자리가 바뀌지 않는다. 페이지를 다시 읽어야 하면 스크롤 위치, 펼친 글, 더 불러온 글을 되살린다.
2. 펼친 글, 검색어, 쪽 번호는 주소에 남긴다. 새로 고침과 뒤로 가기에서 같은 화면이 나온다.
3. 글을 보고 목록으로 돌아오면 목록의 보던 자리가 나온다.
4. 붙어 있는 머리글이 글의 시작이나 초점이 간 칸을 가리지 않는다 (`scroll-padding-top`). 메뉴와 회사 표시를 눌러 구획의 위쪽이 머리글 바로 아래에 오는지 본다: 넓은 화면, 휴대폰 폭, 그리고 창을 반으로 줄인 폭(767.2px 같은 소수 폭)에서. 폭의 경계는 `767.98px`, `1023.98px` 로 적는다 (2027-01-03: `767px` 로 적어서 767.2px 에서 머리글이 두 줄이 되고 구획이 가려졌다).
5. 초점 표시를 없애지 않는다. `outline: none` 을 쓰면 다른 표시를 넣는다.
6. 누를 수 있는 것은 모두 키보드로도 된다. 펼치는 줄은 `aria-expanded` 를 가진다.
7. 그림에는 `width` 와 `height` 를 적는다. 늦게 오는 내용을 이미 보이는 내용 위에 끼워 넣지 않는다.
8. 누르면 바로 반응이 보인다. 올리기 단추는 두 번 눌러도 한 번만 보낸다.
9. 잘못이 있어도 쓴 글을 지우지 않는다. 오류 글은 그 칸 옆에, 무엇을 어떻게 고칠지 적는다.
10. 칸마다 이름표(`label`)가 있다. 칸 안의 흐린 글만으로 이름표를 대신하지 않는다. `autocomplete` 와 `type` 을 맞게 쓴다.
11. 입력 칸의 글자는 16px 이상이다 (iOS 가 화면을 키우지 않는다). 누르는 곳은 24×24px 이상이다.
12. 바뀐 결과("저장했습니다", "글이 없습니다", 오류)는 `role="status"` 나 `role="alert"` 안에 쓴다.
13. 너비 320px 에서 가로 스크롤이 없다. 떠 있는 단추가 작은 화면에서 내용을 가리지 않는다.
14. `lang` 이 맞다. `hreflang` 은 서로를 가리킨다. 언어 이름은 그 언어로 쓰고 국기는 쓰지 않는다. 회사와 제품 이름은 번역하지 않는다.
15. 어두운 화면에서도 글자 대비가 맞다. 화면이 잘못된 색으로 깜박이지 않는다. 움직임은 `prefers-reduced-motion` 을 따른다.

## 1. 상태와 이동

- 폼을 보내지 않는 `<button>` 에는 `type="button"` 을 쓴다. 폼 안의 단추는 기본이 보내기여서 페이지가 다시 읽힌다. [MDN button](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button)
- 고르는 칸이나 체크 칸의 값을 바꿨다고 미리 알리지 않고 이동하거나 보내지 않는다. [WCAG 3.2.2](https://www.w3.org/WAI/WCAG22/Understanding/on-input.html)
- 초점이 갔다고 화면이 바뀌지 않는다. [WCAG 3.2.1](https://www.w3.org/WAI/WCAG22/Understanding/on-focus.html)
- 이동은 `<a href>`, 상태를 바꾸는 일은 `<button>` 으로 한다. [NN/g](https://www.nngroup.com/articles/command-links/)
- 링크는 같은 탭에서 연다. 일하면서 그 페이지를 옆에 두고 봐야 할 때만 새 탭으로 연다. [NN/g](https://www.nngroup.com/articles/new-browser-windows-and-tabs/)
- 방문자가 새 화면으로 느끼는 것(펼친 글, 검색 결과, 다음 쪽, 덮개 창)은 방문 기록에 한 칸을 남긴다. [Baymard](https://baymard.com/blog/back-button-expectations)
- 화면의 상태는 `pushState`/`replaceState` 로 주소에 적고 `popstate` 에서 되살린다. [MDN History API](https://developer.mozilla.org/en-US/docs/Web/API/History_API/Working_with_the_History_API)
- 새로 고침을 해도 같은 글과 같은 검색 결과가 나온다: 읽을 때 주소에서 상태를 읽는다. (확인 못 함)
- 글에서 목록으로 돌아오면 목록의 위치와 불러온 글이 그대로다. [NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)
- `unload` 를 듣지 않는다. 뒤로 가기가 메모리에 둔 페이지를 바로 보여 준다(bfcache). [web.dev](https://web.dev/articles/bfcache)
- bfcache 로 돌아온 페이지는 `pageshow` 의 `event.persisted` 를 보고 오래된 내용을 새로 읽는다. [web.dev](https://web.dev/articles/bfcache)
- `history.scrollRestoration` 은 `auto` 로 둔다. 스크립트가 스스로 위치를 되살릴 때만 바꾼다. [MDN](https://developer.mozilla.org/en-US/docs/Web/API/History/scrollRestoration)

## 2. 스크롤과 붙어 있는 것

- 맨 위 요소에 붙은 머리글의 높이만큼 `scroll-padding-top` 을 준다. [WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html), [MDN](https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/scroll-padding-top)
- 초점이 간 요소가 붙은 머리글, 바닥글, 떠 있는 단추에 완전히 가려지지 않는다. [WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html)
- 붙은 머리글은 속이 비치지 않고, 되도록 낮고, 움직임이 거의 없다. [NN/g](https://www.nngroup.com/articles/sticky-headers/)
- "맨 위로" 단추는 화면 네 개보다 긴 페이지에만, 오른쪽 아래에 하나 둔다. [NN/g](https://www.nngroup.com/articles/back-to-top/)
- 떠 있는 단추는 내용을 가리지 않을 만큼 작고, 누르기에는 충분히 크고, 제자리에 가만히 있다. [NN/g](https://www.nngroup.com/articles/back-to-top/)
- 방문자가 시키지 않았는데 스크립트가 화면을 움직이지 않는다. [NN/g](https://www.nngroup.com/articles/back-to-top/)
- 찾는 것이 있는 목록은 쪽 번호나 "더 보기"를 쓴다. 끝없이 이어지는 목록은 바닥글에 닿지 못하게 한다. [NN/g](https://www.nngroup.com/articles/infinite-scrolling-tips/)
- `prefers-reduced-motion: reduce` 이면 부드러운 스크롤을 끈다. [web.dev](https://web.dev/articles/prefers-reduced-motion)
- 늦게 오는 내용은 자리를 미리 비워 두고 넣는다. [web.dev](https://web.dev/articles/optimize-cls)
- `preventDefault()` 를 부르지 않는 터치·휠 듣기는 `passive: true` 로 한다. [Lighthouse](https://developer.chrome.com/docs/lighthouse/best-practices/uses-passive-event-listeners)

## 3. 반응과 기다림

- 누르면 곧바로 보이는 반응이 있다 (0.1초 안이면 바로 된 것으로 느낀다). [NN/g](https://www.nngroup.com/articles/response-times-3-important-limits/)
- 1초 넘게 걸리면 기다림 표시를 보인다. 1초 안에 끝나면 보이지 않는다. [NN/g](https://www.nngroup.com/articles/progress-indicators/)
- 2~10초는 도는 표시와 글, 10초가 넘으면 얼마나 됐는지와 그만두기를 보인다. [NN/g](https://www.nngroup.com/articles/progress-indicators/)
- 누른 일의 처리에서는 화면부터 바꾸고 무거운 일은 뒤로 미룬다 (INP 200ms 이하). [web.dev](https://web.dev/articles/optimize-inp)
- 보내기는 화면과 서버 양쪽에서 두 번 보내기를 막는다. [GOV.UK](https://design-system.service.gov.uk/components/button/)
- 까닭을 알리지 않고 단추를 꺼 두지 않는다. [GOV.UK](https://design-system.service.gov.uk/components/button/), [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- 오류 글은 무엇이 잘못됐고 어떻게 고치는지를 쉬운 말로 적는다. 코드나 탓하는 말을 쓰지 않는다. [NN/g](https://www.nngroup.com/articles/error-message-guidelines/)
- 한 일의 결과는 `role="status"` 나 `role="alert"` 에 쓴다. [WCAG 4.1.3](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html)
- 빈 화면은 다 불러왔다는 것, 왜 비었는지, 다음에 할 일을 알린다. 불러오는 동안 "글이 없습니다"를 보이지 않는다. [NN/g](https://www.nngroup.com/articles/empty-state-interface-design/)
- 먼저 화면을 바꾼 일이 실패하면 되돌리고 알린다. (확인 못 함)

## 4. 입력 칸

- 칸마다 `id` 에 맞는 `<label for>` 가 있다. [web.dev](https://web.dev/learn/forms/form-fields)
- 칸 안의 흐린 글만으로 이름표를 대신하지 않는다. [NN/g](https://www.nngroup.com/articles/form-design-placeholders/)
- `autocomplete`(`email`, `new-password`, `current-password`)와 바뀌지 않는 `name`/`id` 를 쓴다. [web.dev](https://web.dev/learn/forms/autofill)
- 맞는 `type`/`inputmode` 를 쓴다 (`email`, `tel`, `numeric`). [web.dev](https://web.dev/learn/design/interaction)
- 브라우저의 검사(`required`, `minlength`, `pattern`)를 쓰고 서버에서 다시 검사한다. [web.dev](https://web.dev/learn/forms/validation)
- 칸을 떠날 때 검사한다. 쓰기 전에 오류를 보이지 않는다. [Baymard](https://baymard.com/blog/inline-form-validation)
- 고치는 글자를 치면 오류가 바로 사라진다. [Baymard](https://baymard.com/blog/inline-form-validation)
- 오류는 그 칸에 붙이고 `aria-describedby` 로 잇는다. 색만이 아니라 글이나 그림으로도 알린다. [GOV.UK](https://design-system.service.gov.uk/components/error-message/), [web.dev](https://web.dev/learn/forms/accessibility)
- 긴 폼은 보내기에 실패하면 맨 위에 오류 묶음을 보이고 초점을 거기로 옮긴다. 묶음의 줄은 그 칸으로 간다. [GOV.UK](https://design-system.service.gov.uk/components/error-summary/)
- 오류가 나도 칸을 비우지 않는다. [GOV.UK](https://design-system.service.gov.uk/components/error-message/)
- 같은 일 안에서 이미 받은 것을 다시 묻지 않는다. [WCAG 3.3.7](https://www.w3.org/WAI/WCAG22/Understanding/redundant-entry.html)
- 꼭 써야 하는 칸은 칸마다 표시한다. [NN/g](https://www.nngroup.com/articles/required-fields/)
- 비밀번호 칸에는 "비밀번호 보기"를 두고, 두 번 쓰게 하지 않는다. [web.dev](https://web.dev/articles/sign-in-form-best-practices)
- 단추의 글은 하는 일을 적는다. 한 화면에 으뜸 단추는 하나다. [GOV.UK](https://design-system.service.gov.uk/components/button/)

## 5. 키보드와 초점

- 모든 기능이 키보드로 된다. 빈 `div`/`span` 에 누르기를 붙이지 않는다. [WCAG 2.1.1](https://www.w3.org/WAI/WCAG22/Understanding/keyboard.html)
- 초점 표시가 늘 보인다. `outline: none` 에는 대비 3:1 의 다른 표시를 넣는다. [WCAG 2.4.7](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [web.dev](https://web.dev/learn/accessibility/focus)
- Tab 순서는 문서 순서와 눈에 보이는 순서를 따른다. 0보다 큰 `tabindex` 를 쓰지 않는다. [WCAG 2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)
- 펼치는 줄은 `aria-expanded` 를 가진 단추다. Enter 와 사이띄개로 펼치고 접는다. [APG disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)
- 펼친 내용은 누른 줄 바로 뒤에 넣는다. [WCAG 2.4.3](https://www.w3.org/WAI/WCAG22/Understanding/focus-order.html)
- 덮개 창: 열면 초점이 안으로 가고, Tab 은 안에서 돌고, Esc 로 닫히고, 닫으면 연 단추로 돌아간다. [APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- 연 단추가 지워졌으면 초점을 가까운 곳으로 보낸다. 맨 위로 떨어지지 않게 한다. [APG dialog](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)
- 첫 초점은 "본문으로 건너뛰기" 링크다. [WCAG 2.4.1](https://www.w3.org/WAI/WCAG22/Understanding/bypass-blocks.html)
- 키보드로 어디서든 빠져나올 수 있다. [WCAG 2.1.2](https://www.w3.org/WAI/WCAG22/Understanding/no-keyboard-trap.html)
- 마우스를 올리거나 초점이 가서 뜨는 것은 Esc 로 닫히고, 그 위로 마우스를 옮길 수 있고, 스스로 사라지지 않는다. [WCAG 1.4.13](https://www.w3.org/WAI/WCAG22/Understanding/content-on-hover-or-focus.html)
- 그림만 있는 단추에는 이름을 준다. 켜고 끄는 단추는 `aria-pressed` 를 쓴다. [MDN button](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button)

## 6. 터치와 휴대폰

- 누르는 곳은 24×24px 이상이거나 그만큼 떨어져 있다. [WCAG 2.5.8](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html)
- 자주 쓰는 단추는 44×44px(Apple) 또는 48×48px 에 간격 8px(Android)를 목표로 한다. [web.dev](https://web.dev/articles/accessible-tap-targets), [Apple HIG](https://developer.apple.com/design/human-interface-guidelines/accessibility)
- viewport 는 `width=device-width, initial-scale=1` 이다. `user-scalable=no` 나 확대 한도를 쓰지 않는다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Viewport_meta_element)
- 너비 320px 에서 가로 스크롤이 없다. [WCAG 1.4.10](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html)
- 글자를 200% 로 키워도 잘리거나 사라지는 것이 없다. [WCAG 1.4.4](https://www.w3.org/WAI/WCAG22/Understanding/resize-text.html)
- 마우스를 올려야만 되는 기능이나 정보가 없다. `:hover` 에는 `:focus` 를 같이 쓴다. [web.dev](https://web.dev/learn/design/interaction)
- 입력 칸의 글자는 16px 이상이다. [CSS-Tricks](https://css-tricks.com/16px-or-larger-text-prevents-ios-form-zoom/)
- `viewport-fit=cover` 를 쓰면 붙은 요소에 `env(safe-area-inset-*)` 를 쓴다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Guides/Viewport_meta_element)

## 7. 글자, 색, 움직임

- 글자 대비는 4.5:1 이상, 큰 글자(24px, 굵으면 18.5px)는 3:1 이상이다. 칸 안의 흐린 글도 같다. [WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
- 단추와 칸의 테두리, 상태 표시, 그림 표시, 초점 표시는 옆의 색과 3:1 이상이다. [WCAG 1.4.11](https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html)
- 색만으로 뜻을 전하지 않는다. 글 속의 링크는 밑줄이 있거나 둘레 글과 3:1 이상 다르다. [WCAG 1.4.1](https://www.w3.org/WAI/WCAG22/Understanding/use-of-color.html)
- 한 줄은 80자(한글 40자)를 넘기지 않고, 줄 간격은 1.5 이상, 양쪽 맞춤은 쓰지 않는다. [WCAG 1.4.8](https://www.w3.org/WAI/WCAG22/Understanding/visual-presentation.html)
- 방문자가 줄 간격 1.5, 글자 사이 0.12em, 낱말 사이 0.16em 로 바꿔도 잘리지 않는다. [WCAG 1.4.12](https://www.w3.org/WAI/WCAG22/Understanding/text-spacing.html)
- 스스로 시작해 5초 넘게 가는 움직임에는 멈추기가 있다. [WCAG 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
- 꼭 필요하지 않은 움직임은 `prefers-reduced-motion` 에서 없앤다. CSS 와 스크립트 모두다. [web.dev](https://web.dev/articles/prefers-reduced-motion), [WCAG 2.3.3](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- 어두운 화면은 `color-scheme: light dark` 와 `<meta name="color-scheme">` 를 적는다. [web.dev](https://web.dev/articles/color-scheme)
- 어두운 화면은 새까만 색과 새하얀 색을 피하고, 두 화면 모두 대비를 맞추고, 고른 것을 기억하고, 잘못된 색으로 깜박이지 않는다. [web.dev](https://web.dev/articles/prefers-color-scheme)

## 8. 속도

- 방문의 75%가 LCP 2.5초 이하, INP 200ms 이하, CLS 0.1 이하다. [web.dev](https://web.dev/articles/vitals)
- `<img>`, 영상, iframe 에는 `width`/`height` 나 `aspect-ratio` 가 있다. [web.dev](https://web.dev/articles/optimize-cls)
- 화면 아래의 그림은 `loading="lazy"` 다. 가장 큰 첫 그림은 HTML 에 있고, lazy 가 아니고, `fetchpriority="high"` 다. [web.dev](https://web.dev/articles/browser-level-image-lazy-loading), [web.dev](https://web.dev/articles/optimize-lcp)
- 글꼴은 WOFF2 로, 쓰는 글자만 담고(`unicode-range`), `font-display` 는 swap 이나 optional 이다. [web.dev](https://web.dev/articles/font-best-practices)
- 버전이 붙은 파일 주소는 오래 저장하게 하고, 내용이 바뀌면 주소를 바꾼다. HTML 은 늘 새로 확인하게 한다. [web.dev](https://web.dev/articles/http-cache)
- 바깥 스크립트는 `async`/`defer` 로 부르고, 쓰지 않는 것은 뺀다. [web.dev](https://web.dev/articles/optimizing-content-efficiency-loading-third-party-javascript)
- `<head>` 에 막는 스크립트를 두지 않는다. 움직임은 `top`/`left` 가 아니라 `transform` 으로 한다. [web.dev](https://web.dev/articles/optimize-lcp)

## 9. 여러 언어

- 모든 페이지의 `<html lang>` 이 맞다. 다른 언어로 쓴 부분에는 그 부분의 `lang` 을 적는다. [W3C](https://www.w3.org/International/questions/qa-html-language-declarations)
- 언어마다 주소가 따로 있다. IP 나 브라우저 언어로 저절로 옮기는 것은 피한다. [Google](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- 한 페이지에는 한 언어만 쓴다. 메뉴와 제목도 같다. [Google](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- `hreflang`: 모든 판이 자기와 다른 판을 모두 적는다. 온전한 주소로 적고 `x-default` 를 둔다. [Google](https://developers.google.com/search/docs/specialty/international/localized-versions)
- 언어 고르기는 위쪽에 두고, 언어 이름은 그 언어로 쓴다 ("한국어", "English"). [W3C](https://www.w3.org/International/questions/qa-navigation-select)
- 언어 고르기에 국기를 쓰지 않는다. [W3C](https://www.w3.org/International/questions/qa-link-lang)
- 언어를 바꾸면 같은 페이지의 그 언어 판으로 간다. (확인 못 함)
- 번역하면 글이 길어진다 (짧은 낱말은 2~3배). 너비를 못박은 이름표를 쓰지 않는다. [W3C](https://www.w3.org/International/articles/article-text-size)
- 날짜는 달 이름과 네 자리 해, 또는 YYYY-MM-DD 로 쓴다. 03/04/02 처럼 쓰지 않는다. [W3C](https://www.w3.org/International/questions/qa-date-format)
- 회사와 제품 이름은 `translate="no"` 로 번역에서 뺀다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/translate)

우리 홈페이지는 브라우저 언어가 한국어면 영어 주소에서 한국어 주소로 옮긴다 (`assets/lang.js`). 위의 둘째 규칙과 다르다. 회사에서 정한 동작이므로 그대로 둔다. 방문자가 메뉴에서 고른 언어는 기억해서 그 언어를 따르고, 한국어 주소(`/ko/…`)로 온 사람은 옮기지 않는다.

## 10. 검색과 공유

- 페이지마다 다른, 짧고 내용을 알리는 `<title>` 이 있다. 회사 이름은 앞이나 뒤에 붙인다. [Google](https://developers.google.com/search/docs/appearance/title-link), [WCAG 2.4.2](https://www.w3.org/WAI/WCAG22/Understanding/page-titled.html)
- 페이지마다 다른 meta description 을 문장으로 쓴다. [Google](https://developers.google.com/search/docs/appearance/snippet)
- 페이지마다 자기를 가리키는 `rel="canonical"` 하나가 있다. 온전한 HTTPS 주소이고 같은 언어다. [Google](https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls)
- `og:title`, `og:type`, `og:image`, `og:url` 과 설명, `og:locale`, `og:image:alt` 가 있다. [OGP](https://ogp.me/)
- 구조화 데이터는 JSON-LD 로 쓰고, 화면에 보이는 내용과 같다. [Google](https://developers.google.com/search/docs/appearance/structured-data/intro-structured-data)
- 없는 주소는 진짜 404 로 답한다. [Google](https://developers.google.com/search/docs/crawling-indexing/http-network-errors)
- 404 페이지는 쉬운 말로 쓰고 갈 곳을 준다. [NN/g](https://www.nngroup.com/articles/improving-dreaded-404-error-message/)
- `sitemap.xml` 은 대표 주소를 온전하게 적고, `robots.txt` 가 그 위치를 알린다. [Google](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- 페이지를 숨기는 데 `robots.txt` 를 쓰지 않는다 (`noindex` 를 쓴다). 필요한 CSS 와 스크립트를 막지 않는다. [Google](https://developers.google.com/search/docs/crawling-indexing/robots/intro)
- `<meta charset="utf-8">` 과 viewport 가 있다. [Google](https://developers.google.com/search/docs/crawling-indexing/special-tags)

## 11. 개인정보와 보안

- 모든 페이지가 HTTPS 다. HTTP 는 HTTPS 로 옮긴다. [web.dev](https://web.dev/articles/why-https-matters), [MDN HSTS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Strict-Transport-Security)
- 주소의 물음표 뒤에 개인정보, 이메일, 열쇠를 넣지 않는다. [OWASP](https://community.owasp.org/vulnerabilities/Information_exposure_through_query_strings_in_url)
- `target="_blank"` 링크에는 `rel="noopener"` 를 쓴다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/rel/noopener)
- CSP 를 쓴다: 우리 것만 허용하고 `unsafe-inline`/`unsafe-eval` 을 피한다. 막기 전에 보고만 하는 방식으로 먼저 시험한다. [MDN CSP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CSP)
- 꼭 필요하지 않은 쿠키(방문 통계)는 동의한 뒤에만 쓴다. 거절해도 사이트가 된다. 동의를 거두기가 주기만큼 쉽다. [GDPR.eu](https://gdpr.eu/cookies/)
- 누구나 쓰는 폼은 CAPTCHA 보다 먼저 숨긴 칸과 횟수 제한으로 막는다. [W3C](https://www.w3.org/TR/turingtest/)
- 숨긴 칸에는 `autocomplete="off"` 를 쓴다 (자동 채우기가 사람을 로봇으로 만들지 않게). [web.dev](https://web.dev/learn/forms/autofill)
- 바깥 스크립트에는 무결성 값(SRI)을 쓴다. [web.dev](https://web.dev/articles/optimizing-content-efficiency-loading-third-party-javascript)

GitHub Pages 는 응답 머리말을 우리가 정하지 못한다. HSTS 와 머리말 CSP 는 지금 호스팅에서는 넣지 못한다.

## 12. 한결같음과 관례

- 되풀이되는 메뉴는 모든 페이지에서 같은 순서다. [WCAG 3.2.3](https://www.w3.org/WAI/WCAG22/Understanding/consistent-navigation.html)
- 같은 기능은 모든 페이지와 두 언어에서 같은 이름과 같은 그림을 쓴다. [WCAG 3.2.4](https://www.w3.org/WAI/WCAG22/Understanding/consistent-identification.html)
- 자리, 이름, 동작은 다른 사이트들이 하는 대로 한다. [NN/g](https://www.nngroup.com/articles/end-of-web-design/)
- 회사 표시는 왼쪽 위에 있고 첫 화면으로 간다. [NN/g](https://www.nngroup.com/articles/homepage-links/)
- 새 탭으로 여는 링크는 링크 글에 그것을 적는다. [GOV.UK](https://design-system.service.gov.uk/styles/links/)
- 링크는 링크처럼 보인다. [NN/g](https://www.nngroup.com/articles/link-list-color-on-intranets/), [GOV.UK](https://design-system.service.gov.uk/styles/links/)
- 되물음 창은 되돌리기 어려운 일에만 쓴다. 할 일을 다시 적고, 단추에는 결과를 적는다 ("글 지우기" / "그대로 두기"). [NN/g](https://www.nngroup.com/articles/confirmation-dialog/)
- 되돌리기를 줄 수 있으면 준다. [NN/g](https://www.nngroup.com/articles/confirmation-dialog/)
- 지우는 단추를 빨간색만으로 표시하지 않는다. [GOV.UK](https://design-system.service.gov.uk/components/button/)
