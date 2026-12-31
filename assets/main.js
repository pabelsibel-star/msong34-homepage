// 모바일 메뉴 열기·닫기
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  var label = toggle.querySelector('.nav-toggle-label');
  // 단추 글자는 페이지 언어(<html lang>)를 따른다
  var text = document.documentElement.lang === 'ko'
    ? { open: '메뉴 열기', close: '메뉴 닫기' }
    : { open: 'Open menu', close: 'Close menu' };

  function setOpen(open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    label.textContent = open ? text.close : text.open;
  }

  toggle.addEventListener('click', function () {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  // 메뉴를 고르면 닫는다
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
})();

// 첫 화면 연결 그림: 마우스 위치에 맞춰 살짝 기울인다
(function () {
  var hero = document.querySelector('.hero');
  var map = document.querySelector('.netmap');
  if (!hero || !map || !window.matchMedia) return;
  // 움직임 줄이기를 켠 사람과 마우스가 없는 기기에서는 하지 않는다
  if (!window.matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

  hero.addEventListener('pointermove', function (e) {
    var r = map.getBoundingClientRect();
    var x = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
    var y = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
    map.style.setProperty('--tilt-y', (x * 22).toFixed(2) + 'deg');
    map.style.setProperty('--tilt-x', (-y * 18).toFixed(2) + 'deg');
  });
  hero.addEventListener('pointerleave', function () {
    map.style.removeProperty('--tilt-x');
    map.style.removeProperty('--tilt-y');
  });
})();

// 문의 보내기: Supabase 테이블 inquiries 에 한 줄을 넣는다
(function () {
  var form = document.getElementById('inquiry-form');
  if (!form || !window.fetch) return;

  // 공개용(publishable) 키라서 여기 적어도 된다.
  // 이 키로는 글을 넣기만 할 수 있고 읽기·고치기·지우기는 막혀 있다 (supabase/inquiries.sql).
  // secret 키는 절대 여기 넣지 않는다.
  var ENDPOINT = 'https://rvhdaenuazhlzxylagjg.supabase.co/rest/v1/inquiries';
  var KEY = 'sb_publishable_6i7t_SssnrcZju317e_C3A_3-kczIMW';

  var lang = document.documentElement.lang === 'ko' ? 'ko' : 'en';
  var text = lang === 'ko'
    ? {
        name: '이름을 입력하세요.',
        contact: '답변받을 이메일 주소나 전화번호를 입력하세요.',
        message: '문의 내용을 5자 이상 입력하세요.',
        agree: '보내려면 개인정보 수집·이용에 동의해 주세요.',
        send: '문의 보내기',
        sending: '보내는 중…',
        sent: '문의를 보냈습니다. 남기신 이메일이나 전화번호로 답변드리겠습니다.',
        failed: '문의를 보내지 못했습니다. 인터넷 연결을 확인하고 다시 보내거나 pabel.sibel@gmail.com 으로 메일을 보내 주세요.'
      }
    : {
        name: 'Enter your name.',
        contact: 'Enter an email address or phone number we can reply to.',
        message: 'Write a message of at least 5 characters.',
        agree: 'Check the box to agree before you send.',
        send: 'Send message',
        sending: 'Sending…',
        sent: 'Message sent. We will reply to the email address or phone number you gave.',
        failed: 'The message was not sent. Check your connection and send it again, or email pabel.sibel@gmail.com.'
      };

  var button = form.querySelector('button[type="submit"]');
  var status = document.getElementById('inquiry-status');
  var fields = {
    name: form.elements.name,
    contact: form.elements.contact,
    message: form.elements.message,
    agree: form.elements.agree
  };
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  var PHONE = /^\+?[\d\s\-().]{7,}$/;

  function setError(key, message) {
    var input = fields[key];
    var box = document.getElementById(input.id + '-error');
    box.textContent = message || '';
    box.hidden = !message;
    if (message) input.setAttribute('aria-invalid', 'true');
    else input.removeAttribute('aria-invalid');
  }

  function setStatus(message, isError) {
    status.textContent = message || '';
    status.classList.toggle('is-error', !!isError);
  }

  // 틀린 칸의 이름을 차례대로 돌려준다. 테이블의 길이 제한과 같은 기준이다.
  function check(values) {
    var bad = [];
    if (!values.name) bad.push('name');
    if (!(EMAIL.test(values.contact) || PHONE.test(values.contact))) bad.push('contact');
    if (values.message.length < 5) bad.push('message');
    if (!fields.agree.checked) bad.push('agree');
    return bad;
  }

  // 고치기 시작하면 그 칸의 오류 글을 지운다
  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener(key === 'agree' ? 'change' : 'input', function () {
      setError(key, '');
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (button.disabled) return;   // 보내는 중에는 다시 보내지 않는다

    var values = {
      name: fields.name.value.trim(),
      contact: fields.contact.value.trim(),
      message: fields.message.value.trim()
    };
    var bad = check(values);
    Object.keys(fields).forEach(function (key) {
      setError(key, bad.indexOf(key) === -1 ? '' : text[key]);
    });
    setStatus('');
    if (bad.length) {
      fields[bad[0]].focus();
      return;
    }

    // 숨긴 칸이 채워져 있으면 자동 프로그램이다. 보낸 것처럼 보이고 저장하지 않는다.
    if (form.elements.website.value) {
      form.reset();
      setStatus(text.sent);
      return;
    }

    button.disabled = true;
    button.textContent = text.sending;

    fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        apikey: KEY,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal'
      },
      body: JSON.stringify({
        name: values.name,
        contact: values.contact,
        message: values.message,
        lang: lang
      })
    })
      .then(function (res) {
        if (!res.ok) throw new Error('HTTP ' + res.status);
        form.reset();
        setStatus(text.sent);
      })
      .catch(function () {
        setStatus(text.failed, true);
      })
      .then(function () {
        button.disabled = false;
        button.textContent = text.send;
      });
  });
})();

// 바닥글 연도
document.getElementById('year').textContent = new Date().getFullYear();
