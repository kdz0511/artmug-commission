/* 동작 코드: 보통은 고칠 일 없음. 내용은 config.js, 디자인은 style.css */
(function () {
  // config.js에 오타가 있으면 빈 화면 대신 안내를 보여줌
  if (typeof CONFIG === 'undefined') {
    document.getElementById('title').textContent =
      'config.js를 읽지 못했습니다. 따옴표나 쉼표가 빠졌는지 확인이 필요합니다.';
    return;
  }

  var $ = function (id) {
    return document.getElementById(id);
  };
  var embedded = window.parent !== window;
  var won = function (n) {
    return Number(n).toLocaleString('ko-KR') + '원';
  };
  var el = function (tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  var whoName = { client: '의뢰자', me: '작업자' };

  $('title').textContent = CONFIG.title;
  $('lead').textContent = CONFIG.lead;
  $('artist').textContent = CONFIG.artist;
  document.title = CONFIG.title;
  if (CONFIG.character) $('chara').src = CONFIG.character;
  else $('chara').remove();

  CONFIG.slots.forEach(function (s) {
    $('slots').appendChild(el('li', 'pill ' + (s.open ? 'open' : 'closed'), s.label + ' ' + s.state));
  });

  /* 작업 순서 */
  CONFIG.steps.forEach(function (s, i) {
    var li = el('li', 'step ' + s.who);
    li.appendChild(el('span', 'no', String(i + 1)));
    li.appendChild(el('span', 'what', s.label));
    li.appendChild(el('span', 'by', whoName[s.who]));
    li.appendChild(el('span', 'desc', s.desc));
    $('steps').appendChild(li);
  });
  $('stepsNote').textContent = CONFIG.stepsNote;
  $('periodTitle').textContent = CONFIG.periodTitle;
  CONFIG.types.forEach(function (t) {
    var li = el('li', 'period');
    li.appendChild(el('span', '', t.name));
    li.appendChild(el('b', '', t.period));
    $('periods').appendChild(li);
  });

  /* 샘플: 썸네일만 먼저 보여주고, 누르면 그 자리에서 재생 */
  CONFIG.samples.forEach(function (s) {
    if (!s.youtube && !s.video) return; // 영상이 없는 샘플은 건너뜀
    var box = el('div', 'sample');
    var thumb = el('button', 'thumb');
    thumb.type = 'button';
    var cover = s.cover || (s.youtube ? 'https://i.ytimg.com/vi/' + s.youtube + '/hqdefault.jpg' : '');
    if (cover) thumb.style.backgroundImage = 'url("' + cover + '")';
    thumb.setAttribute('aria-label', s.title + ' 재생');
    thumb.appendChild(el('span', 'play'));
    thumb.addEventListener('click', function () {
      var player;
      if (s.youtube) {
        player = el('iframe');
        player.src = 'https://www.youtube-nocookie.com/embed/' + s.youtube + '?autoplay=1';
        player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
        player.allowFullscreen = true;
      } else {
        player = el('video');
        player.controls = true;
        player.playsInline = true;
        if (cover) player.poster = cover;
        player.src = s.video;
        // 다른 샘플을 틀면 먼저 틀던 영상은 멈춤
        player.addEventListener('play', function () {
          Array.prototype.forEach.call(document.querySelectorAll('.thumb video'), function (v) {
            if (v !== player) v.pause();
          });
        });
      }
      player.title = s.title;
      var screen = el('div', 'thumb playing');
      screen.appendChild(player);
      box.replaceChild(screen, thumb);
      if (player.play) {
        var started = player.play();
        if (started && started.catch) started.catch(function () {});
        player.focus();
      }
    });
    box.appendChild(thumb);
    box.appendChild(el('h3', '', s.title));
    box.appendChild(el('p', '', s.desc));
    $('sampleList').appendChild(box);
  });

  /* 가격표 겸 견적 */
  $('priceNote').textContent = CONFIG.priceNote;
  var people = 1;
  var baseMin = Math.floor(CONFIG.baseSeconds / 60);

  function group(title, hint, where) {
    var g = el('div', 'grp');
    var h = el('div', 'grp-h');
    h.appendChild(el('b', '', title));
    if (hint) h.appendChild(el('span', '', hint));
    g.appendChild(h);
    $(where || 'menu').appendChild(g);
    return g;
  }
  function nameCell(name, desc) {
    var n = el('span', 'opt-name', name);
    if (desc) n.appendChild(el('small', '', desc));
    return n;
  }
  function choice(g, type, field, value, name, desc, price, checked) {
    var row = el('label', 'opt');
    var input = el('input');
    input.type = type;
    input.name = field;
    input.value = value;
    input.checked = !!checked;
    row.appendChild(input);
    row.appendChild(nameCell(name, desc));
    row.appendChild(el('span', 'leader'));
    row.appendChild(el('span', 'opt-price', price));
    g.appendChild(row);
  }

  var gType = group('타입', '하나 선택');
  CONFIG.types.forEach(function (t, i) {
    choice(gType, 'radio', 'type', i, t.name, t.desc, won(t.price), i === 0);
  });

  var gSize = group('인원과 곡 길이');
  var rowP = el('div', 'opt');
  rowP.appendChild(nameCell('부르는 인원', '1명 늘 때마다 ' + won(CONFIG.personAdd)));
  rowP.appendChild(el('span', 'leader'));
  var st = el('span', 'stepper');
  var minus = el('button', '', '−');
  minus.type = 'button';
  minus.setAttribute('aria-label', '인원 줄이기');
  var out = el('output', '', '1명');
  out.setAttribute('aria-live', 'polite');
  var plus = el('button', '', '+');
  plus.type = 'button';
  plus.setAttribute('aria-label', '인원 늘리기');
  st.appendChild(minus);
  st.appendChild(out);
  st.appendChild(plus);
  rowP.appendChild(st);
  gSize.appendChild(rowP);
  function setPeople(n) {
    people = Math.min(20, Math.max(1, n));
    if (out.textContent !== people + '명') pop(out);
    out.textContent = people + '명';
    minus.disabled = people <= 1;
    plus.disabled = people >= 20;
    render();
  }
  minus.addEventListener('click', function () {
    setPeople(people - 1);
  });
  plus.addEventListener('click', function () {
    setPeople(people + 1);
  });

  var rowL = el('div', 'opt');
  rowL.appendChild(nameCell('곡 길이', baseMin + '분을 넘으면 30초마다 ' + won(CONFIG.per30s)));
  rowL.appendChild(el('span', 'leader'));
  var len = el('span', 'len');
  var fMin = el('input');
  fMin.type = 'number';
  fMin.min = 0;
  fMin.max = 15;
  fMin.value = 3;
  fMin.inputMode = 'numeric';
  fMin.setAttribute('aria-label', '곡 길이 분');
  var fSec = el('input');
  fSec.type = 'number';
  fSec.min = 0;
  fSec.max = 59;
  fSec.value = 30;
  fSec.inputMode = 'numeric';
  fSec.setAttribute('aria-label', '곡 길이 초');
  len.appendChild(fMin);
  len.appendChild(el('span', '', '분'));
  len.appendChild(fSec);
  len.appendChild(el('span', '', '초'));
  rowL.appendChild(len);
  gSize.appendChild(rowL);

  var gOpt = group('추가 항목', '여러 개 선택');
  CONFIG.options.forEach(function (op, i) {
    choice(gOpt, 'checkbox', 'opt', i, op.name, '', '+' + won(op.price), false);
  });

  var gRush = group('마감', '하나 선택', 'menu2');
  // 고른 타입의 빠른 마감만 보여줌. 타입을 바꾸면 기본 마감으로 돌아감
  var rushFor = null;
  function drawRush(t) {
    if (rushFor === t) return;
    rushFor = t;
    while (gRush.children.length > 1) gRush.removeChild(gRush.lastChild);
    choice(gRush, 'radio', 'rush', 0, '기본', t.period + ' 안에 전달', '추가금 없음', true);
    (t.rush || []).forEach(function (r, i) {
      choice(gRush, 'radio', 'rush', i + 1, r.name, '빠른 마감', '+' + won(r.add), false);
    });
    Array.prototype.slice.call(gRush.children, 1).forEach(function (row) {
      animate(
        row,
        [
          { opacity: 0, transform: 'translateY(-6px)' },
          { opacity: 1, transform: 'none' },
        ],
        SPEED.line,
      );
    });
  }

  var gUse = group('곡 종류', '하나 선택', 'menu2');
  choice(gUse, 'radio', 'biz', 0, '커버곡', '', '추가금 없음', true);
  choice(gUse, 'radio', 'biz', 1, '오리지널곡', '상업용으로 책정됩니다', CONFIG.bizRate + '배', false);

  function picked(field) {
    var list = [];
    Array.prototype.forEach.call(
      $('order').querySelectorAll('input[name=' + field + ']:checked'),
      function (b) {
        list.push(parseInt(b.value, 10));
      },
    );
    return list;
  }
  function clamp(input, min, max) {
    var v = parseInt(input.value, 10);
    if (isNaN(v)) v = min;
    return Math.min(max, Math.max(min, v));
  }
  function lenText(sec) {
    return Math.floor(sec / 60) + '분 ' + (sec % 60) + '초';
  }
  function current() {
    var t = CONFIG.types[picked('type')[0] || 0];
    drawRush(t);
    var ri = picked('rush')[0] || 0;
    var r = ri > 0 ? t.rush[ri - 1] : { name: '기본 (' + t.period + ')', add: 0 };
    var biz = picked('biz')[0] === 1;
    var sec = clamp(fMin, 0, 15) * 60 + clamp(fSec, 0, 59);
    var over = Math.ceil(Math.max(0, sec - CONFIG.baseSeconds) / 30);
    var opts = picked('opt').map(function (i) {
      return CONFIG.options[i];
    });
    // 줄마다 [이름, 금액, 구분용 이름]
    var lines = [[t.name, won(t.price), 'type']];
    var sum = t.price;
    if (people > 1) {
      var p = CONFIG.personAdd * (people - 1);
      sum += p;
      lines.push(['인원 추가 ' + (people - 1) + '명', '+' + won(p), 'people']);
    }
    if (over > 0) {
      var o = CONFIG.per30s * over;
      sum += o;
      lines.push(['길이 초과 ' + over * 30 + '초', '+' + won(o), 'length']);
    }
    opts.forEach(function (op) {
      sum += op.price;
      lines.push([op.name, '+' + won(op.price), 'opt ' + op.name]);
    });
    if (r.add > 0) {
      sum += r.add;
      lines.push(['빠른 마감 ' + r.name, '+' + won(r.add), 'rush']);
    }
    if (biz) lines.push(['오리지널곡 (상업용)', CONFIG.bizRate + '배', 'biz']);
    sum = Math.round((sum * (biz ? CONFIG.bizRate : 1)) / 100) * 100;
    return { t: t, r: r, biz: biz, sec: sec, opts: opts, lines: lines, sum: sum };
  }
  /* ----- 애니메이션: 항목을 넣고 뺄 때 영수증과 합계가 움직임 -----
     속도는 아래 숫자(1000 = 1초)로 조절. 움직임 줄이기를 켠 사람에게는 바로 바뀜 */
  var SPEED = { line: 260, total: 450, pop: 280 };
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ready = false; // 처음 화면이 뜰 때는 움직이지 않음
  function animate(node, frames, ms) {
    if (!ready || calm || !node.animate) return null;
    return node.animate(frames, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' });
  }
  function pop(node) {
    animate(
      node,
      [{ transform: 'scale(1)' }, { transform: 'scale(1.18)', offset: 0.4 }, { transform: 'scale(1)' }],
      SPEED.pop,
    );
  }

  // 영수증 줄: 새 줄은 펼쳐지면서 들어오고, 빠지는 줄은 접히면서 사라짐
  var shown = {};
  function openLine(li) {
    var h = li.offsetHeight + 'px';
    li.style.overflow = 'hidden';
    var a = animate(
      li,
      [
        { height: 0, opacity: 0, transform: 'translateX(-14px)', backgroundColor: 'var(--blush)' },
        { height: h, opacity: 1, transform: 'none', backgroundColor: 'var(--blush)', offset: 0.55 },
        { height: h, opacity: 1, transform: 'none', backgroundColor: 'transparent' },
      ],
      SPEED.line * 2,
    );
    if (a)
      a.onfinish = function () {
        li.style.overflow = '';
      };
    else li.style.overflow = '';
  }
  function closeLine(li) {
    li.style.overflow = 'hidden';
    var a = animate(
      li,
      [
        { height: li.offsetHeight + 'px', opacity: 1, transform: 'none' },
        { height: 0, opacity: 0, transform: 'translateX(14px)' },
      ],
      SPEED.line,
    );
    if (a)
      a.onfinish = function () {
        li.remove();
      };
    else li.remove();
  }
  function drawLines(lines) {
    var keep = {};
    var next = null;
    for (var i = lines.length - 1; i >= 0; i--) {
      var name = lines[i][0];
      var price = lines[i][1];
      var key = lines[i][2];
      var li = shown[key];
      if (li) {
        if (li.lastChild.textContent !== price) pop(li.lastChild);
        li.firstChild.textContent = name;
        li.lastChild.textContent = price;
      } else {
        li = el('li');
        li.appendChild(el('span', '', name));
        li.appendChild(el('span', '', price));
        $('lines').insertBefore(li, next);
        openLine(li);
      }
      keep[key] = li;
      next = li;
    }
    Object.keys(shown).forEach(function (key) {
      if (!keep[key]) closeLine(shown[key]);
    });
    shown = keep;
  }

  // 합계: 이전 금액에서 새 금액까지 숫자가 올라가거나 내려감
  var totalNow = 0;
  var totalTo = null;
  var totalFrame = 0;
  function drawTotal(sum) {
    if (sum === totalTo) return;
    totalTo = sum;
    $('totalRead').textContent = '합계 ' + won(sum);
    cancelAnimationFrame(totalFrame);
    if (!ready || calm) {
      totalNow = sum;
      $('total').textContent = won(sum);
      return;
    }
    pop($('total'));
    var from = totalNow;
    var begin = null;
    (function step(now) {
      if (now !== undefined && begin === null) begin = now;
      var t = begin === null ? 0 : Math.min(1, (now - begin) / SPEED.total);
      var eased = 1 - Math.pow(1 - t, 3);
      totalNow = t === 1 ? sum : Math.round((from + (sum - from) * eased) / 100) * 100;
      $('total').textContent = won(totalNow);
      if (t < 1) totalFrame = requestAnimationFrame(step);
    })();
  }

  function render() {
    var c = current();
    drawLines(c.lines);
    drawTotal(c.sum);
  }
  // 고른 항목의 가격이 톡 튐 (모바일에서는 영수증이 멀리 있어서 누른 자리에서도 보이게)
  $('order').addEventListener('change', function (e) {
    var row = e.target.closest('label.opt');
    if (row && e.target.checked) pop(row.querySelector('.opt-price'));
  });
  $('order').addEventListener('input', render);
  $('order').addEventListener('change', render);
  setPeople(1);
  ready = true;

  function toast(msg) {
    $('toast').textContent = msg;
  }

  $('copyBtn').addEventListener('click', function () {
    var c = current();
    var text = [
      '활동명: ' + ($('fName').value.trim() || '(미입력)'),
      '타입: ' + c.t.name,
      '부르는 인원: ' + people + '명',
      '곡 길이: ' + lenText(c.sec),
      '추가 항목: ' +
        (c.opts.length
          ? c.opts
              .map(function (op) {
                return op.name;
              })
              .join(', ')
          : '없음'),
      '마감: ' + c.r.name,
      '곡 종류: ' + (c.biz ? '오리지널곡 (상업용)' : '커버곡'),
      '예상 금액: ' + won(c.sum),
      '곡 제목, 참고 링크, 요청 사항:',
      $('fMemo').value.trim() || '(미입력)',
    ].join('\n');
    var ok = function () {
      toast('복사했습니다. 문의 창에 붙여넣으시면 됩니다.');
    };
    var fallback = function () {
      var a = document.createElement('textarea');
      a.value = text;
      document.body.appendChild(a);
      a.select();
      try {
        document.execCommand('copy');
        ok();
      } catch (e) {
        toast('복사하지 못했습니다. 내용을 직접 적어서 문의 부탁드립니다.');
      }
      a.remove();
    };
    if (navigator.clipboard && navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(ok, fallback);
    else fallback();
  });

  /* ----- 스크롤 애니메이션: 화면에 들어올 때 한 번씩 나타남 -----
     움직이는 모양과 속도는 style.css의 "스크롤 애니메이션"에서 바꾸기
     빼고 싶으면 REVEAL = [] 로 비우면 됨. step은 옆 칸과의 시간 차이(1000 = 1초) */
  var REVEAL = [
    { pick: '.card:not(.hero)', move: 'up', step: 0 },
    { pick: '.step', move: 'stamp', step: 110 },
    { pick: '.period', move: 'stamp', step: 90 },
    { pick: '.notice li', move: 'side', step: 80 },
    { pick: '.sample', move: 'up', step: 110 },
    { pick: '.grp, .receipt', move: 'up', step: 80 },
  ];
  if (window.IntersectionObserver && !calm) {
    var watcher = new IntersectionObserver(
      function (entries) {
        var count = {};
        entries.forEach(function (en) {
          var need = Math.min(70, en.boundingClientRect.height * 0.35);
          if (!en.isIntersecting || en.intersectionRect.height < need) return;
          var node = en.target;
          watcher.unobserve(node);
          var move = node.getAttribute('data-move');
          var order = (count[move] = (count[move] || 0) + 1) - 1;
          var wait = order * Number(node.getAttribute('data-step'));
          node.style.setProperty('--wait', wait + 'ms');
          node.classList.add('seen');
          // 끝나면 흔적을 지워서 다른 효과와 겹치지 않게 함
          setTimeout(function () {
            node.classList.remove('reveal', 'seen');
          }, wait + 1800);
        });
      },
      { threshold: [0, 0.03, 0.06, 0.1, 0.15, 0.25, 0.4, 0.6] },
    );
    REVEAL.forEach(function (r) {
      Array.prototype.forEach.call(document.querySelectorAll(r.pick), function (node) {
        node.setAttribute('data-move', r.move);
        node.setAttribute('data-step', r.step);
        node.classList.add('reveal');
        watcher.observe(node);
      });
    });
  }

  /* ===== 아트머그(부모 페이지)와 주고받는 부분 ===== */

  // 1) 내 높이를 부모에게 알려서 iframe 높이를 맞춤
  function sendHeight() {
    if (!embedded) return;
    var h = Math.ceil(document.documentElement.getBoundingClientRect().height);
    window.parent.postMessage({ type: 'cmResize', height: h }, '*');
  }
  // 아트머그가 받을 준비가 늦을 수 있어서 열린 뒤 몇 번 더 보냄
  window.addEventListener('load', function () {
    [0, 200, 600, 1500, 3000, 6000].forEach(function (ms) {
      setTimeout(sendHeight, ms);
    });
  });
  if (window.ResizeObserver) new ResizeObserver(sendHeight).observe(document.documentElement);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sendHeight);
  sendHeight();

  // 2) 페이지 안 이동 링크: iframe 안에서는 스크롤이 없어서 부모에게 대신 스크롤을 부탁함
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a) {
      var target = document.getElementById(a.getAttribute('href').slice(1));
      if (!target) return;
      e.preventDefault();
      if (embedded) {
        var top = Math.round(target.getBoundingClientRect().top + window.pageYOffset);
        window.parent.postMessage({ type: 'cmScroll', top: top }, '*');
      } else {
        target.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    // 3) 문의하기: 부모가 아트머그 문의 버튼을 대신 눌러 줌
    if (e.target.closest && e.target.closest('.ask')) {
      if (embedded) window.parent.postMessage({ type: 'cmAsk' }, '*');
      else toast('아트머그 작품 페이지 안에서 누르면 문의 창이 열립니다.');
    }
  });
})();
