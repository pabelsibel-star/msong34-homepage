// 언어 고르기 — 영어 페이지(기본 주소)에서만 쓴다.
// 한국어 브라우저로 들어온 사람은 같은 내용의 한국어 페이지로 보낸다. 그 밖의 언어는 영어 페이지를 자동 번역해서 본다 (main.js).
// 메뉴에서 언어를 직접 고른 사람은 브라우저 언어보다 고른 언어를 따른다
// (main.js 가 고른 언어를 localStorage 의 'lang' 에 적어 둔다).
// 한국어 페이지(/ko/…)는 다른 곳으로 보내지 않는다: 그 주소로 온 사람은 한국어를 보려고 온 것이다.
//
// 페이지에서 쓰는 법: <head> 에서 style.css 보다 앞에 아래 줄을 넣는다.
//   <script src="…/assets/lang.js" data-ko="ko/"></script>
//   data-ko 는 이 페이지에서 한국어판까지 가는 경로
//
// 이 파일은 화면을 그리기 전에 실행되어야 한다. 그래야 영어 화면이 잠깐 보였다가 바뀌지 않는다.
// script 에 defer, async 를 붙이면 안 된다.
(function () {
  var slot = document.currentScript;
  var ko = slot && slot.getAttribute('data-ko');
  if (!ko) return;

  // 메뉴에서 고른 언어. 저장소를 막아 둔 브라우저에서는 없는 것으로 본다
  var chosen = null;
  try { chosen = window.localStorage.getItem('lang'); } catch (e) {}

  // 다른 언어로 자동 번역하고 있으면 보내지 않는다. 번역은 영어 페이지를 바탕으로 한다 (main.js 의 "다른 언어로 보기"):
  // 회사 이름이 한국어 이름(엠송삼사)이 아니라 영어 이름(MSong34)으로 나오게 하려는 것이다
  var translateTo = null;
  try { translateTo = window.localStorage.getItem('translateTo'); } catch (e) {}
  if (translateTo && translateTo !== 'off') return;

  // 브라우저가 가장 먼저 원하는 언어 하나만 본다 (예: ko-KR, en-US)
  var first = (navigator.languages && navigator.languages[0]) || navigator.language || '';
  var wantsKo = chosen ? chosen === 'ko' : /^ko\b/i.test(first);
  if (!wantsKo) return;

  // 보던 위치(#about)와 글 번호(?id=3)는 그대로 가져간다.
  // replace 를 써서 뒤로 가기를 눌렀을 때 영어 주소로 돌아와 다시 넘어가는 일이 없게 한다
  window.location.replace(ko + window.location.search + window.location.hash);
})();
