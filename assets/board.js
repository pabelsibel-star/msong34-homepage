// 게시판 (커뮤니티, 문의)
// 페이지의 <div id="board" data-board="community|inquiry"> 안에 화면을 그린다.
// 주소로 화면을 고른다:  ./ 목록 · ?page=2 목록 2쪽 · ?id=12 글 보기 · ?write=1 글쓰기
// DB 쪽 규칙은 supabase/boards.sql 에 있다.
// 로그인한 회원(assets/auth.js 의 MsAuth)은 글 비밀번호 없이 쓰고, 자기 글을 로그인만으로 열고 지운다.
// 관리자는 모든 글을 열고 지우고, 문의에 답변을 단다. 손님은 전처럼 이름과 글 비밀번호로 쓴다.
(function () {
  var root = document.getElementById('board');
  if (!root || !window.fetch || !window.URLSearchParams) return;

  // 공개용(publishable) 키라서 여기 적어도 된다.
  // 이 키로는 boards.sql 의 함수만 부를 수 있고 테이블은 직접 읽지 못한다.
  // secret 키는 절대 여기 넣지 않는다.
  var API = 'https://rvhdaenuazhlzxylagjg.supabase.co/rest/v1/rpc/';
  var KEY = 'sb_publishable_6i7t_SssnrcZju317e_C3A_3-kczIMW';

  var board = root.getAttribute('data-board');
  var lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
  var isInquiry = board === 'inquiry';
  var PAGE_SIZE = 15;

  // 로그인 (assets/auth.js). 그 파일이 없거나 로그인하지 않았으면 손님이다
  var auth = window.MsAuth || null;
  var member = auth ? auth.user() : null;

  var text = lang === 'ko'
    ? {
        loading: '불러오는 중…',
        loadFailed: '글을 불러오지 못했습니다. 잠시 뒤 페이지를 새로 고쳐 주세요.',
        count: function (n) { return '전체 ' + n + '건'; },
        write: '글쓰기',
        empty: '아직 글이 없습니다. 첫 글을 써 보세요.',
        secretTitle: '비밀글입니다',
        secretMark: '비밀글',
        answered: '답변 완료',
        waiting: '답변 대기',
        prev: '이전',
        next: '다음',
        pageOf: function (p, t) { return p + ' / ' + t + '쪽'; },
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
        delLeadOwn: '이 글을 지웁니다. 지운 글은 되돌릴 수 없습니다.',
        delConfirm: '지우기',
        deleting: '지우는 중…',
        cancel: '취소',
        lockedMember: '비밀글입니다. 글쓴이와 엠송삼사만 볼 수 있습니다.',
        lockedLogin: '글쓴이라면 로그인하세요.',
        login: '로그인',
        guestHint: '회원은 글 비밀번호 없이 글을 쓸 수 있습니다.',
        asMember: function (name) { return name + ' 님으로 로그인했습니다. 글 비밀번호 없이 쓰고, 로그인만으로 지울 수 있습니다.'; },
        signedOut: '로그인이 풀렸습니다. 다시 로그인한 뒤에 올려 주세요.',
        answerLabel: '답변 (관리자)',
        answerHint: '문의한 사람에게 보이는 답변입니다. 비우고 저장하면 답변이 지워집니다.',
        answerSave: '답변 저장',
        answerSaving: '저장하는 중…',
        answerFailed: '답변을 저장하지 못했습니다. 잠시 뒤 다시 해 주세요.',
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
        delFailed: '글을 지우지 못했습니다. 잠시 뒤 다시 해 주세요.'
      }
    : {
        loading: 'Loading…',
        loadFailed: 'The posts could not be loaded. Reload the page in a moment.',
        count: function (n) { return n === 1 ? '1 post' : n + ' posts'; },
        write: 'Write a post',
        empty: 'No posts yet. Write the first one.',
        secretTitle: 'Secret post',
        secretMark: 'Secret',
        answered: 'Answered',
        waiting: 'Waiting for an answer',
        prev: 'Previous',
        next: 'Next',
        pageOf: function (p, t) { return 'Page ' + p + ' of ' + t; },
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
        delLeadOwn: 'This deletes the post. A deleted post cannot be restored.',
        delConfirm: 'Delete',
        deleting: 'Deleting…',
        cancel: 'Cancel',
        lockedMember: 'This is a secret post. Only the author and MSong34 can read it.',
        lockedLogin: 'If you wrote it, log in.',
        login: 'Log in',
        guestHint: 'Members can write without a post password.',
        asMember: function (name) { return 'You are logged in as ' + name + '. You write without a post password, and you can delete the post just by logging in.'; },
        signedOut: 'You were logged out. Log in again, then post.',
        answerLabel: 'Answer (admin)',
        answerHint: 'The person who asked sees this answer. Save it empty to remove the answer.',
        answerSave: 'Save answer',
        answerSaving: 'Saving…',
        answerFailed: 'The answer was not saved. Try again in a moment.',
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
        delFailed: 'The post was not deleted. Try again in a moment.'
      };

  // ── 도구 ───────────────────────────────

  // 사용자가 쓴 글은 항상 textContent 로만 넣는다 (HTML 로 해석하지 않는다).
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

  // 로그인했으면 로그인 증표를 함께 보낸다. 그래야 서버가 회원(또는 관리자)인 줄 안다.
  function rpc(name, args) {
    function send(token) {
      var headers = { apikey: KEY, 'Content-Type': 'application/json' };
      if (token) headers.Authorization = 'Bearer ' + token;
      return fetch(API + name, {
        method: 'POST',
        headers: headers,
        body: JSON.stringify(args)
      });
    }
    var ready = auth ? auth.token() : Promise.resolve(null);
    return ready.then(function (token) {
      return send(token).then(function (res) {
        // 서버가 증표를 받아 주지 않으면(401) 손님으로 한 번 더 보낸다:
        // 로그인에 문제가 있어도 목록과 공개 글은 보여야 한다
        return res.status === 401 && token ? send(null) : res;
      });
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

  // 로그인 화면으로 가는 링크. data-login 이 있으면 auth.js 가 지금 페이지를 적어 두었다가 로그인 뒤에 돌아온다
  function loginLine(message) {
    return el('p', { class: 'board-member' }, [
      el('span', { text: message + ' ' }),
      el('a', { href: '../login/', 'data-login': true, text: text.login })
    ]);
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

  function showList(page) {
    show(statusLine(text.loading));
    rpc('board_list', { p_board: board, p_page: page, p_size: PAGE_SIZE }).then(function (rows) {
      var total = rows.length ? Number(rows[0].total) : 0;
      var pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

      var bar = el('div', { class: 'board-bar' }, [
        el('p', { class: 'board-count', text: text.count(total) }),
        el('a', { class: 'btn btn-primary btn-small', href: '?write=1', text: text.write })
      ]);

      if (!rows.length) {
        show(bar, el('p', { class: 'board-empty', text: text.empty }));
        return;
      }

      // --i 는 줄 순서: 목록이 뜰 때 위에서 아래로 차례로 나타나는 데 쓴다 (style.css 의 board-flow-down)
      var list = el('ul', { class: 'board-list' }, rows.map(function (row, i) {
        return el('li', { style: '--i:' + i }, [
          el('a', { href: '?id=' + row.id }, [
            el('span', {
              class: 'board-item-title' + (row.is_secret ? ' is-secret' : ''),
              // 비밀글의 제목은 글쓴이 본인과 관리자에게만 온다. 그 밖에는 비어서 온다
              text: row.title == null ? text.secretTitle : row.title
            }),
            el('span', { class: 'board-item-meta' }, [
              el('span', { text: row.author }),
              el('span', { text: formatDate(row.created_at) }),
              isInquiry ? badge(row.answered) : null
            ])
          ])
        ]);
      }));

      var pager = pages > 1
        ? el('nav', { class: 'board-pager', 'aria-label': text.pageOf(page, pages) }, [
            page > 1 ? el('a', { href: '?page=' + (page - 1), text: text.prev }) : null,
            el('span', { text: text.pageOf(page, pages) }),
            page < pages ? el('a', { href: '?page=' + (page + 1), text: text.next }) : null
          ])
        : null;

      show(bar, list, pager);
    }).catch(function () {
      show(statusLine(text.loadFailed, true));
    });
  }

  // ── 글 보기 ───────────────────────────────

  function showPost(id, password) {
    if (!password) show(statusLine(text.loading));
    // 문의 게시판에서 로그인한 사람은 관리자인지도 함께 물어본다 (답변 칸을 보일지 정한다)
    var adminReady = member && isInquiry
      ? rpc('board_is_admin', {}).catch(function () { return false; })
      : Promise.resolve(false);
    return Promise.all([
      rpc('board_read', { p_id: id, p_password: password || null }),
      adminReady
    ]).then(function (results) {
      var post = results[0][0];
      var isAdmin = results[1] === true;
      if (!post) {
        show(backLink(), statusLine(text.notFound, true));
        return;
      }
      if (post.locked) {
        showLocked(id, !!password, post.has_password);
        return;
      }

      var article = el('article', { class: 'board-post' }, [
        el('h2', { text: post.title }),
        el('p', { class: 'board-item-meta' }, [
          el('span', { text: post.author }),
          el('span', { text: formatDate(post.created_at) }),
          post.is_secret ? el('span', { text: text.secretMark }) : null,
          isInquiry ? badge(!!post.answer) : null
        ]),
        el('p', { class: 'board-body', text: post.body })
      ]);

      var answer = null;
      if (isInquiry) {
        answer = post.answer
          ? el('section', { class: 'board-answer' }, [
              el('h3', { text: text.answerTitle }),
              el('p', { class: 'board-item-meta' }, [el('span', { text: formatDate(post.answered_at) })]),
              el('p', { class: 'board-body', text: post.answer })
            ])
          : el('p', { class: 'board-noanswer', text: text.noAnswer });
      }

      show(backLink(), article, answer, isAdmin ? answerBox(id, post, password) : null, deleteBox(id, post));
    }).catch(function () {
      show(backLink(), statusLine(text.loadFailed, true));
    });
  }

  // 비밀글: 비밀번호를 받아 다시 읽는다.
  // 회원이 쓴 비밀글은 글 비밀번호가 없다: 글쓴이가 로그인해야 열린다
  function showLocked(id, wasWrong, hasPassword) {
    if (!hasPassword) {
      show(
        backLink(),
        el('p', { class: 'board-noanswer', text: text.lockedMember }),
        member ? null : loginLine(text.lockedLogin)
      );
      return;
    }
    var pw = field({ name: 'open-password', label: text.password, type: 'password', max: 72, autocomplete: 'off' });
    var button = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: text.open });
    var form = el('form', { class: 'form-grid board-lock', novalidate: true }, [
      el('p', { text: text.lockedLead }),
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
    show(backLink(), form);
    if (wasWrong) setError(pw.input, text.wrongPassword);
    pw.input.focus();
  }

  // 답변 달기 (관리자만 보인다). 서버도 관리자인지 다시 확인한다
  function answerBox(id, post, password) {
    var answer = field({ name: 'answer', label: text.answerLabel, hint: text.answerHint, rows: 6, max: 5000 });
    answer.input.removeAttribute('required');   // 비우고 저장하면 답변을 지운다
    answer.input.value = post.answer || '';
    var button = el('button', { class: 'btn btn-primary btn-small', type: 'submit', text: text.answerSave });
    var status = statusLine('');
    var form = el('form', { class: 'form-grid board-answer-form', novalidate: true }, [
      answer.wrap,
      el('div', { class: 'board-actions' }, [button]),
      status
    ]);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      button.textContent = text.answerSaving;
      rpc('board_answer', { p_id: id, p_answer: answer.input.value }).then(function () {
        return showPost(id, password);
      }).catch(function () {
        status.textContent = text.answerFailed;
        status.classList.add('is-error');
        button.disabled = false;
        button.textContent = text.answerSave;
      });
    });
    return form;
  }

  // 글 지우기: 단추를 누르면 비밀번호 칸이 열린다.
  // 글쓴이 본인(회원)과 관리자는 비밀번호 없이 지운다. 한 번 더 묻기만 한다.
  // 회원이 쓴 글은 글 비밀번호가 없으므로 다른 사람에게는 지우기 단추가 없다.
  function deleteBox(id, post) {
    var needPassword = !post.can_manage;
    if (needPassword && !post.has_password) return null;
    var box = el('div', { class: 'board-actions' });
    var openButton = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.del });
    box.appendChild(openButton);

    openButton.addEventListener('click', function () {
      var pw = needPassword
        ? field({ name: 'delete-password', label: text.password, type: 'password', max: 72, autocomplete: 'off' })
        : null;
      var confirm = el('button', { class: 'btn btn-danger btn-small', type: 'submit', text: text.delConfirm });
      var cancel = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.cancel });
      var status = statusLine('');
      var form = el('form', { class: 'form-grid board-delete', novalidate: true }, [
        el('p', { text: needPassword ? text.delLead : text.delLeadOwn }),
        pw ? pw.wrap : null,
        el('div', { class: 'board-actions' }, [confirm, cancel]),
        status
      ]);
      box.replaceWith(form);
      (pw ? pw.input : cancel).focus();

      cancel.addEventListener('click', function () {
        form.replaceWith(deleteBox(id, post));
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
        rpc('board_delete', { p_id: id, p_password: pw ? pw.input.value : null }).then(function (deleted) {
          if (deleted) {
            window.location.href = './';
            return;
          }
          if (pw) {
            setError(pw.input, text.wrongPassword);
            pw.input.focus();
          } else {
            // 로그인이 풀렸거나 이미 지워진 글이다
            status.textContent = text.delFailed;
            status.classList.add('is-error');
          }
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

  // ── 글쓰기 ───────────────────────────────

  function showWrite() {
    var title = field({ name: 'title', label: text.fTitle, max: 120 });
    var author = field({ name: 'author', label: text.fAuthor, hint: text.fAuthorHint, max: 30, autocomplete: 'nickname' });
    // 회원은 글 비밀번호 칸이 없다. 이름 칸에는 가입할 때 적은 이름을 미리 넣는다 (고칠 수 있다)
    var password = member
      ? null
      : field({ name: 'password', label: text.fPassword, hint: text.fPasswordHint, type: 'password', max: 72, autocomplete: 'new-password' });
    var body = field({ name: 'body', label: text.fBody, rows: 10, max: 5000 });
    if (member) author.input.value = member.name;
    var who = member
      ? el('p', { class: 'board-member', text: text.asMember(member.name) })
      : loginLine(text.guestHint);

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
      who,
      title.wrap,
      author.wrap,
      password ? password.wrap : null,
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
        password: password ? password.input.value : null,
        body: body.input.value.trim()
      };
      // boards.sql 의 길이 제한과 같은 기준
      var checks = [
        [title.input, values.title.length >= 2, text.eTitle],
        [author.input, values.author.length >= 1, text.eAuthor],
        password ? [password.input, values.password.length >= 4, text.ePassword] : null,
        [body.input, values.body.length >= 5, text.eBody]
      ].filter(Boolean);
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
        // 회원으로 쓰던 중에 로그인이 풀리면 서버는 글 비밀번호가 없다고 거절한다
        status.textContent = error.message === 'RATE_LIMIT' ? text.rateLimit
          : member && error.message === 'BAD_PASSWORD' ? text.signedOut
          : text.writeFailed;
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
  else showList(Math.max(1, parseInt(params.get('page'), 10) || 1));
})();
