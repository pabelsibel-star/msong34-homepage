// 로그인 (회원) — 모든 페이지가 이 파일을 쓴다.
// 로그인은 Supabase Auth 가 맡는다. 이 파일은 그 서버와 주고받는 일과, 로그인 상태를 기억하는 일을 한다.
//   로그인 화면은 assets/login.js (페이지: login/, ko/login/)
//   머리글의 로그인·로그아웃 메뉴는 assets/layout.js 가 넣고, 이 파일이 움직이게 한다
//   게시판은 assets/board.js 가 MsAuth.token() 으로 받은 값을 함께 보내 회원임을 알린다
//
// 다른 파일에서 쓰는 법: window.MsAuth
//   MsAuth.user()            지금 로그인한 회원 { id, email, name }. 로그인하지 않았으면 null
//   MsAuth.token()           서버에 보낼 로그인 증표(Promise). 로그인하지 않았으면 null
//   MsAuth.signIn(이메일, 비밀번호) · signUp(이메일, 비밀번호, 이름, 돌아올 주소) · signOut()
//   MsAuth.recover(이메일, 돌아올 주소) · setPassword(새 비밀번호) · oauth('google' | 'kakao', 돌아올 주소)
//   MsAuth.landed            메일의 링크나 소셜 로그인을 거쳐 이 페이지로 돌아왔을 때의 결과(Promise)
//
// 이 파일은 머리글(layout.js) 다음, main.js · board.js · login.js 보다 앞에 넣는다.
(function () {
  if (!window.fetch || !window.URLSearchParams) return;

  // 공개용(publishable) 키라서 여기 적어도 된다. secret 키는 절대 여기 넣지 않는다.
  var AUTH = 'https://rvhdaenuazhlzxylagjg.supabase.co/auth/v1/';
  var KEY = 'sb_publishable_6i7t_SssnrcZju317e_C3A_3-kczIMW';

  var STORE = 'ms-auth';          // 로그인 상태를 적어 두는 곳 (localStorage). layout.js 도 이 이름을 읽는다
  var RETURN = 'ms-auth-return';  // 로그인한 뒤 돌아갈 페이지 (sessionStorage)

  // ── 로그인 상태 기억하기 ───────────────────────────────

  // 저장소를 막아 둔 브라우저에서는 이 페이지를 보는 동안만 기억한다
  var memory = null;

  function read() {
    var session = memory;
    try { session = JSON.parse(window.localStorage.getItem(STORE)); } catch (e) {}
    return session && session.access_token && session.refresh_token ? session : null;
  }

  function write(session) {
    memory = session;
    try {
      if (session) window.localStorage.setItem(STORE, JSON.stringify(session));
      else window.localStorage.removeItem(STORE);
    } catch (e) {}
    paintNav();
  }

  // 화면에 보일 이름: 가입할 때 적은 이름, 소셜 계정의 이름, 없으면 이메일의 @ 앞부분
  function nameOf(user) {
    var meta = (user && user.user_metadata) || {};
    var name = meta.name || meta.full_name || meta.nickname || meta.preferred_username || meta.user_name ||
      String((user && user.email) || '').split('@')[0];
    return String(name || '').trim().slice(0, 30);
  }

  // 서버가 준 로그인 결과를 적어 둔다
  function keep(data) {
    var user = data.user || {};
    var session = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      // 증표가 끝나는 시각(초). 서버가 알려 주지 않으면 지금부터 남은 시간으로 계산한다
      expires_at: data.expires_at || Math.floor(Date.now() / 1000) + (Number(data.expires_in) || 3600),
      user: { id: user.id, email: user.email || '', name: nameOf(user) }
    };
    write(session);
    return session;
  }

  // ── 서버와 주고받기 ───────────────────────────────

  // 실패하면 Error 를 던진다. error.code 는 서버가 준 오류 이름, error.status 는 HTTP 상태 번호
  function call(path, opts) {
    opts = opts || {};
    var headers = { apikey: KEY, 'Content-Type': 'application/json' };
    if (opts.token) headers.Authorization = 'Bearer ' + opts.token;
    return fetch(AUTH + path, {
      method: opts.method || 'POST',
      headers: headers,
      body: opts.body ? JSON.stringify(opts.body) : undefined
    }).then(function (res) {
      return res.text().then(function (raw) {
        var data = {};
        try { data = raw ? JSON.parse(raw) : {}; } catch (e) {}
        if (!res.ok) {
          var error = new Error(data.msg || data.error_description || data.message || 'HTTP ' + res.status);
          error.code = data.error_code || data.error || '';
          error.status = res.status;
          throw error;
        }
        return data;
      });
    });
  }

  // 로그인 증표. 끝나기 1분 전부터는 새것으로 바꿔서 준다.
  var refreshing = null;
  function token() {
    var session = read();
    if (!session) return Promise.resolve(null);
    if (session.expires_at - 60 > Date.now() / 1000) return Promise.resolve(session.access_token);
    if (!refreshing) {
      refreshing = call('token?grant_type=refresh_token', { body: { refresh_token: session.refresh_token } })
        .then(function (data) { return keep(data).access_token; })
        .catch(function (error) {
          // 다른 탭이 먼저 새것으로 바꿨으면 그것을 쓴다
          var now = read();
          if (now && now.refresh_token !== session.refresh_token) return now.access_token;
          // 서버가 거절했으면 로그인이 풀린 것이다. 인터넷이 끊긴 것이면 기억은 그대로 둔다
          if (error.status >= 400 && error.status < 500) write(null);
          return null;
        })
        .then(function (value) { refreshing = null; return value; });
    }
    return refreshing;
  }

  function signIn(email, password) {
    return call('token?grant_type=password', { body: { email: email, password: password } }).then(keep);
  }

  // 회원가입. 확인 메일을 눌러야 가입이 끝나는 설정이면 로그인되지 않은 채로 끝난다 (signedIn: false).
  // redirect: 확인 메일의 링크를 누르면 돌아올 주소
  function signUp(email, password, name, redirect) {
    return call('signup?redirect_to=' + encodeURIComponent(redirect), {
      body: { email: email, password: password, data: { name: name } }
    }).then(function (data) {
      if (data.access_token) keep(data);
      return { signedIn: !!data.access_token };
    });
  }

  // 로그아웃. 서버에 알리지 못해도 이 브라우저의 기억은 지운다
  function signOut() {
    return token().then(function (value) {
      if (!value) return null;
      return call('logout?scope=local', { token: value }).catch(function () {});
    }).then(function () { write(null); });
  }

  // 비밀번호 재설정 메일 보내기
  function recover(email, redirect) {
    return call('recover?redirect_to=' + encodeURIComponent(redirect), { body: { email: email } });
  }

  // 새 비밀번호 정하기 (로그인한 상태에서만 된다)
  function setPassword(password) {
    return token().then(function (value) {
      if (!value) {
        var error = new Error('no session');
        error.code = 'session_not_found';
        throw error;
      }
      return call('user', { method: 'PUT', token: value, body: { password: password } });
    });
  }

  // Google · 카카오 로그인: 그 회사의 로그인 화면으로 갔다가 redirect 주소로 돌아온다
  function oauth(provider, redirect) {
    window.location.href = AUTH + 'authorize?provider=' + encodeURIComponent(provider) +
      '&redirect_to=' + encodeURIComponent(redirect);
  }

  // 서버 설정: 어떤 로그인 방법이 켜져 있는지 (Google, 카카오 단추를 보일지 정하는 데 쓴다)
  var settingsReady = null;
  function settings() {
    if (!settingsReady) settingsReady = call('settings', { method: 'GET' }).catch(function () { return {}; });
    return settingsReady;
  }

  // ── 메일의 링크나 소셜 로그인을 거쳐 돌아왔을 때 ───────────────────────────────
  // 서버는 결과를 주소의 # 뒤에 붙여 돌려보낸다 (#access_token=…, 실패하면 #error=…).
  // 그것을 읽어 로그인 상태로 적어 두고, 주소에서는 바로 지운다.
  // 돌려주는 값: 없으면 null · 성공 { type: 'signup' | 'recovery' | 'login' } · 실패 { error: 오류 이름 }
  function takeLanding() {
    var hash = new URLSearchParams(window.location.hash.slice(1));
    var query = new URLSearchParams(window.location.search);
    var failed = hash.get('error_code') || hash.get('error') || query.get('error_code');
    var access = hash.get('access_token');
    var refresh = hash.get('refresh_token');
    if (!failed && !access) return Promise.resolve(null);

    // 주소에 남지 않게 지운다 (증표가 방문 기록이나 화면에 남으면 안 된다)
    if (window.history && window.history.replaceState) {
      ['error', 'error_code', 'error_description'].forEach(function (key) { query.delete(key); });
      var rest = query.toString();
      window.history.replaceState(null, '', window.location.pathname + (rest ? '?' + rest : ''));
    }
    if (failed) return Promise.resolve({ error: String(failed).replace(/[^a-z0-9_]/gi, '').slice(0, 40) });
    if (!refresh) return Promise.resolve({ error: 'bad_link' });

    // 받은 증표가 진짜인지 서버에 물어본 다음에만 받아들인다
    return call('user', { method: 'GET', token: access }).then(function (user) {
      keep({ access_token: access, refresh_token: refresh, expires_in: hash.get('expires_in'), user: user });
      return { type: hash.get('type') || 'login' };
    }).catch(function () {
      return { error: 'bad_link' };
    });
  }

  // ── 로그인한 뒤 돌아갈 페이지 ───────────────────────────────

  // 로그인 화면으로 가기 전에, 지금 보던 페이지를 적어 둔다
  function rememberReturn() {
    if (document.getElementById('auth')) return;   // 로그인 화면에서는 적지 않는다
    try { window.sessionStorage.setItem(RETURN, window.location.pathname + window.location.search); } catch (e) {}
  }

  // 적어 둔 페이지로 돌아간다. 적어 둔 것이 없으면 false 를 돌려주고 아무것도 하지 않는다.
  // 이 사이트 안의 주소(/ 로 시작)만 받는다: 다른 사이트로 보내는 데 쓰이지 않게.
  function goBack() {
    var path = null;
    try {
      path = window.sessionStorage.getItem(RETURN);
      window.sessionStorage.removeItem(RETURN);
    } catch (e) {}
    if (!path || path.charAt(0) !== '/' || path.charAt(1) === '/' || path.charAt(1) === '\\') return false;
    window.location.href = path;
    return true;
  }

  // ── 머리글의 로그인 · 로그아웃 메뉴 ───────────────────────────────

  function navLink() { return document.querySelector('a.nav-login'); }

  // 로그인했으면 "로그아웃", 아니면 "로그인"으로 보인다. 이름은 글자로만 넣는다 (HTML 로 해석하지 않는다)
  function paintNav() {
    var link = navLink();
    if (!link) return;
    var session = read();
    link.textContent = link.getAttribute(session ? 'data-out' : 'data-in');
    if (session && session.user.email) link.title = session.user.name + ' (' + session.user.email + ')';
    else link.removeAttribute('title');
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[data-login]') : null;
    if (!link) return;
    // 머리글 메뉴는 로그인한 상태에서 누르면 로그아웃이다
    if (link.classList.contains('nav-login') && read()) {
      e.preventDefault();
      signOut().then(function () { window.location.reload(); });
      return;
    }
    rememberReturn();
  });

  // 다른 탭에서 로그인·로그아웃하면 이 탭의 메뉴도 맞춘다
  window.addEventListener('storage', function (e) {
    if (e.key === STORE) paintNav();
  });

  var landed = takeLanding().then(function (result) {
    // 로그인 화면이 아닌 곳으로 돌아왔으면 (서버에 돌아올 주소가 등록되지 않았을 때) 로그인 화면으로 넘긴다:
    // 새 비밀번호를 정해야 하거나, 실패한 까닭을 알려야 할 때
    if (result && !document.getElementById('auth')) {
      var link = navLink();
      var next = result.error ? '?error=' + encodeURIComponent(result.error) : result.type === 'recovery' ? '?mode=newpw' : '';
      if (link && next) window.location.href = link.getAttribute('href') + next;
    }
    return result;
  });

  paintNav();

  window.MsAuth = {
    user: function () { var session = read(); return session ? session.user : null; },
    token: token,
    signIn: signIn,
    signUp: signUp,
    signOut: signOut,
    recover: recover,
    setPassword: setPassword,
    oauth: oauth,
    settings: settings,
    landed: landed,
    goBack: goBack
  };
})();
