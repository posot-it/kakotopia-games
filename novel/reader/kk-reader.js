/* 카코토피아 리더 공통 도구 (각 화 페이지에서 불러요)
   1) 두 시점 오가기 : 강현수 n권 <-> 채선우 n권
   2) 인물·용어 사전 : 본문 속 이름·용어를 누르면 짧은 설명.
      지금 읽는 권까지 나온 것만 보여 줘서 뒷이야기를 미리 알려 주지 않아요. */
(function () {
  'use strict';

  /* 읽는 순서. 사전 항목의 since 는 이 순서 안에서 처음 나오는 권이에요. */
  var ORDER = ['1-1', '1-(1)', '1-2', '1-(2)', '1-3', '1-(3)', '1-4', '1-(4)', '1-5', '1-(5)',
               '2-1', '2-2', '2-3', '2-4', '2-5'];

  var PAIRS = { '1-1': '1-(1)', '1-2': '1-(2)', '1-3': '1-(3)', '1-4': '1-(4)' };

  /* match 는 본문에서 찾을 말 (정규식), name 은 사전에 보일 이름 */
  var GLOSSARY = [
    { name: '유니밋 (UNIMIT)', match: '유니밋', since: '1-1', kind: '조직',
      desc: '능력이 발현된 사람이 등록하면 들어가는 국가 공인 히어로 기업. 출동은 세금 등급 순서예요.' },
    { name: '훔 (HOOM)', match: '훔(?![쳐치친])', since: '1-1', kind: '조직',
      desc: '등록을 피하거나 유니밋에 등을 돌린 능력자들. 회사는 빌런이라고 불러요.' },
    { name: '외부팀', match: '외부팀', since: '1-1', kind: '조직',
      desc: '유니밋 본사 14층. 현장 순찰과 출동을 맡는 팀으로, 강현수가 여기서 시작해요.' },
    { name: '회색 구역', match: '회색 (?:구역|동네)', since: '1-1', kind: '용어',
      desc: '납세 등급에 따라 칠한 순찰 지도에서 아무 색도 칠해지지 않은 동네. 순찰이 오지 않아요.' },
    { name: '강현수', match: '강현수|현수', since: '1-1', kind: '인물',
      desc: '외부팀 신입 요원, 17살 재생형 능력자. 방탄복조차 지급받지 못한 채 현장에 나가요.' },
    { name: '채선우', match: '채선우|선우', since: '1-1', kind: '인물',
      desc: '유니밋 3팀 팀장. 안경을 벗으면 최대 세 사람의 신경을 잇는 정신연결 능력자예요.' },
    { name: '정신연결', match: '정신\\s?연결', since: '1-(1)', kind: '능력',
      desc: '채선우의 능력. 1단계는 생각을 듣고, 깊어질수록 상대의 감각까지 이어져요. 3단계는 최대 세 명. 쓰는 동안 흰자위가 검게 물들어요.' },
    { name: '관제실', match: '관제실', since: '1-(1)', kind: '장소',
      desc: '현장 요원들과 정신연결로 이어져 작전을 돕는 곳. 채선우가 헤드셋을 쓰고 앉는 자리예요.' },
    { name: '제1전쟁', match: '제1전쟁', since: '1-(1)', kind: '사건',
      desc: '본사 중앙 별관이 무너진 첫 번째 전쟁. 3팀 막내 공소민을 포함해 현장 요원 열두 명이 돌아오지 못했어요.' },
    { name: '공소민', match: '공소민|소민', since: '1-(1)', kind: '인물',
      desc: '역대 최연소 입사자였던 공간이동 능력자, 3팀 막내. 채선우 서랍 속 따지 않은 캔커피의 주인이에요.' },
    { name: '임도윤', match: '임도윤|도윤', since: '1-(1)', kind: '인물',
      desc: '정보팀 요원. 3층 자판기 앞의 ‘개구리’. 블랙 캔커피는 아무한테나 사 주지 않아요.' },
    { name: '제2전쟁', match: '제2전쟁', since: '1-2', kind: '사건',
      desc: '12월 첫 목요일, 도심 한가운데를 흰 안개가 덮은 날의 습격.' },
    { name: '이가현', match: '이가현|가현', since: '1-(2)', kind: '인물',
      desc: 'A급 현장 요원. 채선우의 캔커피 버릇을 아는 오랜 동료예요.' },
    { name: '이희진', match: '이희진', since: '1-(2)', kind: '인물',
      desc: '자정 넘은 대기실에 자판기 커피 다섯 잔을 들고 찾아오던 실장.' },
    { name: '서은재', match: '서은재', since: '1-(2)', kind: '인물',
      desc: '본사의 유일한 생명력 전이 치유 능력자.' },
    { name: '진무영', match: '진무영|무영', since: '1-(2)', kind: '인물',
      desc: '짙고 차가운 흰 안개를 퍼뜨리는 능력자.' },
    { name: '한겨울', match: '한겨울', since: '1-(2)', kind: '인물',
      desc: '공기를 얼리는 냉기의 능력자. 제2전쟁의 안개 속에서 채선우와 처음 마주쳐요.' },
    { name: '오성경', match: '오성경', since: '1-3', kind: '인물',
      desc: '본사 7층 부설 연구소의 연구원. 정기 검진 날 강현수 앞에 나타나요.' },
    { name: 'B-7', match: 'B-7', since: '1-(3)', kind: '장소',
      desc: '본사 기록 보관소 지하 2층의 서랍 번호. 한겨울이 채선우에게 남긴 좌표예요.' },
    { name: '윤재헌', match: '윤재헌', since: '1-4', kind: '인물',
      desc: '감사실장. 규정과 서류로 사람을 몰아붙여요.' },
    { name: '고은', match: '고은(?![이은])', since: '2-1', kind: '인물',
      desc: '제2부에서 만나는 인물. 아버지는 서태하예요.' }
  ];

  var file = decodeURIComponent(location.pathname.split('/').pop() || '').replace(/\.html$/, '');
  var here = ORDER.indexOf(file);
  if (here < 0) return;
  var isSeonwoo = file.indexOf('(') >= 0;

  var known = GLOSSARY.filter(function (g) { return ORDER.indexOf(g.since) <= here; });

  /* ---------- 스타일 ---------- */
  var css = document.createElement('style');
  css.textContent = [
    '.kk-term{all:unset;cursor:help;border-bottom:1px dotted currentColor;text-underline-offset:3px}',
    '.kk-term:hover,.kk-term:focus-visible{background:rgba(160,120,60,.14);outline:none}',
    '.kk-pop{position:absolute;z-index:9999;max-width:300px;padding:12px 14px;border-radius:10px;font:14px/1.65 "Noto Serif KR",serif;',
    'background:#fbf8f1;color:#2a2620;border:1px solid #d8cfbf;box-shadow:0 10px 30px rgba(0,0,0,.18)}',
    '.kk-pop b{display:block;font-size:15px;margin-bottom:2px}.kk-pop small{display:inline-block;font-size:11px;opacity:.65;margin-bottom:6px}',
    'body.theme-carbon .kk-pop,body.theme-carbon .kk-gloss-panel{background:#23262b;color:#e8e3d8;border-color:#3a3e45}',
    '.kk-tools{display:inline-flex;gap:6px;flex-wrap:wrap}',
    '.kk-gloss-back{position:fixed;inset:0;z-index:9998;background:rgba(20,18,14,.45);display:flex;align-items:center;justify-content:center;padding:18px}',
    '.kk-gloss-panel{width:min(560px,100%);max-height:80vh;overflow:auto;border-radius:14px;padding:20px 22px;background:#fbf8f1;color:#2a2620;border:1px solid #d8cfbf;font:14px/1.7 "Noto Serif KR",serif}',
    '.kk-gloss-panel h2{margin:0 0 4px;font-size:18px}.kk-gloss-panel p.kk-note{margin:0 0 14px;font-size:12px;opacity:.7}',
    '.kk-gloss-panel dl{margin:0;display:grid;gap:10px}.kk-gloss-panel dt{font-weight:700}.kk-gloss-panel dt small{font-weight:400;opacity:.6;margin-left:6px;font-size:11px}',
    '.kk-gloss-panel dd{margin:2px 0 0}.kk-gloss-close{float:right;all:unset;cursor:pointer;font-size:13px;padding:4px 8px;border:1px solid currentColor;border-radius:6px;opacity:.7;float:right}'
  ].join('');
  document.head.appendChild(css);

  /* ---------- 상단 버튼 ---------- */
  function topGroup() {
    var groups = document.querySelectorAll('.top-bar-inner .nav-group');
    return groups.length ? groups[groups.length - 1] : null;
  }
  function addButtons() {
    var g = topGroup();
    if (!g) return;
    var wrap = document.createElement('span');
    wrap.className = 'kk-tools';

    var pair = isSeonwoo
      ? Object.keys(PAIRS).filter(function (k) { return PAIRS[k] === file; })[0]
      : PAIRS[file];
    if (pair) {
      var a = document.createElement('a');
      a.className = 'ui-btn';
      a.href = pair + '.html';
      a.textContent = isSeonwoo ? '↔ 강현수 시점' : '↔ 채선우 시점';
      a.title = '같은 권을 ' + (isSeonwoo ? '강현수' : '채선우') + ' 시점으로 읽기';
      wrap.appendChild(a);
    }

    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'ui-btn';
    b.textContent = '인물·용어';
    b.addEventListener('click', openPanel);
    wrap.appendChild(b);

    g.insertBefore(wrap, g.firstChild);
  }

  /* ---------- 사전 창 ---------- */
  function openPanel() {
    var back = document.createElement('div');
    back.className = 'kk-gloss-back';
    back.innerHTML = '<div class="kk-gloss-panel" role="dialog" aria-label="인물·용어 사전">' +
      '<button type="button" class="kk-gloss-close">닫기 ✕</button>' +
      '<h2>인물·용어 사전</h2>' +
      '<p class="kk-note">이 권까지 나온 것만 보여요. 본문에 점선이 있는 말을 눌러도 볼 수 있어요.</p>' +
      '<dl>' + known.map(function (g) {
        return '<div><dt>' + g.name + '<small>' + g.kind + '</small></dt><dd>' + g.desc + '</dd></div>';
      }).join('') + '</dl></div>';
    function close() { back.remove(); document.removeEventListener('keydown', onKey); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    back.addEventListener('click', function (e) {
      if (e.target === back || e.target.classList.contains('kk-gloss-close')) close();
    });
    document.addEventListener('keydown', onKey);
    document.body.appendChild(back);
  }

  /* ---------- 본문 속 용어 표시 ---------- */
  var pop = null;
  function hidePop() { if (pop) { pop.remove(); pop = null; } }
  function showPop(btn) {
    hidePop();
    var g = known[Number(btn.dataset.kk)];
    if (!g) return;
    pop = document.createElement('div');
    pop.className = 'kk-pop';
    pop.innerHTML = '<b>' + g.name + '</b><small>' + g.kind + '</small><div>' + g.desc + '</div>';
    document.body.appendChild(pop);
    var r = btn.getBoundingClientRect();
    var left = Math.min(window.scrollX + r.left, window.scrollX + document.documentElement.clientWidth - pop.offsetWidth - 12);
    pop.style.left = Math.max(8, left) + 'px';
    pop.style.top = (window.scrollY + r.bottom + 6) + 'px';
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('.kk-term');
    if (t) { e.preventDefault(); e.stopPropagation(); showPop(t); return; }
    if (!(e.target.closest && e.target.closest('.kk-pop'))) hidePop();
  }, true);
  window.addEventListener('scroll', hidePop, { passive: true });

  var regexes = known.map(function (g, i) { return { i: i, re: new RegExp(g.match) }; });

  function markTerms(root) {
    var done = {};
    root.querySelectorAll('.kk-term').forEach(function (el) { done[el.dataset.kk] = true; });
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentElement;
        if (!p || p.closest('.kk-term, button, a, script, style, .artifact-header, .blueprint-box')) return NodeFilter.FILTER_REJECT;
        return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
      }
    });
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (node) {
      regexes.forEach(function (r) {
        if (done[r.i] || !node.parentNode) return;
        var m = r.re.exec(node.nodeValue);
        if (!m) return;
        var after = node.splitText(m.index);
        after.nodeValue = after.nodeValue.slice(m[0].length);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'kk-term';
        btn.dataset.kk = String(r.i);
        btn.textContent = m[0];
        node.parentNode.insertBefore(btn, after);
        done[r.i] = true;
        node = after;
      });
    });
  }

  /* 본문은 한 글자씩 써지므로, 다 써진 뒤(잠깐 조용해지면) 표시해요. */
  function watchProse() {
    var prose = document.getElementById('proseContainer');
    if (!prose) return;
    var timer = null, busy = false;
    var mo = new MutationObserver(function () {
      if (busy) return;
      clearTimeout(timer);
      timer = setTimeout(function () {
        if (prose.querySelector('.typing-cursor, .type-cursor')) return;
        busy = true;
        try { markTerms(prose); } finally { busy = false; }
      }, 700);
    });
    mo.observe(prose, { childList: true, subtree: true, characterData: true });
  }

  function init() { addButtons(); watchProse(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
