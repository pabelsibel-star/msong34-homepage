// 게시판 (커뮤니티, 문의)
// 페이지의 <div id="board" data-board="community|inquiry"> 안에 화면을 그린다.
// 주소로 화면을 고른다:  ./ 목록(검색 포함) · ?id=12 글 보기 · ?write=1 글쓰기
// 커뮤니티 글 아래에는 댓글이 붙는다. 문의 글에는 관리자가 답변을 단다.
// DB 쪽 규칙은 supabase/boards.sql 과 supabase/board_replies.sql 에 있다.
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
  var PAGE_SIZE = 10;

  var text = lang === 'ko'
    ? {
        loading: '불러오는 중…',
        loadFailed: '글을 불러오지 못했습니다. 잠시 뒤 페이지를 새로 고쳐 주세요.',
        count: function (n) { return '전체 ' + n + '건'; },
        write: '글쓰기',
        empty: '아직 글이 없습니다. 첫 글을 써 보세요.',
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
        delLead: '지우려면 글을 쓸 때 정한 비밀번호를 입력하세요. 지운 글은 되돌릴 수 없습니다.',
        delConfirm: '지우기',
        deleting: '지우는 중…',
        cancel: '취소',
        writeTitle: '글쓰기',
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
          '광고·불법 글은 엠송삼사가 지울 수 있습니다.'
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
        cEmpty: '아직 댓글이 없습니다. 첫 댓글을 써 보세요.',
        cLoadFailed: '댓글을 불러오지 못했습니다. 잠시 뒤 페이지를 새로 고쳐 주세요.',
        cBody: '댓글',
        cPlaceholder: '댓글을 써 보세요',
        cPassword: '댓글 비밀번호',
        cNote: '댓글 비밀번호는 4자 이상입니다. 댓글을 지울 때 필요합니다. 댓글은 누구나 볼 수 있습니다.',
        cSubmit: '댓글 올리기',
        cDone: '댓글을 올렸습니다.',
        eComment: '댓글을 2자 이상 입력하세요.',
        cFailed: '댓글을 올리지 못했습니다. 인터넷 연결을 확인하고 다시 올려 주세요.',
        cDel: '지우기',
        cDelFailed: '댓글을 지우지 못했습니다. 잠시 뒤 다시 해 주세요.',
        aWrite: '관리자 답변',
        aEdit: '답변 고치기',
        aLead: '엠송삼사 관리자만 답변을 달 수 있습니다.',
        aBody: '답변',
        aPassword: '관리자 비밀번호',
        aSubmit: '답변 올리기',
        eAnswer: '답변을 2자 이상 입력하세요.',
        eAdminPassword: '관리자 비밀번호를 입력하세요.',
        aWrong: '관리자 비밀번호가 맞지 않습니다.',
        aLocked: '틀린 비밀번호가 여러 번 들어와 잠겼습니다. 10분 뒤에 다시 해 주세요.',
        aNoPassword: '관리자 비밀번호가 아직 정해지지 않았습니다.',
        aFailed: '답변을 올리지 못했습니다. 잠시 뒤 다시 해 주세요.',
        adminOpen: '관리자로 열기',
        guestOpen: '글 비밀번호로 열기',
        adminLockedLead: '비밀글입니다. 관리자 비밀번호를 입력하세요.'
      }
    : {
        loading: 'Loading…',
        loadFailed: 'The posts could not be loaded. Reload the page in a moment.',
        count: function (n) { return n === 1 ? '1 post' : n + ' posts'; },
        write: 'Write a post',
        empty: 'No posts yet. Write the first one.',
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
        delLead: 'To delete, enter the password you set when you wrote the post. A deleted post cannot be restored.',
        delConfirm: 'Delete',
        deleting: 'Deleting…',
        cancel: 'Cancel',
        writeTitle: 'Write a post',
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
          'MSong34 may delete spam or illegal posts.'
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
        cEmpty: 'No comments yet. Write the first one.',
        cLoadFailed: 'The comments could not be loaded. Reload the page in a moment.',
        cBody: 'Comment',
        cPlaceholder: 'Write a comment',
        cPassword: 'Comment password',
        cNote: 'The comment password needs at least 4 characters. You need it to delete the comment. Anyone can read your comment.',
        cSubmit: 'Post comment',
        cDone: 'Your comment is posted.',
        eComment: 'Write a comment of at least 2 characters.',
        cFailed: 'The comment was not saved. Check your connection and post it again.',
        cDel: 'Delete',
        cDelFailed: 'The comment was not deleted. Try again in a moment.',
        aWrite: 'Admin answer',
        aEdit: 'Edit answer',
        aLead: 'Only an MSong34 administrator can answer.',
        aBody: 'Answer',
        aPassword: 'Admin password',
        aSubmit: 'Post answer',
        eAnswer: 'Write an answer of at least 2 characters.',
        eAdminPassword: 'Enter the admin password.',
        aWrong: 'That admin password does not match.',
        aLocked: 'Too many wrong passwords came in, so this is locked. Try again in 10 minutes.',
        aNoPassword: 'The admin password is not set yet.',
        aFailed: 'The answer was not saved. Try again in a moment.',
        adminOpen: 'Open as administrator',
        guestOpen: 'Open with the post password',
        adminLockedLead: 'This is a secret post. Enter the admin password.'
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

  function show() {
    root.textContent = '';
    for (var i = 0; i < arguments.length; i++) {
      if (arguments[i]) root.appendChild(arguments[i]);
    }
  }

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

  function backLink() {
    return el('p', { class: 'board-back' }, [el('a', { href: './', text: text.back })]);
  }

  // 글자 칸 하나 (이름표 · 도움말 · 입력 · 오류)
  function field(opts) {
    var id = 'bf-' + opts.name;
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
  function listItem(row, i) {
    return el('li', { style: '--i:' + i }, [
      el('a', { href: '?id=' + row.id }, [
        el('span', {
          class: 'board-item-title' + (row.is_secret ? ' is-secret' : ''),
          text: row.is_secret ? text.secretTitle : shownTitle(row.title)
        }),
        el('span', { class: 'board-item-meta' }, [
          el('span', { text: row.author }),
          el('span', { text: formatDate(row.created_at) }),
          isInquiry ? badge(row.answered) : null
        ])
      ])
    ]);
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

        var items = rows.map(function (row, i) { return listItem(row, notice ? i + 1 : i); });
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
              var item = listItem(row, i);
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

    show(
      el('div', { class: 'board-bar' }, [
        form,
        el('a', { class: 'btn btn-primary btn-small', href: '?write=1', text: text.write })
      ]),
      area
    );
    draw('');
  }

  // ── 글 보기 ───────────────────────────────

  // 관리자 비밀번호. 맞다고 확인되면 이 화면이 떠 있는 동안만 기억한다.
  // 어디에도 저장하지 않는다: 페이지를 새로 고치거나 다른 글로 가면 사라진다.
  var adminPass = null;

  function showPost(id, password) {
    if (!password) show(statusLine(text.loading));
    return rpc('board_read', { p_id: id, p_password: password || null }).then(function (rows) {
      var post = rows[0];
      if (!post) {
        show(backLink(), statusLine(text.notFound, true));
        return;
      }
      if (post.locked) {
        // 관리자 비밀번호를 이미 확인했으면 그것으로 연다 (비밀글에 답변을 단 뒤 다시 그릴 때)
        if (!password && adminPass) return showPostAsAdmin(id, adminPass);
        showLocked(id, password ? text.wrongPassword : '', false);
        return;
      }
      drawPost(id, post);
    }).catch(function () {
      show(backLink(), statusLine(text.loadFailed, true));
    });
  }

  // 관리자 비밀번호로 글을 읽는다 (비밀글도 열린다)
  function showPostAsAdmin(id, password) {
    return rpc('board_read_admin', { p_id: id, p_admin_password: password }).then(function (data) {
      if (data.status === 'OK') {
        adminPass = password;
        drawPost(id, data.post);
        return;
      }
      adminPass = null;
      if (data.status === 'NOT_FOUND') {
        show(backLink(), statusLine(text.notFound, true));
        return;
      }
      showLocked(id, adminMessage(data.status), true);
    }).catch(function () {
      show(backLink(), statusLine(text.loadFailed, true));
    });
  }

  // DB 가 돌려준 관리자 확인 결과를 화면의 말로 바꾼다
  function adminMessage(status) {
    if (status === 'WRONG') return text.aWrong;
    if (status === 'LOCKED') return text.aLocked;
    if (status === 'NO_PASSWORD') return text.aNoPassword;
    return text.aFailed;
  }

  // 읽어 온 글을 그린다. 문의 글에는 답변, 커뮤니티 글에는 댓글이 붙는다
  function drawPost(id, post) {
    var inquiryPost = post.board === 'inquiry';
    var article = el('article', { class: 'board-post' }, [
      el('h2', { text: shownTitle(post.title) }),
      el('p', { class: 'board-item-meta' }, [
        el('span', { text: post.author }),
        el('span', { text: formatDate(post.created_at) }),
        post.is_secret ? el('span', { text: text.secretMark }) : null,
        inquiryPost ? badge(!!post.answer) : null
      ]),
      el('p', { class: 'board-body', text: post.body })
    ]);

    var answer = null;
    if (inquiryPost) {
      answer = post.answer
        ? el('section', { class: 'board-answer' }, [
            el('h3', { text: text.answerTitle }),
            el('p', { class: 'board-item-meta' }, [el('span', { text: formatDate(post.answered_at) })]),
            el('p', { class: 'board-body', text: post.answer })
          ])
        : el('p', { class: 'board-noanswer', text: text.noAnswer });
    }

    show(backLink(), article, answer, deleteBox(id, post), inquiryPost ? null : commentsBox(id));
  }

  // 비밀글: 비밀번호를 받아 다시 읽는다.
  // message 는 비밀번호 칸 아래에 보일 말 (틀렸을 때 등). asAdmin 이 true 면 관리자 비밀번호로 연다
  function showLocked(id, message, asAdmin) {
    var pw = field({
      name: 'open-password',
      label: asAdmin ? text.aPassword : text.password,
      type: 'password',
      max: 72,
      autocomplete: asAdmin ? 'current-password' : 'off'
    });
    var button = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: text.open });
    // 글 비밀번호로 여는 화면과 관리자 비밀번호로 여는 화면을 오가는 단추
    var swap = el('button', {
      class: 'btn btn-quiet btn-small',
      type: 'button',
      text: asAdmin ? text.guestOpen : text.adminOpen
    });
    var form = el('form', { class: 'form-grid board-lock', novalidate: true }, [
      el('p', { text: asAdmin ? text.adminLockedLead : text.lockedLead }),
      pw.wrap,
      el('div', { class: 'board-actions' }, [button, swap])
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;
      if (!pw.input.value) {
        setError(pw.input, asAdmin ? text.eAdminPassword : text.ePassword);
        pw.input.focus();
        return;
      }
      button.disabled = true;
      if (asAdmin) showPostAsAdmin(id, pw.input.value);
      else showPost(id, pw.input.value);
    });
    swap.addEventListener('click', function () { showLocked(id, '', !asAdmin); });
    show(backLink(), form);
    if (message) setError(pw.input, message);
    pw.input.focus();
  }

  // 관리자 답변 쓰기·고치기 (문의 글). 답변과 관리자 비밀번호를 받아 올린다.
  // 비밀번호는 DB 함수 board_answer_admin 이 확인한다. onCancel 은 취소를 눌렀을 때 할 일
  function answerForm(id, post, onCancel) {
    var body = field({ name: 'answer', label: text.aBody, rows: 8, max: 5000 });
    body.input.value = post.answer || '';
    var pw = field({ name: 'admin-password', label: text.aPassword, type: 'password', max: 72, autocomplete: 'current-password' });
    if (adminPass) pw.input.value = adminPass;
    var submit = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: text.aSubmit });
    var cancel = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.cancel });
    var status = statusLine('');
    var form = el('form', { class: 'form-grid board-answer-form', novalidate: true }, [
      el('p', { text: text.aLead }),
      body.wrap,
      pw.wrap,
      el('div', { class: 'board-actions' }, [submit, cancel]),
      status
    ]);

    cancel.addEventListener('click', onCancel);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (submit.disabled) return;
      var answer = body.input.value.trim();
      var pass = pw.input.value;
      var checks = [
        [body.input, answer.length >= 2, text.eAnswer],
        [pw.input, pass.length >= 1, text.eAdminPassword]
      ];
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

      function failed(message) {
        status.textContent = message;
        status.classList.add('is-error');
      }
      submit.disabled = true;
      submit.textContent = text.submitting;
      rpc('board_answer_admin', { p_id: id, p_answer: answer, p_admin_password: pass }).then(function (result) {
        if (result === 'OK') {
          adminPass = pass;
          showPost(id);   // 글을 다시 읽어 답변과 답변 시각을 보여 준다
          return;
        }
        if (result === 'WRONG') {
          adminPass = null;
          setError(pw.input, text.aWrong);
          pw.input.focus();
        } else {
          failed(adminMessage(result));
        }
        submit.disabled = false;
        submit.textContent = text.aSubmit;
      }).catch(function () {
        failed(text.aFailed);
        submit.disabled = false;
        submit.textContent = text.aSubmit;
      });
    });
    return form;
  }

  // 글 아래의 단추. 글 지우기: 누르면 비밀번호 칸이 열린다. 문의 글에는 관리자 답변 단추도 있다
  function deleteBox(id, post) {
    var box = el('div', { class: 'board-actions' });
    var openButton = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.del });
    box.appendChild(openButton);

    if (post.board === 'inquiry') {
      var answerButton = el('button', {
        class: 'btn btn-quiet btn-small',
        type: 'button',
        text: post.answer ? text.aEdit : text.aWrite
      });
      box.appendChild(answerButton);
      answerButton.addEventListener('click', function () {
        var form = answerForm(id, post, function () { form.replaceWith(deleteBox(id, post)); });
        box.replaceWith(form);
        form.querySelector('textarea').focus();
      });
    }

    openButton.addEventListener('click', function () {
      var pw = field({ name: 'delete-password', label: text.password, type: 'password', max: 72, autocomplete: 'off' });
      var confirm = el('button', { class: 'btn btn-danger btn-small', type: 'submit', text: text.delConfirm });
      var cancel = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.cancel });
      var status = statusLine('');
      var form = el('form', { class: 'form-grid board-delete', novalidate: true }, [
        el('p', { text: text.delLead }),
        pw.wrap,
        el('div', { class: 'board-actions' }, [confirm, cancel]),
        status
      ]);
      box.replaceWith(form);
      pw.input.focus();

      cancel.addEventListener('click', function () {
        form.replaceWith(deleteBox(id, post));
      });
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        if (confirm.disabled) return;
        if (!pw.input.value) {
          setError(pw.input, text.ePassword);
          pw.input.focus();
          return;
        }
        confirm.disabled = true;
        confirm.textContent = text.deleting;
        rpc('board_delete', { p_id: id, p_password: pw.input.value }).then(function (deleted) {
          if (deleted) {
            window.location.href = './';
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

  // ── 댓글 (커뮤니티) ───────────────────────────────

  // 커뮤니티 글 아래에 붙는다. 누구나 로그인 없이 쓴다: 이름과 댓글 비밀번호를 적고, 지울 때 그 비밀번호를 쓴다.
  // 문의 글에는 댓글이 없다 (답변은 관리자만 단다).
  function commentsBox(postId) {
    // 글쓴이 옆의 둥근 표시. 이름의 첫 글자를 넣는다. 이름이 없으면 사람 모양을 넣는다
    var PERSON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">' +
      '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7z"/></svg>';
    function setFace(face, name) {
      var first = Array.from ? Array.from(String(name || '').trim())[0] : String(name || '').trim().charAt(0);
      if (first) face.textContent = first.toUpperCase();
      else face.innerHTML = PERSON;   // 정해 둔 그림이다. 사용자가 쓴 글은 여기 넣지 않는다
    }
    function face(name) {
      var node = el('span', { class: 'board-comment-face', 'aria-hidden': 'true' });
      setFace(node, name);
      return node;
    }
    var title = el('h3', { text: text.cTitle(0) });
    var list = el('ul', { class: 'board-comments-list', hidden: true });
    // 댓글이 없을 때와 불러오지 못했을 때의 말
    var note = el('p', { class: 'board-comments-note', role: 'status', text: text.loading });
    var count = 0;

    function setCount(n) {
      count = n;
      title.textContent = text.cTitle(n);
      list.hidden = !n;
      note.classList.remove('is-error');
      note.textContent = n ? '' : text.cEmpty;
    }

    function commentItem(row) {
      var delButton = el('button', { class: 'board-comment-del', type: 'button', text: text.cDel });
      var main = el('div', { class: 'board-comment-main' }, [
        el('p', { class: 'board-item-meta' }, [
          el('span', { class: 'board-comment-author', text: row.author }),
          el('span', { text: formatDate(row.created_at) }),
          delButton
        ]),
        el('p', { class: 'board-comment-body', text: row.body })
      ]);
      var item = el('li', {}, [face(row.author), main]);

      // 지우기: 누르면 그 댓글 아래에 비밀번호 칸이 열린다
      delButton.addEventListener('click', function () {
        var pw = field({ name: 'cdel-' + row.id, label: text.cPassword, type: 'password', max: 72, autocomplete: 'off' });
        var confirm = el('button', { class: 'btn btn-danger btn-small', type: 'submit', text: text.delConfirm });
        var cancel = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.cancel });
        var status = statusLine('');
        var form = el('form', { class: 'form-grid board-delete', novalidate: true }, [
          pw.wrap,
          el('div', { class: 'board-actions' }, [confirm, cancel]),
          status
        ]);
        main.appendChild(form);
        delButton.hidden = true;
        pw.input.focus();

        cancel.addEventListener('click', function () {
          form.remove();
          delButton.hidden = false;
          delButton.focus();
        });
        form.addEventListener('submit', function (e) {
          e.preventDefault();
          if (confirm.disabled) return;
          if (!pw.input.value) {
            setError(pw.input, text.ePassword);
            pw.input.focus();
            return;
          }
          confirm.disabled = true;
          confirm.textContent = text.deleting;
          status.textContent = '';
          status.classList.remove('is-error');
          rpc('board_comment_delete', { p_comment_id: row.id, p_password: pw.input.value }).then(function (deleted) {
            if (deleted) {
              item.remove();
              setCount(count - 1);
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

    // 댓글 쓰는 칸: 둥근 표시 옆에 한 줄짜리 글 칸 하나만 보인다. 글이 길어지면 칸이 따라 커진다.
    // 그 칸에 들어가면 아래에 이름, 댓글 비밀번호, 올리기 단추가 펼쳐진다.
    // 이름표는 화면에서 숨기고(화면 낭독기는 읽는다) 칸 안의 흐린 글로 보여 준다
    var author = field({ name: 'c-author', label: text.fAuthor, max: 30, autocomplete: 'nickname' });
    var password = field({ name: 'c-password', label: text.cPassword, type: 'password', max: 72, autocomplete: 'new-password' });
    var body = field({ name: 'c-body', label: text.cBody, rows: 1, max: 2000 });
    [[author, text.fAuthor], [password, text.cPassword], [body, text.cPlaceholder]].forEach(function (pair) {
      pair[0].wrap.querySelector('label').className = 'sr-only';
      pair[0].input.setAttribute('placeholder', pair[1]);
    });

    // 사람에게는 보이지 않는 칸. 자동 프로그램이 채우면 올리지 않는다.
    var trap = el('input', { id: 'bf-c-website', name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' });
    var trapWrap = el('div', { class: 'field-trap', 'aria-hidden': 'true' }, [
      el('label', { for: 'bf-c-website', text: 'Leave this field empty' }),
      trap
    ]);

    var myFace = face('');
    var button = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: text.cSubmit });
    var status = statusLine('');
    var form = el('form', { class: 'board-comment-form', novalidate: true }, [
      el('div', { class: 'board-comment-bar' }, [myFace, body.wrap]),
      el('div', { class: 'board-comment-more' }, [author.wrap, password.wrap, button]),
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
        status.textContent = error.message === 'RATE_LIMIT' ? text.rateLimit : text.cFailed;
        status.classList.add('is-error');
      }).then(function () {
        button.disabled = false;
        button.textContent = text.cSubmit;
      });
    });

    load();
    return el('section', { class: 'board-comments' }, [title, list, note, form]);
  }

  // ── 글쓰기 ───────────────────────────────

  function showWrite() {
    var title = field({ name: 'title', label: text.fTitle, max: 120 });
    var author = field({ name: 'author', label: text.fAuthor, hint: text.fAuthorHint, max: 30, autocomplete: 'nickname' });
    var password = field({ name: 'password', label: text.fPassword, hint: text.fPasswordHint, type: 'password', max: 72, autocomplete: 'new-password' });
    var body = field({ name: 'body', label: text.fBody, rows: 10, max: 5000 });

    var secret = null;
    var secretWrap = null;
    if (isInquiry) {
      secret = el('input', { id: 'bf-secret', name: 'secret', type: 'checkbox' });
      secretWrap = el('div', { class: 'field field-check' }, [
        secret,
        el('label', { for: 'bf-secret', text: text.fSecret })
      ]);
    }

    // 사람에게는 보이지 않는 칸. 자동 프로그램이 채우면 올리지 않는다.
    var trap = el('input', { id: 'bf-website', name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' });
    var trapWrap = el('div', { class: 'field-trap', 'aria-hidden': 'true' }, [
      el('label', { for: 'bf-website', text: 'Leave this field empty' }),
      trap
    ]);

    var button = el('button', { class: 'btn btn-primary', type: 'submit', text: text.submit });
    var status = statusLine('');
    var form = el('form', { class: 'form-grid', novalidate: true }, [
      title.wrap,
      author.wrap,
      password.wrap,
      body.wrap,
      secretWrap,
      trapWrap,
      el('ul', { class: 'form-note' }, text.notes.map(function (note) { return el('li', { text: note }); })),
      el('div', { class: 'board-actions' }, [
        button,
        el('a', { class: 'btn btn-quiet', href: './', text: text.cancel })
      ]),
      status
    ]);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;   // 올리는 중에는 다시 올리지 않는다

      var values = {
        title: title.input.value.trim(),
        author: author.input.value.trim(),
        password: password.input.value,
        body: body.input.value.trim()
      };
      // boards.sql 의 길이 제한과 같은 기준
      var checks = [
        [title.input, values.title.length >= 2, text.eTitle],
        [author.input, values.author.length >= 1, text.eAuthor],
        [password.input, values.password.length >= 4, text.ePassword],
        [body.input, values.body.length >= 5, text.eBody]
      ];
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
        window.location.href = './';
        return;
      }

      button.disabled = true;
      button.textContent = text.submitting;
      rpc('board_write', {
        p_board: board,
        p_title: values.title,
        p_author: values.author,
        p_body: values.body,
        p_password: values.password,
        p_secret: !!(secret && secret.checked),
        p_lang: lang
      }).then(function (newId) {
        window.location.href = '?id=' + newId;
      }).catch(function (error) {
        status.textContent = error.message === 'RATE_LIMIT' ? text.rateLimit : text.writeFailed;
        status.classList.add('is-error');
        button.disabled = false;
        button.textContent = text.submit;
      });
    });

    show(backLink(), el('h2', { class: 'board-form-title', text: text.writeTitle }), form);
  }

  // ── 시작 ───────────────────────────────

  var params = new URLSearchParams(window.location.search);
  var postId = parseInt(params.get('id'), 10);
  if (params.get('write')) showWrite();
  else if (postId > 0) showPost(postId);
  else showList();
})();
