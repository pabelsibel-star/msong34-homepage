// 게시판 (커뮤니티, 문의, 공지사항)
// 페이지의 <div id="board" data-board="community|inquiry|notice"> 안에 화면을 그린다.
// 주소로 화면을 고른다:  ./ 목록(검색 포함) · ?id=12 글 보기 · ?write=1 글쓰기
// 목록에서 글을 누르면 다른 화면으로 가지 않고 그 줄 아래에 글·답변·댓글이 펼쳐진다. ?id=12 는 글의 주소로 바로 들어왔을 때만 쓴다.
// 펼친 글은 다시 누를 때까지 열려 있다: 다른 글을 펼쳐도 접히지 않는다.
// 커뮤니티 글 아래에는 댓글이 붙는다. 문의 글에는 관리자가 답변을 단다 (문의 게시판 아래의 "관리자"로 로그인).
// 공지사항은 로그인한 관리자만 쓰고 고치고 지운다. 손님은 자기 글을 글 비밀번호로 고친다.
// DB 쪽 규칙은 supabase/boards.sql, supabase/board_replies.sql, supabase/board_edit_notice.sql 에 있다.
(function () {
  var root = document.getElementById('board');
  if (!root || !window.fetch || !window.URLSearchParams) return;

  // 공개용(publishable) 키라서 여기 적어도 된다.
  // 이 키로는 boards.sql 과 board_replies.sql 의 함수(목록·찾기·읽기·쓰기·지우기·댓글·관리자 답변)만 부를 수 있고 테이블은 직접 읽지 못한다.
  // secret 키는 절대 여기 넣지 않는다.
  var API = 'https://rvhdaenuazhlzxylagjg.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_6i7t_SssnrcZju317e_C3A_3-kczIMW';

  var board = root.getAttribute('data-board');
  var lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
  var isInquiry = board === 'inquiry';
  var isNotice = board === 'notice';
  var PAGE_SIZE = 10;
  var params = new URLSearchParams(window.location.search);

  var text = lang === 'ko'
    ? {
        loading: '불러오는 중…',
        loadFailed: '글을 불러오지 못했습니다. 잠시 뒤 페이지를 새로 고쳐 주세요.',
        count: function (n) { return '전체 ' + n + '건'; },
        write: isNotice ? '공지 쓰기' : '글쓰기',
        empty: isNotice ? '아직 공지가 없습니다.' : '아직 글이 없습니다. 첫 글을 써 보세요.',
        secretTitle: '비밀글입니다',
        notice: '안내',
        secretMark: '비밀글',
        answered: '답변 완료',
        waiting: '답변 대기',
        more: '더 보기',
        shown: function (n, t) { return '전체 ' + t + '건 가운데 ' + n + '건을 보여 주고 있습니다.'; },
        moreFailed: '글을 더 불러오지 못했습니다. 잠시 뒤 다시 눌러 주세요.',
        searchLabel: '게시판 검색',
        searchPlaceholder: '제목, 내용, 글쓴이',
        search: '검색',
        searching: '찾는 중…',
        clear: '전체 보기',
        found: function (q, n) { return '"' + q + '" 검색 결과 ' + n + '건'; },
        noResult: '찾는 글이 없습니다. 다른 낱말로 찾아 보세요.',
        back: '목록으로',
        notFound: '없는 글입니다. 지워졌을 수 있습니다.',
        lockedLead: '비밀글입니다. 글을 쓸 때 정한 비밀번호를 입력하세요.',
        password: '비밀번호',
        open: '글 열기',
        wrongPassword: '비밀번호가 맞지 않습니다.',
        answerTitle: '엠송삼사 답변',
        noAnswer: '아직 답변이 없습니다.',
        del: '글 지우기',
        copyLink: '링크 복사',
        privacy: '개인정보 처리방침 보기',
        copied: '복사했습니다',
        delLead: '지우려면 글을 쓸 때 정한 비밀번호를 입력하세요. 지운 글은 되돌릴 수 없습니다.',
        delConfirm: '지우기',
        delLeadAdmin: '관리자로 지웁니다. 지운 글은 되돌릴 수 없습니다.',
        deleting: '지우는 중…',
        cancel: '취소',
        writeTitle: isNotice ? '공지 쓰기' : '글쓰기',
        edit: '글 고치기',
        edited: '고침',
        editSave: '고친 글 올리기',
        editSaving: '올리는 중…',
        fEditPassword: '글 비밀번호',
        fEditPasswordHint: '글을 쓸 때 정한 비밀번호를 입력하세요.',
        editAnswered: '답변이 달린 글은 고칠 수 없습니다.',
        editFailed: '글을 고치지 못했습니다. 인터넷 연결을 확인하고 다시 올려 주세요.',
        noticeOnly: '공지는 엠송삼사만 쓸 수 있습니다.',
        fTitle: '제목',
        fAuthor: '이름',
        fAuthorHint: '글쓴이로 표시됩니다. 별명을 써도 됩니다.',
        fPassword: '글 비밀번호',
        fPasswordHint: isInquiry
          ? '4자 이상. 글을 지우거나 비밀글을 열 때 필요합니다. 다른 곳에서 쓰는 비밀번호는 쓰지 마세요.'
          : '4자 이상. 글을 지울 때 필요합니다. 다른 곳에서 쓰는 비밀번호는 쓰지 마세요.',
        fBody: '내용',
        fSecret: '비밀글로 쓰기 (작성자와 엠송삼사만 볼 수 있습니다)',
        notes: [
          '전화번호, 주소 같은 개인정보는 적지 마세요.',
          isInquiry ? '비밀글이 아니면 누구나 볼 수 있습니다.' : '쓴 글은 누구나 볼 수 있습니다.',
          '글은 클라우드 데이터베이스 Supabase(일본 도쿄 리전)에 저장됩니다.',
          '광고·불법 글은 엠송삼사가 지울 수 있습니다.',
          '글을 올리면 이용약관에 동의한 것으로 봅니다. 이용약관은 바닥글에 있습니다.'
        ],
        submit: '글 올리기',
        submitting: '올리는 중…',
        eTitle: '제목을 2자 이상 입력하세요.',
        eAuthor: '이름을 입력하세요.',
        ePassword: '비밀번호를 4자 이상 입력하세요.',
        eBody: '내용을 5자 이상 입력하세요.',
        writeFailed: '글을 올리지 못했습니다. 인터넷 연결을 확인하고 다시 올려 주세요.',
        rateLimit: '지금은 글이 너무 많이 올라오고 있습니다. 10분쯤 뒤에 다시 올려 주세요.',
        delFailed: '글을 지우지 못했습니다. 잠시 뒤 다시 해 주세요.',
        cTitle: function (n) { return n ? '댓글 ' + n + '개' : '댓글'; },
        numLabel: function (n) { return (isInquiry ? '답변 ' : '댓글 ') + n + '개'; },
        cEmpty: '아직 댓글이 없습니다. 첫 댓글을 써 보세요.',
        cLoadFailed: '댓글을 불러오지 못했습니다. 잠시 뒤 페이지를 새로 고쳐 주세요.',
        cBody: '댓글',
        cPlaceholder: '댓글을 써 보세요',
        cPassword: '댓글 비밀번호',
        cNote: '댓글 비밀번호는 4자 이상입니다. 댓글을 지울 때 필요합니다. 댓글은 누구나 볼 수 있습니다.',
        cSubmit: '댓글 올리기',
        cPost: '올리기',
        cDone: '댓글을 올렸습니다.',
        eComment: '댓글을 2자 이상 입력하세요.',
        cFailed: '댓글을 올리지 못했습니다. 인터넷 연결을 확인하고 다시 올려 주세요.',
        cDel: '지우기',
        cDelFailed: '댓글을 지우지 못했습니다. 잠시 뒤 다시 해 주세요.',
        aEdit: '답변 고치기',
        aBody: '답변',
        aPlaceholder: '답변을 써 주세요',
        aPassword: '관리자 비밀번호',
        aSubmit: '답변 올리기',
        eAnswer: '답변을 2자 이상 입력하세요.',
        eAdminPassword: '관리자 비밀번호를 입력하세요.',
        aWrong: '관리자 비밀번호가 맞지 않습니다.',
        aLocked: '틀린 비밀번호가 여러 번 들어와 잠겼습니다. 10분 뒤에 다시 해 주세요.',
        aNoPassword: '관리자 비밀번호가 아직 정해지지 않았습니다.',
        aFailed: '답변을 올리지 못했습니다. 잠시 뒤 다시 해 주세요.',
        adminIn: '관리자',
        adminOn: '관리자 모드',
        adminOut: '로그아웃',
        adminConfirm: '로그인',
        adminExpired: '관리자 로그인이 끝났습니다. 다시 로그인해 주세요.',
        report: '신고',
        reported: '신고함',
        reportSend: '신고하기',
        reportReason: '신고 이유',
        reportReasons: { spam: '광고·스팸', abuse: '욕설·비방', privacy: '개인정보 노출', other: '기타' },
        reportNote: '설명 (없어도 됩니다)',
        reportLead: '관리자가 확인한 뒤 처리합니다. 신고한 사람의 정보는 남지 않습니다.',
        reportSending: '보내는 중…',
        reportDone: '신고를 받았습니다.',
        reportBusy: '지금은 신고가 너무 많이 들어오고 있습니다. 10분쯤 뒤에 다시 해 주세요.',
        reportFailed: '신고를 보내지 못했습니다. 잠시 뒤 다시 해 주세요.',
        rTitle: function (n) { return '신고 ' + n + '건'; },
        rEmpty: '들어온 신고가 없습니다.',
        rPost: '글',
        rComment: '댓글',
        rDone: '처리 완료',
        rLoadFailed: '신고 목록을 불러오지 못했습니다. 잠시 뒤 페이지를 새로 고쳐 주세요.',
        rDoneFailed: '처리하지 못했습니다. 잠시 뒤 다시 해 주세요.',
        tooManyLinks: '링크가 너무 많습니다. 글에는 2개까지, 댓글에는 1개까지 넣을 수 있습니다. 제목과 이름에는 넣을 수 없습니다.',
        duplicate: '같은 내용이 이미 올라와 있습니다.',
        adminFailed: '로그인하지 못했습니다. 잠시 뒤 다시 해 주세요.'
      }
    : {
        loading: 'Loading…',
        loadFailed: 'The posts could not be loaded. Reload the page in a moment.',
        count: function (n) { return n === 1 ? '1 post' : n + ' posts'; },
        write: isNotice ? 'Write a notice' : 'Write a post',
        empty: isNotice ? 'No notices yet.' : 'No posts yet. Write the first one.',
        secretTitle: 'Secret post',
        notice: 'Notice',
        secretMark: 'Secret',
        answered: 'Answered',
        waiting: 'Waiting for an answer',
        more: 'Show more',
        shown: function (n, t) { return 'Showing ' + n + ' of ' + t + ' posts.'; },
        moreFailed: 'More posts could not be loaded. Try again in a moment.',
        searchLabel: 'Search this board',
        searchPlaceholder: 'Title, text or author',
        search: 'Search',
        searching: 'Searching…',
        clear: 'Show all',
        found: function (q, n) { return (n === 1 ? '1 result' : n + ' results') + ' for "' + q + '"'; },
        noResult: 'No posts match. Try another word.',
        back: 'Back to the list',
        notFound: 'This post does not exist. It may have been deleted.',
        lockedLead: 'This is a secret post. Enter the password you set when you wrote it.',
        password: 'Password',
        open: 'Open post',
        wrongPassword: 'That password does not match.',
        answerTitle: 'Answer from MSong34',
        noAnswer: 'Not answered yet.',
        del: 'Delete post',
        copyLink: 'Copy link',
        privacy: 'Read the privacy policy',
        copied: 'Copied',
        delLead: 'To delete, enter the password you set when you wrote the post. A deleted post cannot be restored.',
        delConfirm: 'Delete',
        delLeadAdmin: 'You delete this post as the admin. A deleted post cannot be restored.',
        deleting: 'Deleting…',
        cancel: 'Cancel',
        writeTitle: isNotice ? 'Write a notice' : 'Write a post',
        edit: 'Edit post',
        edited: 'Edited',
        editSave: 'Save changes',
        editSaving: 'Saving…',
        fEditPassword: 'Post password',
        fEditPasswordHint: 'Enter the password you set when you wrote the post.',
        editAnswered: 'A post that has an answer cannot be edited.',
        editFailed: 'The post could not be saved. Check your connection and try again.',
        noticeOnly: 'Only MSong34 can write notices.',
        fTitle: 'Title',
        fAuthor: 'Name',
        fAuthorHint: 'Shown as the author. A nickname is fine.',
        fPassword: 'Post password',
        fPasswordHint: isInquiry
          ? 'At least 4 characters. You need it to delete the post or open a secret post. Do not reuse a password from another site.'
          : 'At least 4 characters. You need it to delete the post. Do not reuse a password from another site.',
        fBody: 'Message',
        fSecret: 'Make this a secret post (only you and MSong34 can read it)',
        notes: [
          'Do not include personal information such as phone numbers or addresses.',
          isInquiry ? 'Unless it is a secret post, anyone can read it.' : 'Anyone can read what you post.',
          'Posts are stored on Supabase, a cloud database (Tokyo region).',
          'MSong34 may delete spam or illegal posts.',
          'When you post, you agree to the Terms of Use. The link is in the footer.'
        ],
        submit: 'Post',
        submitting: 'Posting…',
        eTitle: 'Enter a title of at least 2 characters.',
        eAuthor: 'Enter your name.',
        ePassword: 'Enter a password of at least 4 characters.',
        eBody: 'Write a message of at least 5 characters.',
        writeFailed: 'The post was not saved. Check your connection and post it again.',
        rateLimit: 'Too many posts are coming in right now. Try again in about 10 minutes.',
        delFailed: 'The post was not deleted. Try again in a moment.',
        cTitle: function (n) { return n ? 'Comments (' + n + ')' : 'Comments'; },
        numLabel: function (n) { return n + (isInquiry ? ' answer' : ' comment') + (n === 1 ? '' : 's'); },
        cEmpty: 'No comments yet. Write the first one.',
        cLoadFailed: 'The comments could not be loaded. Reload the page in a moment.',
        cBody: 'Comment',
        cPlaceholder: 'Write a comment',
        cPassword: 'Comment password',
        cNote: 'The comment password needs at least 4 characters. You need it to delete the comment. Anyone can read your comment.',
        cSubmit: 'Post comment',
        cPost: 'Post',
        cDone: 'Your comment is posted.',
        eComment: 'Write a comment of at least 2 characters.',
        cFailed: 'The comment was not saved. Check your connection and post it again.',
        cDel: 'Delete',
        cDelFailed: 'The comment was not deleted. Try again in a moment.',
        aEdit: 'Edit answer',
        aBody: 'Answer',
        aPlaceholder: 'Write the answer',
        aPassword: 'Admin password',
        aSubmit: 'Post answer',
        eAnswer: 'Write an answer of at least 2 characters.',
        eAdminPassword: 'Enter the admin password.',
        aWrong: 'That admin password does not match.',
        aLocked: 'Too many wrong passwords came in, so this is locked. Try again in 10 minutes.',
        aNoPassword: 'The admin password is not set yet.',
        aFailed: 'The answer was not saved. Try again in a moment.',
        adminIn: 'Admin',
        adminOn: 'Admin mode',
        adminOut: 'Sign out',
        adminConfirm: 'Sign in',
        adminExpired: 'The admin sign-in has ended. Sign in again.',
        report: 'Report',
        reported: 'Reported',
        reportSend: 'Send report',
        reportReason: 'Reason for the report',
        reportReasons: { spam: 'Spam or ads', abuse: 'Abuse or insults', privacy: 'Personal data shown', other: 'Other' },
        reportNote: 'Details (optional)',
        reportLead: 'The admin checks each report and then acts on it. No data about you is kept.',
        reportSending: 'Sending…',
        reportDone: 'Your report is received.',
        reportBusy: 'Too many reports are coming in right now. Try again in about 10 minutes.',
        reportFailed: 'The report was not sent. Try again in a moment.',
        rTitle: function (n) { return 'Reports: ' + n; },
        rEmpty: 'There are no open reports.',
        rPost: 'Post',
        rComment: 'Comment',
        rDone: 'Mark as handled',
        rLoadFailed: 'The reports could not be loaded. Refresh the page in a moment.',
        rDoneFailed: 'That did not work. Try again in a moment.',
        tooManyLinks: 'Too many links. A post can have 2 links and a comment can have 1. The title and the name cannot have links.',
        duplicate: 'The same text is already posted.',
        adminFailed: 'The sign-in did not work. Try again in a moment.'
      };

  // ── 도구 ───────────────────────────────

  // 사용자가 쓴 글은 항상 textContent 로만 넣는다 (HTML 로 해석하지 않는다).
  // 보기 글의 제목은 DB 에 "[샘플] …", "[Sample] …" 로 들어 있다. 화면에는 그 표시를 빼고 보여 준다 (DB 는 그대로 둔다)
  function shownTitle(title) {
    return String(title == null ? '' : title).replace(/^\s*\[(샘플|sample)\]\s*/i, '');
  }

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === false || value == null) return;
      if (key === 'text') node.textContent = value;
      else if (key === 'class') node.className = value;
      else node.setAttribute(key, value === true ? '' : value);
    });
    (children || []).forEach(function (child) {
      if (child) node.appendChild(child);
    });
    return node;
  }

  // 목록에서 펼친 글. 여러 글을 함께 펼쳐 둘 수 있다 (다시 누를 때까지 열려 있다).
  //   box: 글을 그리는 칸 · id: 글 번호 · li, link: 그 글의 목록 줄 · removed: 글을 지운 뒤 목록을 고치는 함수 · open: 아직 펼쳐 있는지
  // panel 은 "지금 그리고 있는 칸"이다. 글을 그리는 함수들(showPost, drawPost, showLocked, showWrite)은 show() 로 그린다:
  // panel 이 있으면 그 칸에, null 이면(주소로 바로 연 글, 글쓰기, 목록) 게시판 전체에 그린다.
  // panel 을 맞추는 곳은 셋이다.
  //   1) 목록의 줄을 눌러 글을 펼칠 때 (listItem)
  //   2) 펼친 글 안에서 무엇을 누르거나 적을 때: 아래의 지켜보기가 그 글의 칸으로 맞춘다
  //   3) DB 의 답이 늦게 왔을 때: 부를 때 잡아 둔 칸(at)이 아직 펼쳐 있으면(alive) 그 칸으로 맞추고 그린다
  var panel = null;
  var openPanels = [];
  function alive(at) { return !at || at.open; }
  ['click', 'submit', 'keydown', 'input', 'change', 'focusin'].forEach(function (type) {
    root.addEventListener(type, function (e) {
      var box = e.target.closest ? e.target.closest('.board-open') : null;
      panel = null;
      openPanels.forEach(function (one) { if (one.box === box) panel = one; });
    }, true);
  });
  // 칸 이름(id)은 펼친 글마다 달라야 한다: 글 번호를 붙인다
  function fieldId(name) {
    return 'bf-' + name + (panel ? '-p' + panel.id : '');
  }

  function show() {
    var box = panel ? panel.box : root;
    box.textContent = '';
    closeMini = null;   // 화면을 새로 그리면 열려 있던 작은 칸도 없다
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) box.appendChild(arguments[i]);
    }
  }

  // 펼친 글 하나를 접는다
  function closePanel(old) {
    if (!old || !old.open) return;
    old.open = false;
    openPanels = openPanels.filter(function (one) { return one !== old; });
    if (panel === old) panel = null;
    closeMini = null;
    old.box.remove();
    old.li.classList.remove('is-open');
    old.link.setAttribute('aria-expanded', 'false');
  }
  // 목록을 새로 그릴 때: 펼쳐 놓은 글은 모두 없다
  function forgetPanels() {
    openPanels.forEach(function (one) { one.open = false; });
    openPanels = [];
    panel = null;
    aheadRows = [];
  }

  // ── 미리 그려 두기 ──
  // "자동 번역"을 누르면 (main.js 가 이 게시판에 board:translate 를 알린다) 목록에 있는 글을 모두 미리 읽어 와서
  // 줄 아래에 숨긴 채로 그려 둔다 (글, 답변, 댓글). 번역은 숨은 글까지 함께 번역하므로, 줄을 누르면 번역된 글이 바로 보인다.
  // 그 뒤에 목록에 붙는 줄(더 보기, 검색)도 그린다. 비밀글은 미리 읽지 않는다 (비밀번호가 있어야 읽는다).
  // 읽는 일이 시작될 때와 모두 끝난 때에 board:ahead 로 알린다 (detail.busy). main.js 는 끝난 뒤에 한 번만 번역한다.
  // 페이지를 다시 읽으면(원문 보기) 꺼진다.
  var preload = false;
  var aheadRows = [];    // 지금 목록의 줄마다 하나씩: 그 줄의 글을 미리 그리는 함수
  var aheadCount = 0;    // 아직 끝나지 않은 일의 수
  var aheadWait = [];    // 차례를 기다리는 일
  var aheadRun = 0;      // 지금 읽고 있는 글의 수 (한 번에 6개까지)
  function aheadTell(busy) {
    try { root.dispatchEvent(new CustomEvent('board:ahead', { detail: { busy: busy } })); } catch (e) { /* 알리지 못해도 글은 그려진다 */ }
  }
  function aheadStart() { if (++aheadCount === 1) aheadTell(true); }
  function aheadEnd() { if (--aheadCount === 0) aheadTell(false); }
  // 이미 시작한 읽기(댓글)를 끝날 때까지 센다
  function aheadTrack(promise) {
    if (!preload || !promise || !promise.then) return promise;
    aheadStart();
    promise.then(aheadEnd, aheadEnd);
    return promise;
  }
  function aheadNext() {
    while (aheadRun < 6 && aheadWait.length) aheadDo(aheadWait.shift());
  }
  function aheadDo(job) {
    aheadRun += 1;
    function end() {
      aheadRun -= 1;
      aheadEnd();
      aheadNext();
    }
    var reading = null;
    try { reading = job(); } catch (e) { reading = null; }
    if (reading && reading.then) reading.then(end, end);
    else end();
  }
  // job 은 글을 읽는 약속(promise)을 돌려준다. 읽을 것이 없으면 null
  function ahead(job) {
    aheadStart();
    aheadWait.push(job);
    aheadNext();
  }
  root.addEventListener('board:translate', function () {
    preload = true;
    aheadRows.forEach(function (one) { one(); });
    if (!aheadCount) aheadTell(false);   // 미리 읽을 글이 없다: 바로 번역하라고 알린다
  });

  function rpc(name, args) {
    return fetch(API + name, {
      method: 'POST',
      headers: { apikey: KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify(args)
    }).then(function (res) {
      return res.json().then(function (data) {
        if (!res.ok) {
          var error = new Error((data && data.message) || 'HTTP ' + res.status);
          throw error;
        }
        return data;
      });
    });
  }

  function formatDate(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    if (lang === 'ko') {
      return d.getFullYear() + '.' + ('0' + (d.getMonth() + 1)).slice(-2) + '.' + ('0' + d.getDate()).slice(-2);
    }
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  }

  function statusLine(message, isError) {
    return el('p', { class: 'form-status' + (isError ? ' is-error' : ''), role: 'status', text: message });
  }

  function badge(isAnswered) {
    return el('span', {
      class: 'badge ' + (isAnswered ? 'badge-done' : 'badge-wait'),
      text: isAnswered ? text.answered : text.waiting
    });
  }

  // 목록 줄의 제목 옆에 붙는 숫자: 커뮤니티는 댓글 수, 문의 게시판은 답변 수(0 또는 1).
  // 0 이면 보이지 않는다. 눈에는 숫자만 보이고, 화면 낭독기는 "댓글 3개"처럼 읽는다
  function numMark() {
    return el('span', { class: 'board-item-num notranslate', hidden: true });
  }
  function setNum(node, n) {
    if (!node) return;
    node.textContent = '';
    node.hidden = !n;
    if (!n) return;
    node.appendChild(el('span', { 'aria-hidden': 'true', text: String(n) }));
    node.appendChild(el('span', { class: 'sr-only', text: text.numLabel(n) }));
  }

  // 커뮤니티의 댓글 수: 한 번에 그린 줄들을 모아서 DB 함수 board_comment_counts 에 한 번만 묻는다.
  // 댓글이 없는 글은 답에 없다 (0 이다). 못 받아 오면 숫자 없이 둔다
  var numWait = [];
  var numTimer = null;
  function askNum(id, node) {
    numWait.push({ id: id, node: node });
    if (numTimer) return;
    numTimer = setTimeout(function () {
      var asked = numWait;
      numWait = [];
      numTimer = null;
      rpc('board_comment_counts', { p_ids: asked.map(function (one) { return one.id; }) }).then(function (rows) {
        var by = {};
        rows.forEach(function (row) { by[row.post_id] = Number(row.comments); });
        asked.forEach(function (one) { setNum(one.node, by[one.id] || 0); });
      }).catch(function () {});
    }, 0);
  }

  // 목록에서 펼친 글에는 "목록으로"가 없다 (목록이 그대로 보인다)
  function backLink() {
    if (panel) return null;
    return el('p', { class: 'board-back' }, [el('a', { href: './', text: text.back })]);
  }

  // 글자 칸 하나 (이름표 · 도움말 · 입력 · 오류)
  function field(opts) {
    var id = fieldId(opts.name);
    var input = el(opts.rows ? 'textarea' : 'input', {
      id: id,
      name: opts.name,
      type: opts.rows ? null : (opts.type || 'text'),
      rows: opts.rows,
      maxlength: opts.max,
      autocomplete: opts.autocomplete || 'off',
      required: true,
      'aria-describedby': (opts.hint ? id + '-hint ' : '') + id + '-error'
    });
    var error = el('p', { class: 'field-error', id: id + '-error', hidden: true });
    var wrap = el('div', { class: 'field' }, [
      el('label', { for: id, text: opts.label }),
      opts.hint ? el('p', { class: 'field-hint', id: id + '-hint', text: opts.hint }) : null,
      input,
      error
    ]);
    input.addEventListener('input', function () { setError(input, ''); });
    return { wrap: wrap, input: input };
  }

  function setError(input, message) {
    var box = document.getElementById(input.id + '-error');
    box.textContent = message || '';
    box.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  // ── 목록 ───────────────────────────────

  // 처음에 PAGE_SIZE 건을 보여 준다. 목록 끝까지 내리면 다음 묶음을 저절로 불러와 목록 끝에 잇는다.
  // 목록 아래 가운데의 "더 보기" 단추로도 불러올 수 있다 (글판을 쓰는 사람, 저절로 불러오지 못했을 때).
  // 쪽 번호와 이전·다음 링크는 쓰지 않는다.
  // 검색은 DB 함수 board_search 가 한다: 띄어 쓴 낱말이 모두 제목·글쓴이·내용·답변 어딘가에 있는 글을 찾는다.
  // 비밀글은 글쓴이로만 찾아진다 (제목이나 내용으로 찾아지면 비밀글의 내용이 새어 나간다).

  // 목록의 한 줄. --i 는 줄 순서: 줄이 뜰 때 위에서 아래로 차례로 나타나는 데 쓴다 (style.css 의 board-flow-down)
  // 줄을 누르면 그 줄 아래에 글이 펼쳐지고, 다시 누르면 접힌다. 주소(?id=)는 새 탭으로 열 때와 링크 복사에 쓴다.
  // removed 는 펼친 글을 지운 뒤에 부른다 (목록의 건수를 고친다)
  function listItem(row, i, removed) {
    var boxId = 'board-open-' + row.id;
    var num = numMark();
    var link = el('a', {
      class: 'board-item-link',
      href: '?id=' + row.id,
      role: 'button',
      'aria-expanded': 'false',
      'aria-controls': boxId
    }, [
      face(row.author),
      el('span', { class: 'board-item-main' }, [
        el('span', { class: 'board-item-head' }, [
          el('span', {
            // board-words: 방문자가 쓴 글. "자동 번역" 단추를 누르기 전에는 번역하지 않는다 (main.js)
            class: 'board-item-title' + (row.is_secret ? ' is-secret' : ' board-words notranslate'),
            text: row.is_secret ? text.secretTitle : shownTitle(row.title)
          }),
          num
        ]),
        el('span', { class: 'board-item-meta' }, [
          // 글쓴이의 이름은 언제나 번역하지 않는다
          el('span', { class: 'notranslate', text: row.author }),
          el('span', { class: 'notranslate', text: formatDate(row.created_at) }),
          isInquiry ? badge(row.answered) : null
        ])
      ])
    ]);
    var li = el('li', { style: '--i:' + i }, [link]);

    // 문의 게시판: 답변이 있으면 1. 커뮤니티: 댓글 수 (askNum). 공지에는 댓글과 답변이 없다
    if (isInquiry) setNum(num, row.answered ? 1 : 0);
    else if (!isNotice) askNum(row.id, num);

    var mine = null;   // 이 줄에 펼친 칸. 미리 그려 둔 숨은 칸이면 mine.ahead 가 true 다 (위의 "미리 그려 두기")
    // 칸을 보이거나 숨긴다. 숨긴 칸은 지우지 않는다: 번역된 글이 그대로 남아 있다
    function reveal(yes) {
      mine.ahead = !yes;
      mine.box.hidden = !yes;
      if (yes) li.classList.add('is-open');
      else li.classList.remove('is-open');
      link.setAttribute('aria-expanded', yes ? 'true' : 'false');
    }
    // 칸을 만들고 글을 읽어 와서 그린다. hiddenNow 가 true 면 숨긴 채로 그린다
    // title, answered: 목록 줄에 지금 적힌 제목과 답변 표시. 읽어 온 글과 다를 때에만 줄을 고친다 (drawPost)
    function make(hiddenNow) {
      var box = el('div', { class: 'board-open', id: boxId });
      li.appendChild(box);
      mine = {
        box: box, id: row.id, li: li, link: link, num: num, removed: removed, open: true,
        ahead: false, title: row.title, answered: !!row.answered
      };
      reveal(!hiddenNow);
      openPanels.push(mine);
      var was = panel;
      panel = mine;
      var reading = showPost(row.id);
      if (hiddenNow) panel = was;   // 방문자가 보고 있던 칸은 그대로다
      return reading;
    }
    function toggle() {
      if (mine && mine.open && mine.ahead) {
        // 미리 그려 둔 글: 보이기만 한다
        reveal(true);
        panel = mine;
        return;
      }
      if (mine && mine.open) {
        if (preload && !row.is_secret) {
          // 번역하는 동안에는 지우지 않고 숨긴다: 다시 펼치면 번역된 글이 바로 보인다
          if (closeMini) closeMini();
          reveal(false);
          if (panel === mine) panel = null;
          return;
        }
        closePanel(mine);
        mine = null;
        return;
      }
      // 먼저 펼쳐 놓은 글은 그대로 둔다
      make(false);
    }
    // 이 줄의 글을 미리 그려 둔다. 비밀글, 이미 펼쳤거나 그려 둔 글, 목록에서 사라진 줄은 건너뛴다
    function prepare() {
      if (row.is_secret || (mine && mine.open)) return;
      ahead(function () {
        if ((mine && mine.open) || !root.contains(li)) return null;
        return make(true);
      });
    }
    aheadRows.push(prepare);
    if (preload) prepare();

    link.addEventListener('click', function (e) {
      // Ctrl·Shift·Meta 를 누른 채 누르면 브라우저가 새 탭이나 새 창으로 연다 (글 하나만 보는 화면)
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      toggle();
    });
    // 단추 노릇을 하므로 사이띄개로도 펼친다
    link.addEventListener('keydown', function (e) {
      if (e.key !== ' ' && e.key !== 'Spacebar') return;
      e.preventDefault();
      toggle();
    });
    return li;
  }

  // 게시판 안내 글. HTML 에는 제목 옆에 적혀 있다 (.board-lead). 스크립트가 돌면 그 자리의 글은 숨기고,
  // 목록 맨 위에 늘 붙어 있는 한 칸으로 보여 준다. 이 칸에는 글쓴이·날짜·답변 표시가 없고 누를 수도 없다.
  var lead = document.querySelector('.board-head .board-lead');
  if (lead) lead.hidden = true;
  function noticeItem() {
    if (!lead) return null;
    var words = el('span', { class: 'board-notice-text' });
    // 옮기는 동안 childNodes 가 줄어들므로 먼저 배열로 떠 둔다
    Array.prototype.slice.call(lead.cloneNode(true).childNodes).forEach(function (node) { words.appendChild(node); });
    return el('li', { class: 'board-notice', style: '--i:0' }, [
      el('span', { class: 'badge badge-done', text: text.notice }),
      words
    ]);
  }

  // 글을 PAGE_SIZE 건씩 내주는 곳. next() 는 다음 묶음을 주고, total 은 모두 몇 건인지다.
  // query 가 비어 있으면 전체 목록(board_list), 있으면 찾은 글(board_search)
  function postSource(query) {
    var page = 0;
    var source = {
      total: 0,
      next: function () {
        var args = { p_board: board, p_page: page + 1, p_size: PAGE_SIZE };
        if (query) args.p_query = query;
        return rpc(query ? 'board_search' : 'board_list', args).then(function (rows) {
          page += 1;
          if (rows.length) source.total = Number(rows[0].total);
          return rows;
        });
      }
    };
    return source;
  }

  function showList() {
    var area = el('div', { class: 'board-area' });
    var run = 0;        // 목록을 새로 그릴 때마다 1 늘린다. 늦게 온 예전 답은 버린다
    var watcher = null; // 목록 끝이 화면에 들어오는지 지켜본다

    function fill() {
      area.textContent = '';
      for (var i = 0; i < arguments.length; i++) {
        if (arguments[i]) area.appendChild(arguments[i]);
      }
    }
    function stopWatching() {
      if (watcher) watcher.disconnect();
      watcher = null;
    }

    // query 가 비어 있으면 전체 목록, 있으면 검색 결과
    function draw(query) {
      var mine = ++run;
      stopWatching();
      forgetPanels();   // 목록을 새로 그리면 펼쳐 놓은 글도 없다
      var source = postSource(query);
      fill(statusLine(query ? text.searching : text.loading));

      source.next().then(function (rows) {
        if (mine !== run) return;
        var count = el('p', {
          class: 'board-count',
          role: 'status',
          text: query ? text.found(query, source.total) : text.count(source.total)
        });

        // 안내 칸은 전체 목록에만 붙인다. 검색 결과에는 찾은 글만 보인다
        var notice = query ? null : noticeItem();

        if (!rows.length) {
          fill(
            count,
            notice ? el('ul', { class: 'board-list' }, [notice]) : null,
            el('p', { class: 'board-empty' + (notice ? ' is-after-list' : ''), text: query ? text.noResult : text.empty })
          );
          return;
        }

        // 펼친 글을 지웠을 때: 건수를 하나 줄인다. 남은 글이 없으면 목록을 새로 그린다 (빈 목록의 말이 나온다)
        function removed() {
          source.total -= 1;
          shown -= 1;
          count.textContent = query ? text.found(query, source.total) : text.count(source.total);
          if (!list.querySelector('.board-item-link')) draw(query);
        }

        var items = rows.map(function (row, i) { return listItem(row, notice ? i + 1 : i, removed); });
        if (notice) items.unshift(notice);
        var list = el('ul', { class: 'board-list' }, items);
        var shown = rows.length;
        if (shown >= source.total) {
          fill(count, list);
          return;
        }

        var button = el('button', { class: 'btn btn-line', type: 'button', text: text.more });
        // 화면 낭독기에 몇 건을 보여 주는지 알린다. 불러오지 못하면 이 줄이 눈에도 보인다
        var status = el('p', { class: 'sr-only', role: 'status' });
        var more = el('div', { class: 'board-more' }, [button, status]);
        var busy = false;

        // byClick: 단추를 눌러서 불러오는 것이면 true, 끝까지 내려서 저절로 불러오는 것이면 false
        function loadMore(byClick) {
          if (busy || button.hidden) return;
          busy = true;
          button.disabled = true;
          button.textContent = text.loading;
          source.next().then(function (next) {
            if (mine !== run) return;
            busy = false;
            var first = null;
            next.forEach(function (row, i) {
              var item = listItem(row, i, removed);
              if (!first) first = item;
              list.appendChild(item);
            });
            shown += next.length;
            status.className = 'sr-only';
            status.textContent = text.shown(shown, source.total);
            if (!next.length || shown >= source.total) {
              button.hidden = true;
              stopWatching();
            } else {
              button.disabled = false;
              button.textContent = text.more;
              // 단추가 아직 화면 안에 있으면 다음 묶음도 불러오도록 새로 지켜본다
              if (watcher) {
                watcher.unobserve(more);
                watcher.observe(more);
              }
            }
            // 글판으로 단추를 누른 사람이 새로 붙은 첫 글에서 이어 가게 한다
            if (byClick && first) first.querySelector('a').focus({ preventScroll: true });
          }).catch(function () {
            if (mine !== run) return;
            busy = false;
            button.disabled = false;
            button.textContent = text.more;
            status.className = 'form-status is-error';
            status.textContent = text.moreFailed;
            stopWatching(); // 저절로 불러오기는 멈춘다. 단추로는 다시 불러올 수 있다
          });
        }

        button.addEventListener('click', function () { loadMore(true); });
        fill(count, list, more);

        if (window.IntersectionObserver) {
          watcher = new window.IntersectionObserver(function (entries) {
            if (entries[entries.length - 1].isIntersecting) loadMore(false);
          }, { rootMargin: '0px 0px 120px 0px' });
          watcher.observe(more);
        }
      }).catch(function () {
        if (mine !== run) return;
        fill(statusLine(text.loadFailed, true));
      });
    }

    // 검색 칸. 주소는 바꾸지 않고 이 화면에서 목록만 다시 그린다
    var input = el('input', {
      id: 'board-q',
      type: 'search',
      name: 'q',
      maxlength: 50,
      autocomplete: 'off',
      enterkeyhint: 'search',
      placeholder: text.searchPlaceholder
    });
    var clear = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.clear, hidden: true });
    var form = el('form', { class: 'board-search', role: 'search' }, [
      el('label', { class: 'sr-only', for: 'board-q', text: text.searchLabel }),
      input,
      el('button', { class: 'btn btn-line btn-small', type: 'submit', text: text.search }),
      clear
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var query = input.value.trim().replace(/\s+/g, ' ');
      clear.hidden = !query;
      draw(query);
    });
    clear.addEventListener('click', function () {
      input.value = '';
      clear.hidden = true;
      draw('');
      input.focus();
    });

    forgetPanels();
    reportsHost = isNotice ? null : el('section', { class: 'board-reports', hidden: true });
    show(
      el('div', { class: 'board-bar' }, [
        form,
        // 공지 쓰기 단추는 로그인한 관리자에게만 보인다
        isNotice && !adminToken ? null : el('a', { class: 'btn btn-primary btn-small', href: '?write=1', text: text.write })
      ]),
      reportsHost,   // 로그인한 관리자에게만 보이는 신고 목록
      area,
      isNotice ? adminLine() : null   // 공지사항은 목록 아래에도 관리자 줄이 있다 (공지를 쓰려고 로그인하는 자리)
    );
    drawReports();
    draw('');
  }

  // ── 글 보기 ───────────────────────────────

  // 관리자 로그인. 문의 글 하나의 답변 자리에 있는 "관리자"를 눌러 관리자 비밀번호로 한 번 로그인하면 DB 가 표(token)를 내준다.
  // 이 탭이 열려 있는 동안 그 표만 기억한다 (sessionStorage). 비밀번호는 기억하지 않는다. 표는 12시간 뒤에 끝난다.
  // 로그인해 있는 동안에는 문의 글 아래에 답변 칸이 바로 보이고, 비밀글도 비밀번호 없이 열린다.
  // DB 쪽 규칙은 supabase/board_replies.sql 의 "관리자 로그인"에 있다.
  var ADMIN_KEY = 'msong34.boardAdmin';
  var adminToken = null;
  var adminNote = '';   // 관리자 줄에 보일 말 (로그인이 끝났을 때)
  try { adminToken = window.sessionStorage.getItem(ADMIN_KEY) || null; } catch (e) { adminToken = null; }
  function setAdminToken(token) {
    adminToken = token || null;
    try {
      if (adminToken) window.sessionStorage.setItem(ADMIN_KEY, adminToken);
      else window.sessionStorage.removeItem(ADMIN_KEY);
    } catch (e) { /* 저장하지 못하면 이 화면에서만 로그인해 있다 */ }
  }

  // 글 하나의 화면 아래에 있는 작은 줄: 로그인 전에는 "관리자", 로그인한 뒤에는 "관리자 모드"와 "로그아웃".
  // 문의 글에서는 답변 자리에, 커뮤니티 글에서는 댓글 아래에 있다. 로그인은 두 게시판이 함께 쓴다 (같은 탭의 sessionStorage)
  function adminLine() {
    var line = el('div', { class: 'board-admin' });
    if (adminNote) line.appendChild(el('span', { class: 'board-admin-note', role: 'status', text: adminNote }));
    if (adminToken) {
      var out = el('button', { class: 'board-admin-link', type: 'button', text: text.adminOut });
      out.addEventListener('click', function () {
        var token = adminToken;
        setAdminToken(null);
        adminNote = '';
        rpc('board_admin_logout', { p_token: token }).catch(function () {});   // DB 에서도 표를 못 쓰게 한다
        refresh();
      });
      line.appendChild(el('span', { class: 'badge badge-done', text: text.adminOn }));
      line.appendChild(out);
    } else {
      var open = el('button', { class: 'board-admin-link', type: 'button', text: text.adminIn });
      open.addEventListener('click', function () {
        adminNote = '';
        var form = adminLoginForm();
        line.replaceWith(form);
        form.querySelector('input').focus();
      });
      line.appendChild(open);
    }
    return line;
  }

  // 한 줄짜리 작은 비밀번호 칸: 이름표는 화면에서 숨기고(화면 낭독기는 읽는다) 칸 안의 흐린 글로 보여 준다.
  // 댓글 지우기, 글 지우기, 비밀글 열기, 관리자 로그인이 함께 쓴다 (모양은 style.css 의 .board-inline).
  // 넷 다 작은 줄(.board-mini)이다: 높이 24px 칸과 글자만 있는 단추(.board-mini-btn).
  // 비밀글 열기도 관리자 로그인 칸과 같은 크기다 (전에는 더 큰 칸과 상자 모양 단추 .btn.btn-primary.btn-small 이었다)
  // 작은 칸(글 지우기, 댓글 지우기, 관리자 로그인)은 한 번에 하나만 열린다.
  // 칸을 열 때 openMini 에 그 칸을 닫는 함수를 넘기면, 먼저 열려 있던 칸이 닫힌다
  var closeMini = null;
  function openMini(close) {
    if (closeMini) closeMini();
    closeMini = close;
  }
  function miniClosed(close) {
    if (closeMini === close) closeMini = null;
  }
  // Esc 를 누르면 열려 있는 작은 칸이 닫힌다
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && closeMini) closeMini();
  });

  // shown 은 칸 안에 보이는 짧은 말이다. 없으면 이름표(label)를 그대로 보인다
  function smallPassword(name, label, autocomplete, shown) {
    var pw = field({ name: name, label: label, type: 'password', max: 72, autocomplete: autocomplete || 'off' });
    pw.wrap.querySelector('label').className = 'sr-only';
    pw.input.setAttribute('placeholder', shown || label);
    return pw;
  }

  // 관리자 로그인 칸: 작은 비밀번호 칸 하나와 단추. 비밀번호는 DB 함수 board_admin_login 이 확인한다
  function adminLoginForm() {
    var pw = smallPassword('admin-password', text.aPassword, 'current-password', text.password);
    var ok = el('button', { class: 'board-mini-btn is-primary', type: 'submit', text: text.adminConfirm });
    var cancel = el('button', { class: 'board-mini-btn', type: 'button', text: text.cancel });
    var form = el('form', { class: 'board-admin board-inline board-mini', novalidate: true }, [pw.wrap, ok, cancel]);
    function close() {
      form.replaceWith(adminLine());
      miniClosed(close);
    }
    openMini(close);

    cancel.addEventListener('click', close);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (ok.disabled) return;
      if (!pw.input.value) {
        setError(pw.input, text.eAdminPassword);
        pw.input.focus();
        return;
      }
      ok.disabled = true;
      rpc('board_admin_login', { p_admin_password: pw.input.value }).then(function (data) {
        if (data.status === 'OK' && data.token) {
          setAdminToken(data.token);
          refresh();   // 화면을 다시 그린다: 답변 칸이 보이고 비밀글이 열린다
          return;
        }
        ok.disabled = false;
        setError(pw.input, adminMessage(data.status));
        pw.input.focus();
      }).catch(function () {
        ok.disabled = false;
        setError(pw.input, text.adminFailed);
      });
    });
    return form;
  }

  // DB 가 돌려준 관리자 확인 결과를 화면의 말로 바꾼다
  function adminMessage(status) {
    if (status === 'WRONG') return text.aWrong;
    if (status === 'LOCKED') return text.aLocked;
    if (status === 'NO_PASSWORD') return text.aNoPassword;
    return text.adminFailed;
  }

  // 관리자 로그인이 끝났을 때: 로그인을 풀고, 관리자 줄에 그 말을 보인다
  function adminExpired() {
    setAdminToken(null);
    adminNote = text.adminExpired;
    drawReports();   // 신고 목록도 숨긴다
  }

  // 관리자가 로그인하거나 로그아웃한 뒤에 화면을 다시 그린다.
  // 목록에서 펼쳐 놓은 글이 있으면 그 글들만 다시 읽는다 (목록은 그대로 둔다). 공지사항은 "공지 쓰기" 단추가 달라지므로 전체를 다시 그린다
  function refresh() {
    if (!openPanels.length || isNotice) {
      start();
      return;
    }
    openPanels.slice().forEach(function (one) {
      panel = one;
      showPost(one.id);
    });
    panel = null;
    drawReports();   // 신고 목록은 로그인한 동안에만 보인다
  }

  // 글을 읽어 와서 지금의 칸(panel)에 그린다. 읽는 동안 그 글을 접었으면 늦게 온 답은 버린다
  function showPost(id, password) {
    var at = panel;
    if (!password) show(statusLine(text.loading));
    // 로그인한 관리자는 표로 읽는다 (비밀글도 열린다)
    if (isInquiry && adminToken && !password) {
      return rpc('board_read_session', { p_id: id, p_token: adminToken }).then(function (data) {
        if (!alive(at)) return;
        panel = at;
        if (data.status === 'OK') {
          drawPost(id, data.post);
          return;
        }
        if (data.status === 'EXPIRED') {
          adminExpired();
          return showPost(id);   // 손님으로 다시 읽는다
        }
        show(backLink(), statusLine(text.notFound, true));
      }).catch(function () {
        if (!alive(at)) return;
        panel = at;
        show(backLink(), statusLine(text.loadFailed, true));
      });
    }
    return rpc('board_read', { p_id: id, p_password: password || null }).then(function (rows) {
      if (!alive(at)) return;
      panel = at;
      var post = rows[0];
      if (!post) {
        show(backLink(), statusLine(text.notFound, true));
        return;
      }
      if (post.locked) {
        showLocked(id, !!password);
        return;
      }
      drawPost(id, post);
    }).catch(function () {
      if (!alive(at)) return;
      panel = at;
      show(backLink(), statusLine(text.loadFailed, true));
    });
  }

  // 읽어 온 글을 그린다. 문의 글에는 답변, 커뮤니티 글에는 댓글이 붙는다. 공지에는 둘 다 없다.
  // 관리자가 로그인해 있으면 문의 글의 답변 아래에 답변 쓰는 칸이 보인다
  function drawPost(id, post) {
    var inquiryPost = post.board === 'inquiry';
    var noticePost = post.board === 'notice';
    var article;
    if (panel) {
      // 목록에서 펼친 글: 글쓴이·날짜·제목은 바로 위의 목록 줄에 있으므로 글만 보인다.
      // 비밀글은 목록 줄에 제목이 없으므로 여기에 제목을 보인다
      article = el('article', { class: 'board-open-post' }, [
        post.is_secret ? el('h3', { class: 'board-open-title board-words notranslate', text: shownTitle(post.title) }) : null,
        el('p', { class: 'board-body board-words notranslate', text: post.body }),
        post.edited_at
          ? el('p', { class: 'board-item-meta' }, [el('span', { text: text.edited + ' ' + formatDate(post.edited_at) })])
          : null
      ]);
      // 목록 줄도 맞춘다: 고친 제목, 방금 달린 답변의 표시.
      // 달라진 때에만 고친다: 같은 글로 다시 적으면 번역된 제목이 원문으로 돌아간다 (전에는 언제나 다시 적었다)
      var rowTitle = panel.link.querySelector('.board-item-title');
      if (rowTitle && !post.is_secret && post.title !== panel.title) {
        rowTitle.textContent = shownTitle(post.title);
        panel.title = post.title;
      }
      var rowBadge = panel.link.querySelector('.badge');
      if (inquiryPost && !!post.answer !== panel.answered) {
        if (rowBadge) rowBadge.replaceWith(badge(!!post.answer));
        setNum(panel.num, post.answer ? 1 : 0);
        panel.answered = !!post.answer;
      }
    } else {
      // 브라우저 탭과 방문 기록에 글 제목이 보이게 한다 (예: 글 제목 | 커뮤니티 | (주)엠송삼사)
      document.title = shownTitle(post.title) + ' | ' + pageTitle;
    }
    // 짜임: 머리(둥근 표시, 글쓴이, 날짜) → 제목 → 글. 테두리 있는 카드 하나에 담는다
    article = article || el('article', { class: 'board-post' }, [
      el('div', { class: 'board-post-head' }, [
        face(post.author),
        el('div', { class: 'board-post-who' }, [
          el('p', { class: 'board-post-author notranslate', text: post.author }),
          el('p', { class: 'board-item-meta' }, [
            el('span', { class: 'notranslate', text: formatDate(post.created_at) }),
            post.edited_at ? el('span', { text: text.edited, title: formatDate(post.edited_at) }) : null,
            post.is_secret ? el('span', { text: text.secretMark }) : null,
            inquiryPost ? badge(!!post.answer) : null
          ])
        ])
      ]),
      el('h2', { class: 'board-words notranslate', text: shownTitle(post.title) }),
      el('p', { class: 'board-body board-words notranslate', text: post.body })
    ]);

    var answer = null;
    if (inquiryPost) {
      answer = post.answer
        ? el('section', { class: 'board-answer' }, [
            el('div', { class: 'board-post-head' }, [
              el('span', { class: 'board-comment-face', 'aria-hidden': 'true', text: 'M' }),
              el('div', { class: 'board-post-who' }, [
                el('h3', { class: 'board-post-author', text: text.answerTitle }),
                el('p', { class: 'board-item-meta' }, [el('span', { class: 'notranslate', text: formatDate(post.answered_at) })])
              ])
            ]),
            el('p', { class: 'board-body board-words notranslate', text: post.answer })
          ])
        : el('p', { class: 'board-noanswer', text: text.noAnswer });
    }

    show(
      backLink(),
      article,
      deleteBox(id, post),
      answer,
      inquiryPost && adminToken ? answerForm(id, post) : null,
      inquiryPost ? adminLine() : null,   // 관리자 줄은 목록에 없다. 문의 글에서는 답변 자리에 있다
      inquiryPost || noticePost ? null : commentsBox(id),
      inquiryPost ? null : adminLine()    // 커뮤니티 글에서는 댓글 아래에, 공지에서는 글 아래에 있다
    );
  }

  // 비밀글: 비밀번호를 받아 다시 읽는다
  function showLocked(id, wasWrong) {
    var pw = smallPassword('open-password', text.password);
    var button = el('button', { class: 'board-mini-btn is-primary', type: 'submit', text: text.open });
    var form = el('form', { class: 'board-lock board-inline board-mini', novalidate: true }, [
      el('p', { class: 'board-inline-lead', text: text.lockedLead }),
      pw.wrap,
      button
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;
      if (!pw.input.value) {
        setError(pw.input, text.ePassword);
        pw.input.focus();
        return;
      }
      button.disabled = true;
      showPost(id, pw.input.value);
    });
    show(backLink(), form, isInquiry ? adminLine() : null);
    if (wasWrong) setError(pw.input, text.wrongPassword);
    pw.input.focus();
  }

  // 관리자 답변 쓰기·고치기 (문의 글). 로그인한 관리자에게만 보인다. 비밀번호는 여기서 묻지 않는다.
  // 모양은 댓글 쓰는 칸과 같다: 둥근 M 표시 옆에 테두리 없는 연한 칸, 그 아래에 단추 하나
  function answerForm(id, post) {
    var body = field({ name: 'answer', label: text.aBody, rows: 3, max: 5000 });
    body.input.value = post.answer || '';
    body.wrap.querySelector('label').className = 'sr-only';
    body.input.setAttribute('placeholder', text.aPlaceholder);
    var label = post.answer ? text.aEdit : text.aSubmit;
    var submit = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: label });
    var status = statusLine('');
    // 답변 칸 왼쪽의 둥근 표시: 엠송삼사의 M
    var mark = el('span', { class: 'board-comment-face', 'aria-hidden': 'true', text: 'M' });
    var at = panel;   // 올리는 동안 이 글을 접었으면 다시 그리지 않는다
    var form = el('form', { class: 'board-answer-form', novalidate: true }, [
      el('div', { class: 'board-comment-bar' }, [mark, body.wrap]),
      el('div', { class: 'board-answer-row' }, [submit]),
      status
    ]);

    // 답변 칸의 높이를 글의 줄 수에 맞춘다 (가장 작은·큰 높이는 style.css 에 있다)
    function fitBody() {
      body.input.style.height = 'auto';
      body.input.style.height = (body.input.scrollHeight + 2) + 'px';
    }
    body.input.addEventListener('input', fitBody);
    // 고칠 답변이 이미 들어 있으면 화면에 붙은 뒤에 높이를 맞춘다
    window.setTimeout(fitBody, 0);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submit.disabled) return;
      var answer = body.input.value.trim();
      status.textContent = '';
      status.classList.remove('is-error');
      setError(body.input, answer.length >= 2 ? '' : text.eAnswer);
      if (answer.length < 2) {
        body.input.focus();
        return;
      }

      function failed() {
        status.textContent = text.aFailed;
        status.classList.add('is-error');
        submit.disabled = false;
        submit.textContent = label;
      }
      submit.disabled = true;
      submit.textContent = text.submitting;
      rpc('board_answer_session', { p_id: id, p_answer: answer, p_token: adminToken }).then(function (result) {
        if (result === 'OK') {
          if (alive(at)) { panel = at; showPost(id); }   // 글을 다시 읽어 답변과 답변 시각을 보여 준다
        } else if (result === 'EXPIRED') {
          adminExpired();
          if (alive(at)) { panel = at; showPost(id); }
        } else {
          failed();
        }
      }).catch(failed);
    });
    return form;
  }

  // 글의 주소를 복사하는 단추. 누르면 잠깐 "복사했습니다"로 바뀐다.
  // 목록에서 펼친 글은 지금 주소가 목록의 주소이므로, 글 번호로 글의 주소(?id=)를 만든다
  function copyLinkButton(id) {
    var address = window.location.origin + window.location.pathname + '?id=' + id;
    var button = el('button', { class: 'board-text-btn', type: 'button', text: text.copyLink });
    var timer = 0;
    function done() {
      button.textContent = text.copied;
      window.clearTimeout(timer);
      timer = window.setTimeout(function () { button.textContent = text.copyLink; }, 1600);
    }
    // 오래된 브라우저, 클립보드를 막아 둔 브라우저: 보이지 않는 칸에 넣고 복사 명령을 쓴다
    function oldWay() {
      var box = el('textarea', { class: 'sr-only', readonly: true, 'aria-hidden': 'true', tabindex: '-1' });
      box.value = address;
      document.body.appendChild(box);
      box.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) {}
      box.remove();
      button.focus();
      if (ok) done();
    }
    button.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(address).then(done, oldWay);
      } else {
        oldWay();
      }
    });
    return button;
  }

  // 글 아래의 작은 단추 줄: 링크 복사, 글 지우기. 글 지우기를 누르면 이 줄 자리에 비밀번호 칸이 열린다
  // 글 아래 오른쪽의 단추 줄: 링크 복사 · 신고 · 글 고치기 · 글 지우기
  //   신고: 비밀글과 공지에는 없다. 로그인한 관리자에게도 없다
  //   글 고치기: 손님 글은 글 비밀번호가 있고 답변이 아직 없을 때, 공지는 관리자가 로그인해 있을 때 보인다
  //   글 지우기: 공지는 관리자가 로그인해 있을 때만 보인다
  function deleteBox(id, post) {
    var noticePost = post.board === 'notice';
    var box = el('div', { class: 'board-post-actions' });
    var openButton = el('button', { class: 'board-text-btn', type: 'button', text: text.del });
    box.appendChild(copyLinkButton(id));
    if (!noticePost && !post.is_secret && !adminToken) {
      var reportOpen = reportButton(id, null, 'board-text-btn');
      reportOpen.addEventListener('click', function () {
        var made = reportForm(id, null, 'board-delete', function (back, message) {
          var next = deleteBox(id, post);
          made.form.replaceWith(next);
          miniClosed(closeReport);
          // 받았다는 말은 단추 줄 앞에 잠깐 보인다 (화면 낭독기도 읽는다)
          if (message) next.insertBefore(el('span', { class: 'board-report-said', role: 'status', text: message }), next.firstChild);
          if (back) {
            var again = next.querySelector('.board-text-btn:not(:disabled)');
            if (again) again.focus({ preventScroll: true });
          }
        });
        function closeReport() { made.form.replaceWith(deleteBox(id, post)); miniClosed(closeReport); }
        openMini(closeReport);
        box.replaceWith(made.form);
        made.first.focus();
      });
      box.appendChild(reportOpen);
    }
    if (noticePost ? !!adminToken : (post.has_password && !post.answer)) {
      var editButton = el('button', { class: 'board-text-btn', type: 'button', text: text.edit });
      editButton.addEventListener('click', function () { showWrite({ id: id, post: post }); });
      box.appendChild(editButton);
    }
    if (noticePost && !adminToken) return box;
    box.appendChild(openButton);

    openButton.addEventListener('click', function () {
      // 로그인한 관리자는 비밀번호 없이 지운다 (DB 함수 board_delete_session 이 로그인 표를 확인한다)
      var asAdmin = !!adminToken;
      var at = panel;   // 목록에서 펼친 글이면 그 칸, 글 하나만 보는 화면이면 null
      var pw = asAdmin ? null : smallPassword('delete-password', text.password);
      var confirm = el('button', { class: 'board-mini-btn is-danger', type: 'submit', text: text.delConfirm });
      var cancel = el('button', { class: 'board-mini-btn', type: 'button', text: text.cancel });
      var status = statusLine('');
      var form = el('form', { class: 'board-delete board-inline board-mini', novalidate: true }, [
        pw ? pw.wrap : null,
        confirm,
        cancel,
        el('p', { class: 'field-hint', text: asAdmin ? text.delLeadAdmin : text.delLead }),
        status
      ]);
      function close() {
        form.replaceWith(deleteBox(id, post));
        miniClosed(close);
      }
      openMini(close);
      box.replaceWith(form);
      (pw ? pw.input : confirm).focus();

      cancel.addEventListener('click', close);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (confirm.disabled) return;
        if (pw && !pw.input.value) {
          setError(pw.input, text.ePassword);
          pw.input.focus();
          return;
        }
        confirm.disabled = true;
        confirm.textContent = text.deleting;
        // 관리자: 로그인이 끝났으면(EXPIRED) 로그인을 풀고 글을 다시 그린다. 이미 없는 글(NOT_FOUND)은 지운 것으로 본다
        var call = asAdmin
          ? rpc('board_delete_session', { p_id: id, p_token: adminToken }).then(function (result) {
              if (result !== 'EXPIRED') return true;
              adminExpired();
              miniClosed(close);
              if (alive(at)) { panel = at; showPost(id); }
              return null;
            })
          : rpc('board_delete', { p_id: id, p_password: pw.input.value });
        call.then(function (deleted) {
          if (deleted === null) return;
          if (deleted) {
            if (!at) {
              window.location.href = './';
              return;
            }
            // 목록에서 펼친 글: 화면을 옮기지 않고 그 줄만 목록에서 뺀다.
            // 초점은 다음 글의 줄로 옮긴다 (없으면 앞 글). 지운 단추와 함께 초점이 사라지지 않게 한다
            var near = at.li.nextElementSibling || at.li.previousElementSibling;
            var nearLink = near ? near.querySelector('.board-item-link') : null;
            closePanel(at);
            at.li.remove();
            at.removed();
            if (nearLink && nearLink.isConnected) nearLink.focus({ preventScroll: true });
            return;
          }
          setError(pw.input, text.wrongPassword);
          pw.input.focus();
        }).catch(function () {
          status.textContent = text.delFailed;
          status.classList.add('is-error');
        }).then(function () {
          confirm.disabled = false;
          confirm.textContent = text.delConfirm;
        });
      });
    });
    return box;
  }

  // ── 신고 ───────────────────────────────

  // 글과 댓글 옆의 "신고". 누르면 그 자리에 작은 칸이 열린다: 이유 고르기, 짧은 설명(없어도 된다), 신고하기, 취소.
  // DB 함수 board_report 가 받는다 (supabase/board_reports.sql). 신고한 사람의 정보는 보내지 않고 남기지 않는다.
  // 비밀글과 공지에는 신고 단추가 없다. 로그인한 관리자에게도 없다 (관리자는 바로 지운다).
  // 이 탭에서 이미 신고한 글·댓글은 "신고함"으로 보이고 다시 눌리지 않는다 (sessionStorage)
  var REPORT_KEY = 'msong34.boardReported';
  function reportedList() {
    try {
      var list = JSON.parse(window.sessionStorage.getItem(REPORT_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }
  function markReported(key) {
    try {
      var list = reportedList();
      if (list.indexOf(key) < 0) list.push(key);
      window.sessionStorage.setItem(REPORT_KEY, JSON.stringify(list.slice(-200)));
    } catch (e) { /* 저장하지 못하면 이 화면에서만 기억한다 */ }
  }
  function reportKey(postId, commentId) { return postId + ':' + (commentId || 0); }

  // 신고 단추. 이미 신고한 것이면 "신고함"으로 나오고 눌리지 않는다
  function reportButton(postId, commentId, className) {
    var button = el('button', { class: className, type: 'button', text: text.report });
    if (reportedList().indexOf(reportKey(postId, commentId)) > -1) {
      button.textContent = text.reported;
      button.disabled = true;
    }
    return button;
  }

  // 신고 칸. close 는 칸을 닫고 단추 줄을 되돌리는 함수다 (부르는 쪽이 만든다)
  function reportForm(postId, commentId, className, close) {
    var pickId = fieldId('report-reason');
    var pick = el('select', { id: pickId, name: 'report-reason' },
      ['spam', 'abuse', 'privacy', 'other'].map(function (key) {
        return el('option', { value: key, text: text.reportReasons[key] });
      }));
    var note = field({ name: 'report-note', label: text.reportNote, max: 200 });
    note.wrap.querySelector('label').className = 'sr-only';
    note.input.setAttribute('placeholder', text.reportNote);
    note.input.removeAttribute('required');   // 설명은 없어도 된다
    var send = el('button', { class: 'board-mini-btn is-danger', type: 'submit', text: text.reportSend });
    var cancel = el('button', { class: 'board-mini-btn', type: 'button', text: text.cancel });
    var status = statusLine('');
    var form = el('form', { class: className + ' board-report board-inline board-mini', novalidate: true }, [
      el('div', { class: 'board-report-pick' }, [el('label', { class: 'sr-only', for: pickId, text: text.reportReason }), pick]),
      note.wrap,
      send,
      cancel,
      el('p', { class: 'field-hint', text: text.reportLead }),
      status
    ]);
    cancel.addEventListener('click', function () { close(true); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (send.disabled) return;
      send.disabled = true;
      send.textContent = text.reportSending;
      status.textContent = '';
      status.classList.remove('is-error');
      rpc('board_report', {
        p_post_id: postId,
        p_comment_id: commentId || null,
        p_reason: pick.value,
        p_note: note.input.value.trim() || null
      }).then(function (result) {
        if (result === 'OK') {
          markReported(reportKey(postId, commentId));
          close(true, text.reportDone);
          return;
        }
        status.textContent = result === 'RATE_LIMIT' ? text.reportBusy : result === 'NOT_FOUND' ? text.notFound : text.reportFailed;
        status.classList.add('is-error');
      }).catch(function () {
        status.textContent = text.reportFailed;
        status.classList.add('is-error');
      }).then(function () {
        send.disabled = false;
        send.textContent = text.reportSend;
      });
    });
    return { form: form, first: pick };
  }

  // 관리자에게 보이는 신고 목록. 목록 화면의 검색 칸 아래에 있다 (reportsHost).
  // 로그인한 관리자에게만 보인다: 처리 전 신고를 새것부터 보이고, 글을 여는 링크와 "처리 완료" 단추가 있다.
  // 글이나 댓글을 지우면 그 신고는 DB 에서 저절로 지워진다
  var reportsHost = null;
  var reportsRun = 0;
  function drawReports() {
    var host = reportsHost;
    if (!host || !host.isConnected) return;
    var run = ++reportsRun;
    if (!adminToken) {
      host.textContent = '';
      host.hidden = true;
      return;
    }
    rpc('board_report_list', { p_token: adminToken }).then(function (data) {
      if (run !== reportsRun || !host.isConnected) return;
      if (data.status !== 'OK') {
        host.textContent = '';
        host.hidden = true;
        return;
      }
      var rows = data.rows || [];
      var status = statusLine('');
      var list = el('ul', { class: 'board-reports-list' }, rows.map(function (row) {
        var done = el('button', { class: 'board-mini-btn is-primary', type: 'button', text: text.rDone });
        var where = (row.board === board ? './' : '../' + row.board + '/') + '?id=' + row.post_id;
        var item = el('li', {}, [
          el('span', { class: 'badge badge-wait', text: text.reportReasons[row.reason] || row.reason }),
          el('span', { class: 'board-reports-what' }, [
            el('span', { text: (row.comment_id ? text.rComment : text.rPost) + ' · ' }),
            el('a', { class: 'notranslate', href: where, text: shownTitle(row.post_title) }),
            row.comment_id
              ? el('span', { class: 'board-reports-quote notranslate', text: (row.comment_author || '') + ': ' + (row.comment_body || '') })
              : null,
            row.note ? el('span', { class: 'board-reports-note notranslate', text: row.note }) : null
          ]),
          el('span', { class: 'board-reports-date notranslate', text: formatDate(row.created_at) }),
          done
        ]);
        done.addEventListener('click', function () {
          if (done.disabled) return;
          done.disabled = true;
          status.textContent = '';
          status.classList.remove('is-error');
          rpc('board_report_done', { p_id: row.id, p_token: adminToken }).then(function (result) {
            if (result === 'EXPIRED') {
              adminExpired();
              refresh();
              return;
            }
            drawReports();   // 같은 글·댓글의 다른 신고도 함께 처리되므로 목록을 다시 읽는다
          }).catch(function () {
            done.disabled = false;
            status.textContent = text.rDoneFailed;
            status.classList.add('is-error');
          });
        });
        return item;
      }));
      host.textContent = '';
      host.hidden = false;
      host.appendChild(el('h3', { class: 'board-reports-title', text: text.rTitle(rows.length) }));
      if (rows.length) host.appendChild(list);
      else host.appendChild(el('p', { class: 'board-reports-empty', text: text.rEmpty }));
      host.appendChild(status);
    }).catch(function () {
      if (run !== reportsRun || !host.isConnected) return;
      host.textContent = '';
      host.hidden = false;
      host.appendChild(statusLine(text.rLoadFailed, true));
    });
  }

  // 글쓰기·댓글 쓰기를 DB 가 받지 않았을 때의 말. fallback 은 그 밖의 잘못에 쓰는 말이다
  function writeError(error, fallback) {
    var code = error && error.message;
    if (code === 'RATE_LIMIT') return text.rateLimit;
    if (code === 'TOO_MANY_LINKS') return text.tooManyLinks;
    if (code === 'DUPLICATE') return text.duplicate;
    return fallback;
  }

  // ── 댓글 (커뮤니티) ───────────────────────────────

  // 커뮤니티 글 아래에 붙는다. 누구나 로그인 없이 쓴다: 이름과 댓글 비밀번호를 적고, 지울 때 그 비밀번호를 쓴다.
  // 문의 글에는 댓글이 없다 (답변은 관리자만 단다).
  // 글쓴이 옆의 둥근 표시. 이름의 첫 글자를 넣는다. 이름이 없으면 사람 모양을 넣는다.
  // 목록의 글 줄, 글의 머리, 댓글이 함께 쓴다
  var PERSON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' +
    '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';
  function setFace(face, name) {
    var first = Array.from ? Array.from(String(name || '').trim())[0] : String(name || '').trim().charAt(0);
    // 첫 글자 하나는 자동 번역이 낱말로 바꿔 버린다 (main.js 의 "다른 언어로 보기"). 번역하지 않게 한다
    face.classList.add('notranslate');
    if (first) face.textContent = first.toUpperCase();
    else face.innerHTML = PERSON;   // 정해 둔 그림이다. 사용자가 쓴 글은 여기 넣지 않는다
  }
  function face(name) {
    var node = el('span', { class: 'board-comment-face', 'aria-hidden': 'true' });
    setFace(node, name);
    return node;
  }

  function commentsBox(postId) {
    var title = el('h3', { text: text.cTitle(0) });
    var list = el('ul', { class: 'board-comments-list', hidden: true });
    // 댓글이 없을 때와 불러오지 못했을 때의 말
    var note = el('p', { class: 'board-comments-note', role: 'status', text: text.loading });
    var count = 0;
    var listRow = panel;   // 목록에서 펼친 글이면 그 줄. 댓글 수가 바뀌면 줄의 숫자도 맞춘다

    function setCount(n) {
      count = n;
      if (listRow) setNum(listRow.num, n);
      title.textContent = text.cTitle(n);
      list.hidden = !n;
      note.classList.remove('is-error');
      note.textContent = n ? '' : text.cEmpty;
    }

    function commentItem(row) {
      var delButton = el('button', { class: 'board-comment-del', type: 'button', text: text.cDel });
      // 신고 단추는 지우기 앞에 있다. 로그인한 관리자에게는 없다
      var reportOpen = adminToken ? null : reportButton(postId, row.id, 'board-text-btn board-comment-report');
      var meta = el('div', { class: 'board-item-meta' }, [
        el('span', { class: 'board-comment-author notranslate', text: row.author }),
        el('span', { class: 'notranslate', text: formatDate(row.created_at) }),
        reportOpen,
        delButton
      ]);
      if (reportOpen) {
        reportOpen.addEventListener('click', function () {
          var made = reportForm(postId, row.id, 'board-comment-delete', function (back, message) {
            made.form.remove();
            reportOpen.hidden = false;
            delButton.hidden = false;
            miniClosed(closeReport);
            if (message) {
              reportOpen.textContent = text.reported;
              reportOpen.disabled = true;
              said.textContent = message;
            }
            if (back) (reportOpen.disabled ? delButton : reportOpen).focus({ preventScroll: true });
          });
          function closeReport() { made.form.remove(); reportOpen.hidden = false; delButton.hidden = false; miniClosed(closeReport); }
          openMini(closeReport);
          meta.appendChild(made.form);
          reportOpen.hidden = true;
          delButton.hidden = true;
          made.first.focus();
        });
      }
      // 신고를 받았다는 말 (화면 낭독기만 읽는다. 눈에는 단추가 "신고함"으로 바뀐다)
      var said = el('span', { class: 'sr-only', role: 'status' });
      meta.appendChild(said);
      var main = el('div', { class: 'board-comment-main' }, [
        meta,
        el('p', { class: 'board-comment-body board-words notranslate', text: row.body })
      ]);
      var item = el('li', {}, [face(row.author), main]);

      // 지우기: 누르면 지우기 글자가 있던 자리(이름·날짜 줄의 오른쪽 끝)에 작은 비밀번호 칸이 열린다.
      // 로그인한 관리자에게는 비밀번호 칸 없이 지우기·취소만 나온다 (DB 함수 board_comment_delete_session)
      delButton.addEventListener('click', function () {
        var asAdmin = !!adminToken;
        var at = panel;
        var pw = asAdmin ? null : smallPassword('cdel-' + row.id, text.cPassword, null, text.password);
        var confirm = el('button', { class: 'board-mini-btn is-danger', type: 'submit', text: text.delConfirm });
        var cancel = el('button', { class: 'board-mini-btn', type: 'button', text: text.cancel });
        var status = statusLine('');
        var form = el('form', { class: 'board-comment-delete board-inline board-mini', novalidate: true }, [
          pw ? pw.wrap : null,
          confirm,
          cancel,
          status
        ]);
        function close() {
          form.remove();
          delButton.hidden = false;
          if (reportOpen) reportOpen.hidden = false;
          miniClosed(close);
        }
        openMini(close);
        meta.appendChild(form);
        delButton.hidden = true;
        if (reportOpen) reportOpen.hidden = true;
        (pw ? pw.input : confirm).focus();

        cancel.addEventListener('click', function () {
          close();
          delButton.focus();
        });
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (confirm.disabled) return;
          if (pw && !pw.input.value) {
            setError(pw.input, text.ePassword);
            pw.input.focus();
            return;
          }
          confirm.disabled = true;
          confirm.textContent = text.deleting;
          status.textContent = '';
          status.classList.remove('is-error');
          var call = asAdmin
            ? rpc('board_comment_delete_session', { p_comment_id: row.id, p_token: adminToken }).then(function (result) {
                if (result !== 'EXPIRED') return true;
                adminExpired();
                miniClosed(close);
                if (alive(at)) { panel = at; showPost(postId); }
                return null;
              })
            : rpc('board_comment_delete', { p_comment_id: row.id, p_password: pw.input.value });
          call.then(function (deleted) {
            if (deleted === null) return;
            if (deleted) {
              // 초점은 다음 댓글의 지우기 단추로 옮긴다 (없으면 앞 댓글, 댓글이 더 없으면 "댓글" 제목)
              var near = item.nextElementSibling || item.previousElementSibling;
              var nearDel = near ? near.querySelector('.board-comment-del') : null;
              miniClosed(close);
              item.remove();
              setCount(count - 1);
              if (!nearDel) { title.setAttribute('tabindex', '-1'); nearDel = title; }
              nearDel.focus({ preventScroll: true });
              return;
            }
            setError(pw.input, text.wrongPassword);
            pw.input.focus();
          }).catch(function () {
            status.textContent = text.cDelFailed;
            status.classList.add('is-error');
          }).then(function () {
            confirm.disabled = false;
            confirm.textContent = text.delConfirm;
          });
        });
      });
      return item;
    }

    // 댓글을 (다시) 불러와 그린다. 오래된 댓글이 위다
    function load() {
      return rpc('board_comment_list', { p_id: postId }).then(function (rows) {
        list.textContent = '';
        rows.forEach(function (row) { list.appendChild(commentItem(row)); });
        setCount(rows.length);
      }).catch(function () {
        note.textContent = text.cLoadFailed;
        note.classList.add('is-error');
      });
    }

    // 댓글 쓰는 칸: 둥근 표시 옆에 한 줄짜리 글 칸이 있고, 그 오른쪽에 작은 이름 칸, 비밀번호 칸, 올리기 단추가 한 줄로 붙는다.
    // 글이 길어지면 글 칸이 따라 커진다. 칸에 들어가면 아래에 안내 글이 나온다.
    // 이름과 비밀번호의 잘못은 칸이 좁아서 칸 아래가 아니라 맨 아래의 알림 줄에 보인다 (칸 아래의 글은 화면 낭독기만 읽는다).
    // 이름표는 화면에서 숨기고(화면 낭독기는 읽는다) 칸 안의 흐린 글로 보여 준다
    var author = field({ name: 'c-author', label: text.fAuthor, max: 30, autocomplete: 'nickname' });
    var password = field({ name: 'c-password', label: text.cPassword, type: 'password', max: 72, autocomplete: 'new-password' });
    var body = field({ name: 'c-body', label: text.cBody, rows: 1, max: 2000 });
    [[author, text.fAuthor], [password, text.password], [body, text.cPlaceholder]].forEach(function (pair) {
      pair[0].wrap.querySelector('label').className = 'sr-only';
      pair[0].input.setAttribute('placeholder', pair[1]);
    });
    [author, password].forEach(function (f) { f.wrap.querySelector('.field-error').classList.add('sr-only'); });

    // 사람에게는 보이지 않는 칸. 자동 프로그램이 채우면 올리지 않는다.
    var trapId = fieldId('c-website');
    var trap = el('input', { id: trapId, name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' });
    var trapWrap = el('div', { class: 'field-trap', 'aria-hidden': 'true' }, [
      el('label', { for: trapId, text: 'Leave this field empty' }),
      trap
    ]);

    var myFace = face('');
    var button = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: text.cPost, 'aria-label': text.cSubmit });
    var status = statusLine('');
    var form = el('form', { class: 'board-comment-form', novalidate: true }, [
      el('div', { class: 'board-comment-bar' }, [
        myFace,
        body.wrap,
        el('div', { class: 'board-comment-more' }, [author.wrap, password.wrap, button])
      ]),
      trapWrap,
      el('p', { class: 'field-hint', text: text.cNote }),
      status
    ]);

    // 글 칸의 높이를 글의 줄 수에 맞춘다 (가장 큰 높이는 style.css 에 있다)
    function fitBody() {
      body.input.style.height = 'auto';
      body.input.style.height = (body.input.scrollHeight + 2) + 'px';
    }
    body.input.addEventListener('input', fitBody);
    author.input.addEventListener('input', function () { setFace(myFace, author.input.value); });
    // 칸에 들어가면 나머지 칸을 펼친다. 한번 펼치면 그대로 둔다
    ['focusin', 'click', 'input'].forEach(function (type) {
      form.addEventListener(type, function () { form.classList.add('is-open'); });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;   // 올리는 중에는 다시 올리지 않는다

      var values = {
        author: author.input.value.trim(),
        password: password.input.value,
        body: body.input.value.trim()
      };
      // board_replies.sql 의 길이 제한과 같은 기준
      var checks = [
        [body.input, values.body.length >= 2, text.eComment],
        [author.input, values.author.length >= 1, text.eAuthor],
        [password.input, values.password.length >= 4, text.ePassword]
      ];
      var firstBad = null, firstMessage = '';
      checks.forEach(function (check) {
        setError(check[0], check[1] ? '' : check[2]);
        if (!check[1] && !firstBad) {
          firstBad = check[0];
          firstMessage = check[2];
        }
      });
      status.textContent = '';
      status.classList.remove('is-error');
      if (firstBad) {
        // 글 칸의 잘못은 글 칸 아래에 보인다. 이름과 비밀번호의 잘못은 여기 알림 줄에 보인다
        if (firstBad !== body.input) {
          status.textContent = firstMessage;
          status.classList.add('is-error');
        }
        firstBad.focus();
        return;
      }

      // 숨긴 칸이 채워져 있으면 자동 프로그램이다. 올리지 않고 칸만 비운다.
      if (trap.value) {
        body.input.value = '';
        return;
      }

      button.disabled = true;
      button.textContent = text.submitting;
      rpc('board_comment_write', {
        p_id: postId,
        p_author: values.author,
        p_body: values.body,
        p_password: values.password,
        p_lang: lang
      }).then(function () {
        // 이름은 남겨 둔다: 댓글을 이어서 쓰기 쉽다
        body.input.value = '';
        fitBody();
        password.input.value = '';
        status.textContent = text.cDone;
        return load();
      }, function (error) {
        status.textContent = writeError(error, text.cFailed);
        status.classList.add('is-error');
      }).then(function () {
        button.disabled = false;
        button.textContent = text.cPost;
      });
    });

    aheadTrack(load());   // 번역하는 동안에는 댓글이 다 그려진 뒤에 번역하게 한다 (위의 "미리 그려 두기")
    return el('section', { class: 'board-comments' }, [title, list, note, form]);
  }

  // ── 글쓰기 ───────────────────────────────

  // 글쓰기와 글 고치기가 한 화면을 쓴다. editing 이 { id, post } 이면 그 글을 고친다.
  //   손님 글쓰기: 제목 · 이름 · 글 비밀번호 · 내용 (문의는 비밀글 여부도)   → board_write
  //   손님 글 고치기: 제목 · 내용 · 글 비밀번호(확인용)                      → board_edit
  //   공지 쓰기·고치기: 제목 · 내용. 로그인한 관리자만 한다                  → board_notice_write, board_edit_session
  function showWrite(editing) {
    var old = editing ? editing.post : null;
    // 관리자 표로 하는 일: 공지 쓰기, 공지 고치기
    var asAdmin = editing ? old.board === 'notice' : isNotice;
    if (asAdmin && !adminToken) {
      show(backLink(), statusLine(text.noticeOnly, true), adminLine());
      return;
    }

    var title = field({ name: 'title', label: text.fTitle, max: 120 });
    var author = editing || asAdmin ? null
      : field({ name: 'author', label: text.fAuthor, hint: text.fAuthorHint, max: 30, autocomplete: 'nickname' });
    var password = asAdmin ? null
      : editing
        ? field({ name: 'password', label: text.fEditPassword, hint: text.fEditPasswordHint, type: 'password', max: 72, autocomplete: 'off' })
        : field({ name: 'password', label: text.fPassword, hint: text.fPasswordHint, type: 'password', max: 72, autocomplete: 'new-password' });
    var body = field({ name: 'body', label: text.fBody, rows: 10, max: 5000 });
    if (editing) {
      title.input.value = old.title || '';
      body.input.value = old.body || '';
    }
    var firstTitle = title.input.value;
    var firstBody = body.input.value;
    var at = panel;   // 목록에서 펼친 글을 고치면 그 칸 안에서 고친다

    var secret = null;
    var secretWrap = null;
    if (isInquiry && !editing) {
      secret = el('input', { id: 'bf-secret', name: 'secret', type: 'checkbox' });
      secretWrap = el('div', { class: 'field field-check' }, [
        secret,
        el('label', { for: 'bf-secret', text: text.fSecret })
      ]);
    }

    // 사람에게는 보이지 않는 칸. 자동 프로그램이 채우면 올리지 않는다.
    var trapId = fieldId('website');
    var trap = el('input', { id: trapId, name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' });
    var trapWrap = el('div', { class: 'field-trap', 'aria-hidden': 'true' }, [
      el('label', { for: trapId, text: 'Leave this field empty' }),
      trap
    ]);

    var submitText = editing ? text.editSave : text.submit;
    var button = el('button', { class: 'btn btn-primary', type: 'submit', text: submitText });
    var cancel = el('a', { class: 'btn btn-quiet', href: editing ? '?id=' + editing.id : './', text: text.cancel });
    var status = statusLine('');
    var form = el('form', { class: 'form-grid', novalidate: true }, [
      title.wrap,
      author ? author.wrap : null,
      editing || !password ? null : password.wrap,
      body.wrap,
      editing && password ? password.wrap : null,   // 고칠 때는 비밀번호를 맨 끝에서 묻는다
      secretWrap,
      trapWrap,
      // 공지에는 손님 글에 붙는 안내(개인정보, 저장 위치)가 없다
      asAdmin ? null : el('ul', { class: 'form-note' }, text.notes.map(function (note) { return el('li', { text: note }); }).concat([
        el('li', {}, [el('a', { href: '../privacy/', text: text.privacy })])
      ])),
      el('div', { class: 'board-actions' }, [button, cancel]),
      status
    ]);

    // 제목이나 내용을 쓰다가(고칠 때는 바꾸다가) 페이지를 떠나려 하면 브라우저가 한 번 물어본다 (새로 고침, 탭 닫기, 다른 링크).
    // 글을 올렸을 때와 취소를 눌렀을 때는 묻지 않는다
    var leaving = false;
    window.addEventListener('beforeunload', function (e) {
      if (leaving || !form.isConnected) return;
      if (title.input.value.trim() === firstTitle.trim() && body.input.value.trim() === firstBody.trim()) return;
      e.preventDefault();
      e.returnValue = '';
    });
    cancel.addEventListener('click', function (e) {
      leaving = true;
      if (!editing) return;
      // 고치기를 그만두면 페이지를 다시 읽지 않고 보던 글로 돌아간다 (비밀글의 비밀번호를 다시 묻지 않는다)
      e.preventDefault();
      drawPost(editing.id, old);
    });

    function fail(message) {
      status.textContent = message;
      status.classList.add('is-error');
      button.disabled = false;
      button.textContent = submitText;
    }
    // 관리자 로그인이 끝났을 때: 로그인을 풀고, 쓰던 글은 그대로 둔 채 알린다
    function expired() {
      adminExpired();
      fail(text.adminExpired);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;   // 올리는 중에는 다시 올리지 않는다

      var values = {
        title: title.input.value.trim(),
        author: author ? author.input.value.trim() : '',
        password: password ? password.input.value : '',
        body: body.input.value.trim()
      };
      // boards.sql 의 길이 제한과 같은 기준. 칸이 화면에 놓인 순서대로 본다
      var checks = [[title.input, values.title.length >= 2, text.eTitle]];
      if (author) checks.push([author.input, values.author.length >= 1, text.eAuthor]);
      if (password && !editing) checks.push([password.input, values.password.length >= 4, text.ePassword]);
      checks.push([body.input, values.body.length >= 5, text.eBody]);
      if (password && editing) checks.push([password.input, values.password.length >= 1, text.ePassword]);
      var firstBad = null;
      checks.forEach(function (check) {
        setError(check[0], check[1] ? '' : check[2]);
        if (!check[1] && !firstBad) firstBad = check[0];
      });
      status.textContent = '';
      status.classList.remove('is-error');
      if (firstBad) {
        firstBad.focus();
        return;
      }

      // 숨긴 칸이 채워져 있으면 자동 프로그램이다. 올리지 않고 목록으로 보낸다.
      if (trap.value) {
        leaving = true;
        window.location.href = './';
        return;
      }

      button.disabled = true;
      button.textContent = editing ? text.editSaving : text.submitting;

      if (editing) {
        var call = asAdmin
          ? rpc('board_edit_session', { p_id: editing.id, p_token: adminToken, p_title: values.title, p_body: values.body })
          : rpc('board_edit', { p_id: editing.id, p_password: values.password, p_title: values.title, p_body: values.body });
        call.then(function (result) {
          if (result === 'OK') {
            leaving = true;
            if (!alive(at)) return;   // 올리는 동안 이 글을 접었다
            panel = at;
            if (!at) window.scrollTo(0, 0);
            // 고친 글을 다시 읽는다. 비밀글은 방금 넣은 비밀번호로 연다
            showPost(editing.id, asAdmin ? null : values.password);
            return;
          }
          if (result === 'EXPIRED') { expired(); return; }
          if (result === 'WRONG') {
            button.disabled = false;
            button.textContent = submitText;
            setError(password.input, text.wrongPassword);
            password.input.focus();
            return;
          }
          fail(result === 'ANSWERED' ? text.editAnswered : result === 'NOT_FOUND' ? text.notFound
            : result === 'TOO_MANY_LINKS' ? text.tooManyLinks : text.editFailed);
        }).catch(function () {
          fail(text.editFailed);
        });
        return;
      }

      if (asAdmin) {
        rpc('board_notice_write', { p_token: adminToken, p_title: values.title, p_body: values.body, p_lang: lang }).then(function (data) {
          if (data.status === 'OK') {
            leaving = true;
            window.location.href = '?id=' + data.id;
            return;
          }
          if (data.status === 'EXPIRED') { expired(); return; }
          fail(text.writeFailed);
        }).catch(function () {
          fail(text.writeFailed);
        });
        return;
      }

      rpc('board_write', {
        p_board: board,
        p_title: values.title,
        p_author: values.author,
        p_body: values.body,
        p_password: values.password,
        p_secret: !!(secret && secret.checked),
        p_lang: lang
      }).then(function (newId) {
        leaving = true;
        window.location.href = '?id=' + newId;
      }).catch(function (error) {
        fail(writeError(error, text.writeFailed));
      });
    });

    show(backLink(), el('h2', { class: 'board-form-title', text: editing ? text.edit : text.writeTitle }), form);
    if (editing) {
      if (!at) {
        document.title = text.edit + ' | ' + pageTitle;
        window.scrollTo(0, 0);
      }
      title.input.focus();
    }
  }

  // ── 시작 ───────────────────────────────

  var postId = parseInt(params.get('id'), 10);
  // 페이지의 원래 제목 (예: 커뮤니티 | (주)엠송삼사). 글 하나를 볼 때 그 앞에 글 제목을 붙인다
  var pageTitle = document.title;

  // 주소에 맞는 화면을 그린다. 관리자가 로그인하거나 로그아웃하면 다시 부른다
  function start() {
    if (params.get('write')) showWrite();
    else if (postId > 0) showPost(postId);
    else showList();
  }
  start();
})();
