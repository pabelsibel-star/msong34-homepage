// 로그인 화면 (로그인, 회원가입, 비밀번호 재설정, 새 비밀번호, 로그인한 뒤의 내 계정)
// 페이지의 <div id="auth"> 안에 화면을 그린다. 서버와 주고받는 일은 assets/auth.js (window.MsAuth) 가 한다.
// 주소로 화면을 고른다:  ./ 로그인 · ?mode=signup 회원가입 · ?mode=reset 비밀번호 재설정 · ?mode=newpw 새 비밀번호
(function () {
  var root = document.getElementById('auth');
  var auth = window.MsAuth;
  if (!root || !auth) return;

  var lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
  var heading = document.getElementById('auth-title');
  var lead = document.getElementById('auth-lead');
  // 확인 메일의 링크나 소셜 로그인이 끝나고 돌아올 주소: 이 로그인 페이지 (물음표 뒤는 뺀다)
  var here = window.location.origin + window.location.pathname;
  var MIN_PASSWORD = 8;

  var text = lang === 'ko'
    ? {
        tLogin: '로그인',
        tSignup: '회원가입',
        tReset: '비밀번호 재설정',
        tNewpw: '새 비밀번호 정하기',
        tAccount: '내 계정',
        lLogin: '회원은 글 비밀번호 없이 글을 쓰고, 자기 글을 로그인만으로 열고 지울 수 있습니다. 로그인하지 않아도 게시판에 글을 쓸 수 있습니다.',
        lSignup: '이메일 주소로 가입합니다. 가입하지 않아도 게시판에 글을 쓸 수 있습니다.',
        lReset: '가입한 이메일 주소를 적으면 비밀번호를 다시 정하는 링크를 메일로 보냅니다.',
        lNewpw: '앞으로 쓸 비밀번호를 정하세요.',
        loading: '확인하는 중…',
        fEmail: '이메일',
        fPassword: '비밀번호',
        fNewPassword: '새 비밀번호',
        fPasswordHint: '8자 이상. 다른 곳에서 쓰는 비밀번호는 쓰지 마세요.',
        fName: '이름',
        fNameHint: '게시판에 글쓴이로 표시됩니다. 별명을 써도 됩니다.',
        login: '로그인',
        loggingIn: '로그인하는 중…',
        signup: '가입하기',
        signingUp: '가입하는 중…',
        sendReset: '메일 보내기',
        sending: '보내는 중…',
        savePassword: '비밀번호 저장',
        saving: '저장하는 중…',
        toSignup: '회원가입',
        toReset: '비밀번호를 잊었습니다',
        toLogin: '로그인 화면으로',
        orWith: '다른 계정으로 로그인',
        google: 'Google 계정으로 계속하기',
        kakao: '카카오 계정으로 계속하기',
        socialNote: 'Google이나 카카오로 계속하면 그 계정의 이메일 주소와 이름이 저장됩니다.',
        consentTitle: '개인정보 수집·이용 안내',
        consentItems: [
          '모으는 것: 이메일 주소, 이름(별명), 비밀번호(암호화해서 저장)',
          '쓰는 곳: 회원 확인, 게시판의 글쓴이 표시',
          '보관 기간: 회원 탈퇴 때까지. 탈퇴는 admin@msong34.com 으로 요청하세요.',
          '저장 위치: 클라우드 데이터베이스 Supabase(일본 도쿄 리전)',
          '동의하지 않으면 가입할 수 없습니다. 가입하지 않아도 게시판은 쓸 수 있습니다.'
        ],
        consent: '위 내용을 읽었고 동의합니다.',
        eEmail: '이메일 주소를 바르게 입력하세요.',
        ePassword: '비밀번호를 입력하세요.',
        ePasswordShort: '비밀번호를 8자 이상 입력하세요.',
        eName: '이름을 입력하세요.',
        eConsent: '가입하려면 동의해야 합니다.',
        confirmSent: '확인 메일을 보냈습니다. 메일에 있는 링크를 누르면 가입이 끝납니다. 메일이 보이지 않으면 스팸함을 확인하세요.',
        resetSent: '가입한 주소라면 메일을 보냈습니다. 메일에 있는 링크를 눌러 새 비밀번호를 정하세요.',
        welcome: '가입이 끝났습니다.',
        passwordChanged: '비밀번호를 바꿨습니다.',
        hello: function (name) { return name + ' 님, 로그인되어 있습니다.'; },
        logout: '로그아웃',
        changePassword: '비밀번호 바꾸기',
        community: '커뮤니티',
        inquiry: '문의 게시판',
        leave: '회원 탈퇴는 admin@msong34.com 으로 요청하세요.',
        needLogin: '링크가 만료되었습니다. 비밀번호 재설정 메일을 다시 받으세요.',
        errors: {
          invalid_credentials: '이메일이나 비밀번호가 맞지 않습니다.',
          email_not_confirmed: '아직 메일 확인이 끝나지 않았습니다. 받은 메일에 있는 링크를 눌러 주세요.',
          user_already_exists: '이미 가입한 이메일입니다. 로그인하세요.',
          weak_password: '비밀번호가 너무 쉽습니다. 8자 이상으로 다시 정하세요.',
          same_password: '지금 쓰는 비밀번호와 다른 비밀번호를 정하세요.',
          rate: '요청이 너무 많습니다. 잠시 뒤에 다시 해 주세요.',
          bad_email: '이메일 주소를 다시 확인하세요.',
          not_authorized: '지금은 이 주소로 메일을 보낼 수 없습니다. admin@msong34.com 으로 알려 주세요.',
          signup_disabled: '지금은 회원가입을 받지 않습니다.',
          bad_link: '링크가 만료되었거나 이미 쓴 링크입니다. 다시 요청하세요.',
          provider: '이 로그인 방법은 아직 쓸 수 없습니다.',
          other: '처리하지 못했습니다. 인터넷 연결을 확인하고 다시 해 주세요.'
        }
      }
    : {
        tLogin: 'Log in',
        tSignup: 'Sign up',
        tReset: 'Reset your password',
        tNewpw: 'Set a new password',
        tAccount: 'My account',
        lLogin: 'Members write posts without a post password, and open and delete their own posts just by logging in. You can also write on the boards without logging in.',
        lSignup: 'Sign up with your email address. You can also write on the boards without signing up.',
        lReset: 'Enter the email address you signed up with. We will email you a link to set a new password.',
        lNewpw: 'Set the password you will use from now on.',
        loading: 'Checking…',
        fEmail: 'Email',
        fPassword: 'Password',
        fNewPassword: 'New password',
        fPasswordHint: 'At least 8 characters. Do not reuse a password from another site.',
        fName: 'Name',
        fNameHint: 'Shown as the author on the boards. A nickname is fine.',
        login: 'Log in',
        loggingIn: 'Logging in…',
        signup: 'Sign up',
        signingUp: 'Signing up…',
        sendReset: 'Send the email',
        sending: 'Sending…',
        savePassword: 'Save password',
        saving: 'Saving…',
        toSignup: 'Sign up',
        toReset: 'I forgot my password',
        toLogin: 'Back to log in',
        orWith: 'Log in with another account',
        google: 'Continue with Google',
        kakao: 'Continue with Kakao',
        socialNote: 'If you continue with Google or Kakao, the email address and name of that account are stored.',
        consentTitle: 'How we use your personal information',
        consentItems: [
          'What we collect: email address, name (nickname), password (stored encrypted)',
          'What we use it for: to identify members and to show the author on the boards',
          'How long we keep it: until you close your account. To close it, write to admin@msong34.com.',
          'Where it is stored: Supabase, a cloud database (Tokyo region)',
          'If you do not agree, you cannot sign up. You can still use the boards without signing up.'
        ],
        consent: 'I have read this and I agree.',
        eEmail: 'Enter a valid email address.',
        ePassword: 'Enter your password.',
        ePasswordShort: 'Enter a password of at least 8 characters.',
        eName: 'Enter your name.',
        eConsent: 'You must agree to sign up.',
        confirmSent: 'We sent you a confirmation email. Open the link in it to finish signing up. If you cannot find it, check your spam folder.',
        resetSent: 'If that address has an account, we sent an email. Open the link in it to set a new password.',
        welcome: 'You are signed up.',
        passwordChanged: 'Your password was changed.',
        hello: function (name) { return 'You are logged in as ' + name + '.'; },
        logout: 'Log out',
        changePassword: 'Change password',
        community: 'Community',
        inquiry: 'Inquiries',
        leave: 'To close your account, write to admin@msong34.com.',
        needLogin: 'That link has expired. Ask for the password reset email again.',
        errors: {
          invalid_credentials: 'The email or password is not correct.',
          email_not_confirmed: 'Your email is not confirmed yet. Open the link in the email we sent you.',
          user_already_exists: 'That email already has an account. Log in instead.',
          weak_password: 'That password is too easy to guess. Use at least 8 characters.',
          same_password: 'Choose a password that is different from your current one.',
          rate: 'Too many requests. Try again in a moment.',
          bad_email: 'Check the email address.',
          not_authorized: 'We cannot send email to that address right now. Tell us at admin@msong34.com.',
          signup_disabled: 'Sign-ups are closed right now.',
          bad_link: 'That link has expired or was already used. Ask for a new one.',
          provider: 'That way of logging in is not available yet.',
          other: 'That did not work. Check your connection and try again.'
        }
      };

  // 서버가 준 오류 이름을 화면에 보일 글로 바꾼다
  var errorKeys = {
    invalid_credentials: 'invalid_credentials',
    invalid_grant: 'invalid_credentials',
    email_not_confirmed: 'email_not_confirmed',
    user_already_exists: 'user_already_exists',
    email_exists: 'user_already_exists',
    weak_password: 'weak_password',
    same_password: 'same_password',
    over_email_send_rate_limit: 'rate',
    over_request_rate_limit: 'rate',
    email_address_invalid: 'bad_email',
    validation_failed: 'bad_email',
    email_address_not_authorized: 'not_authorized',
    signup_disabled: 'signup_disabled',
    email_provider_disabled: 'signup_disabled',
    otp_expired: 'bad_link',
    access_denied: 'bad_link',
    bad_link: 'bad_link',
    session_not_found: 'bad_link',
    provider_disabled: 'provider',
    validation_failed_provider: 'provider'
  };
  function errorText(code, status) {
    if (status === 429) return text.errors.rate;
    return text.errors[errorKeys[code] || 'other'];
  }

  // ── 도구 (board.js 와 같은 방식) ───────────────────────────────

  // 사용자가 적은 글은 항상 textContent 로만 넣는다 (HTML 로 해석하지 않는다).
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

  // 화면을 바꾼다: 제목, 설명, 그 아래 내용
  function show(title, leadText, nodes) {
    heading.textContent = title;
    document.title = title + ' | ' + (lang === 'ko' ? '(주)엠송삼사' : 'MSong34 Inc.');
    lead.textContent = leadText || '';
    lead.hidden = !leadText;
    root.textContent = '';
    nodes.forEach(function (node) {
      if (node) root.appendChild(node);
    });
  }

  function statusLine(message, isError) {
    return el('p', { class: 'form-status' + (isError ? ' is-error' : ''), role: 'status', text: message });
  }

  // 글자 칸 하나 (이름표 · 도움말 · 입력 · 오류)
  function field(opts) {
    var id = 'af-' + opts.name;
    var input = el('input', {
      id: id,
      name: opts.name,
      type: opts.type || 'text',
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

  function isEmail(value) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value); }

  // 칸을 검사한다. checks: [입력, 맞는가, 틀렸을 때 글]. 틀린 칸이 있으면 첫 칸에 커서를 두고 false
  function validate(checks) {
    var firstBad = null;
    checks.forEach(function (check) {
      setError(check[0], check[1] ? '' : check[2]);
      if (!check[1] && !firstBad) firstBad = check[0];
    });
    if (firstBad) firstBad.focus();
    return !firstBad;
  }

  // 양식 하나: 보내는 동안 단추를 잠그고, 실패하면 까닭을 보인다
  function form(children, button, busyText, onSubmit) {
    var status = statusLine('');
    var idleText = button.textContent;
    var node = el('form', { class: 'form-grid', novalidate: true }, children.concat([
      el('div', { class: 'board-actions' }, [button]),
      status
    ]));
    node.addEventListener('submit', function (e) {
      e.preventDefault();
      if (button.disabled) return;   // 보내는 중에는 다시 보내지 않는다
      status.textContent = '';
      status.classList.remove('is-error');
      var work = onSubmit();
      if (!work) return;
      button.disabled = true;
      button.textContent = busyText;
      work.catch(function (error) {
        status.textContent = errorText(error.code, error.status);
        status.classList.add('is-error');
      }).then(function () {
        button.disabled = false;
        button.textContent = idleText;
      });
    });
    return node;
  }

  function links(items) {
    return el('p', { class: 'auth-links' }, items.map(function (item) {
      return el('a', { href: item[0], text: item[1] });
    }));
  }

  // 로그인이 끝난 뒤: 보던 페이지가 있으면 그리로, 없으면 내 계정 화면
  function done(notice) {
    if (!auth.goBack()) showAccount(notice);
  }

  // ── 로그인 ───────────────────────────────

  function showLogin(notice, isError) {
    var email = field({ name: 'email', label: text.fEmail, type: 'email', max: 254, autocomplete: 'username' });
    var password = field({ name: 'password', label: text.fPassword, type: 'password', max: 72, autocomplete: 'current-password' });
    var button = el('button', { class: 'btn btn-primary', type: 'submit', text: text.login });

    var node = form([email.wrap, password.wrap], button, text.loggingIn, function () {
      var values = { email: email.input.value.trim(), password: password.input.value };
      if (!validate([
        [email.input, isEmail(values.email), text.eEmail],
        [password.input, values.password.length > 0, text.ePassword]
      ])) return null;
      return auth.signIn(values.email, values.password).then(function () { done(); });
    });

    // Google · 카카오 단추: 서버에서 그 로그인 방법을 켜 두었을 때만 보인다
    var social = el('div', { class: 'auth-social', hidden: true });
    auth.settings().then(function (settings) {
      var on = (settings && settings.external) || {};
      var buttons = [['google', text.google], ['kakao', text.kakao]].filter(function (item) {
        return on[item[0]];
      }).map(function (item) {
        var b = el('button', { class: 'btn btn-line', type: 'button', text: item[1] });
        b.addEventListener('click', function () { auth.oauth(item[0], here); });
        return b;
      });
      if (!buttons.length) return;
      social.appendChild(el('h2', { class: 'auth-social-title', text: text.orWith }));
      buttons.forEach(function (b) { social.appendChild(b); });
      social.appendChild(el('p', { class: 'field-hint', text: text.socialNote }));
      social.hidden = false;
    });

    show(text.tLogin, text.lLogin, [
      notice ? statusLine(notice, isError) : null,
      node,
      links([['?mode=signup', text.toSignup], ['?mode=reset', text.toReset]]),
      social
    ]);
  }

  // ── 회원가입 ───────────────────────────────

  function showSignup() {
    var name = field({ name: 'name', label: text.fName, hint: text.fNameHint, max: 30, autocomplete: 'nickname' });
    var email = field({ name: 'email', label: text.fEmail, type: 'email', max: 254, autocomplete: 'username' });
    var password = field({ name: 'password', label: text.fPassword, hint: text.fPasswordHint, type: 'password', max: 72, autocomplete: 'new-password' });

    var consent = el('input', { id: 'af-consent', name: 'consent', type: 'checkbox', required: true, 'aria-describedby': 'af-consent-error' });
    var consentWrap = el('div', { class: 'field field-check' }, [
      consent,
      el('label', { for: 'af-consent', text: text.consent }),
      el('p', { class: 'field-error auth-check-error', id: 'af-consent-error', hidden: true })
    ]);
    consent.addEventListener('change', function () { setError(consent, ''); });
    var notice = el('div', { class: 'auth-consent' }, [
      el('h2', { class: 'auth-consent-title', text: text.consentTitle }),
      el('ul', { class: 'form-note' }, text.consentItems.map(function (item) { return el('li', { text: item }); }))
    ]);

    // 사람에게는 보이지 않는 칸. 자동 프로그램이 채우면 가입시키지 않는다.
    var trap = el('input', { id: 'af-website', name: 'website', type: 'text', tabindex: '-1', autocomplete: 'off' });
    var trapWrap = el('div', { class: 'field-trap', 'aria-hidden': 'true' }, [
      el('label', { for: 'af-website', text: 'Leave this field empty' }),
      trap
    ]);

    var button = el('button', { class: 'btn btn-primary', type: 'submit', text: text.signup });
    var node = form([name.wrap, email.wrap, password.wrap, notice, consentWrap, trapWrap], button, text.signingUp, function () {
      var values = { name: name.input.value.trim(), email: email.input.value.trim(), password: password.input.value };
      if (!validate([
        [name.input, values.name.length >= 1, text.eName],
        [email.input, isEmail(values.email), text.eEmail],
        [password.input, values.password.length >= MIN_PASSWORD, text.ePasswordShort],
        [consent, consent.checked, text.eConsent]
      ])) return null;
      if (trap.value) {
        showSent(text.tSignup, text.confirmSent);
        return null;
      }
      return auth.signUp(values.email, values.password, values.name, here).then(function (result) {
        if (result.signedIn) done(text.welcome);
        else showSent(text.tSignup, text.confirmSent);
      });
    });

    show(text.tSignup, text.lSignup, [node, links([['./', text.toLogin]])]);
  }

  // 메일을 보냈다는 안내
  function showSent(title, message) {
    show(title, '', [statusLine(message), links([['./', text.toLogin]])]);
  }

  // ── 비밀번호 재설정 메일 ───────────────────────────────

  function showReset() {
    var email = field({ name: 'email', label: text.fEmail, type: 'email', max: 254, autocomplete: 'username' });
    var button = el('button', { class: 'btn btn-primary', type: 'submit', text: text.sendReset });
    var node = form([email.wrap], button, text.sending, function () {
      var value = email.input.value.trim();
      if (!validate([[email.input, isEmail(value), text.eEmail]])) return null;
      // 가입한 주소인지 아닌지는 알려 주지 않는다: 어느 쪽이든 같은 안내를 보인다
      return auth.recover(value, here).then(function () {
        showSent(text.tReset, text.resetSent);
      });
    });
    show(text.tReset, text.lReset, [node, links([['./', text.toLogin]])]);
  }

  // ── 새 비밀번호 (메일의 링크로 들어왔거나, 내 계정에서 바꿀 때) ───────────────────────────────

  function showNewPassword() {
    if (!auth.user()) {
      showLogin(text.needLogin, true);
      return;
    }
    var password = field({ name: 'password', label: text.fNewPassword, hint: text.fPasswordHint, type: 'password', max: 72, autocomplete: 'new-password' });
    var button = el('button', { class: 'btn btn-primary', type: 'submit', text: text.savePassword });
    var node = form([password.wrap], button, text.saving, function () {
      var value = password.input.value;
      if (!validate([[password.input, value.length >= MIN_PASSWORD, text.ePasswordShort]])) return null;
      return auth.setPassword(value).then(function () {
        showAccount(text.passwordChanged);
      });
    });
    show(text.tNewpw, text.lNewpw, [node, links([['./', text.tAccount]])]);
  }

  // ── 내 계정 (로그인한 상태) ───────────────────────────────

  function showAccount(notice) {
    var user = auth.user();
    if (!user) {
      showLogin();
      return;
    }
    var logout = el('button', { class: 'btn btn-quiet btn-small', type: 'button', text: text.logout });
    logout.addEventListener('click', function () {
      logout.disabled = true;
      auth.signOut().then(function () { window.location.href = './'; });
    });
    show(text.tAccount, '', [
      notice ? statusLine(notice) : null,
      el('div', { class: 'auth-who' }, [
        el('p', { class: 'auth-who-name', text: text.hello(user.name) }),
        el('p', { class: 'auth-who-email', text: user.email })
      ]),
      el('div', { class: 'board-actions' }, [
        el('a', { class: 'btn btn-primary btn-small', href: '../community/', text: text.community }),
        el('a', { class: 'btn btn-line btn-small', href: '../inquiry/', text: text.inquiry }),
        logout
      ]),
      links([['?mode=newpw', text.changePassword]]),
      el('p', { class: 'field-hint auth-leave', text: text.leave })
    ]);
  }

  // ── 시작 ───────────────────────────────

  var params = new URLSearchParams(window.location.search);
  var mode = params.get('mode');
  var urlError = params.get('error');

  show(text.tLogin, '', [statusLine(text.loading)]);
  // 메일의 링크나 소셜 로그인을 거쳐 돌아온 것이면 그 결과를 먼저 본다
  auth.landed.then(function (result) {
    if (result && result.error) showLogin(errorText(result.error), true);
    else if (result && result.type === 'recovery') showNewPassword();
    else if (result && result.type === 'signup') done(text.welcome);
    else if (result) done();
    else if (urlError) showLogin(errorText(urlError), true);
    else if (mode === 'newpw') showNewPassword();
    else if (auth.user()) showAccount();
    else if (mode === 'signup') showSignup();
    else if (mode === 'reset') showReset();
    else showLogin();
  });
})();
