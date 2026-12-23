/* 카코토피아 게임 공통 기록철
   - 네 게임이 같은 브라우저 저장소(localStorage)를 함께 읽어요.
   - 성향 테스트 결과, 각 게임에서 본 결말을 한곳에서 꺼내 쓰고,
     한 게임의 결말이 다른 게임의 첫 장면을 바꾸는 "세계관 잇기"를 맡아요.
   - 각 게임은 원래 쓰던 저장 키를 그대로 써요. 여기서는 읽기만 하고,
     새로 쓰는 건 성향 테스트 결과(ALIGN_KEY) 하나뿐이에요. */
(function () {
  const ALIGN_KEY = 'kakotopia-align';

  function get(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function set(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) {}
  }
  function list(k) {
    try { const v = JSON.parse(get(k) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }

  // 성향 테스트의 한글 칸 이름 → 게임들이 쓰는 영어 키
  const ALIGN_FROM_KO = {
    '질서선': 'lawful_good', '중립선': 'neutral_good', '혼돈선': 'chaotic_good',
    '질서중립': 'lawful_neutral', '중립': 'true_neutral', '혼돈중립': 'chaotic_neutral',
    '질서악': 'lawful_evil', '중립악': 'neutral_evil', '혼돈악': 'chaotic_evil'
  };

  // 게임별 결말 목록 (도감과 세계관 잇기에 씀)
  const GAMES = [
    {
      id: 'control-room', title: '유니밋 관제실 수습 3주', url: 'control-room/', key: 'unimit-endings',
      endings: [
        ['hidden', 'B-7 서랍', true], ['face', '회사의 얼굴'], ['count', '남아서 세는 사람'],
        ['table', '빈 식탁의 숟가락'], ['grey', '등급 없는 구조대'], ['north', '북쪽 종점']
      ]
    },
    {
      id: 'unimit-day', title: '유니밋의 하루', url: 'unimit-day/', key: 'kakotopia-unimit-day-endings',
      endings: [['keeper', '진실의 기록자'], ['model', '침묵의 수호자'], ['border', '경계 위의 이방인']]
    },
    {
      id: 'whom-day', title: '훔의 하루', url: 'whom-day/', key: 'kakotopia-hoom-day-endings',
      endings: [['table', '식탁의 숟가락'], ['architect', '안개 속의 설계자'], ['bridge', '셔터 너머의 경계인']]
    },
    {
      id: 'd-sim', title: '경계선 위의 연애', url: 'novel/d-sim/', key: 'kakotopia_comp_endings_v1',
      endings: [
        ['gyeoul_true', '녹지 않는 성에, 식지 않는 찻잔'], ['gyeoul_normal', '눈보라 끝의 동행'],
        ['seonwu_true', '마지막 장을 덮은 오후'], ['seonwu_normal', '소음이 멎은 서가'],
        ['hyeonsu_true', '비 갠 뒤의 온기'], ['hyeonsu_normal', '남쪽 항구의 첫차'],
        ['chansol_true', '흉내 내지 않은 첫 번째 마음'], ['chansol_normal', '빗속의 초침이 멎은 밤'],
        ['solo_witness', '여백(餘白)의 기록자'], ['bad_purge', '지도에서 지워진 골목']
      ]
    }
  ];

  /* 세계관 잇기: 유니밋의 하루 "정리 대상 12명"과 훔의 하루 "C 판정 이송 트럭"은
     같은 밤의 두 얼굴이에요. 한쪽에서 본 결말이 다른 쪽 첫 장면을 바꿔요. */
  const CROSS = {
    // 유니밋의 하루를 시작할 때, 훔의 하루에서 본 결말
    'unimit-day': {
      from: 'whom-day',
      table: {
        title: '식탁에서 온 소보로 봉투',
        text: '출근 첫날 책상 서랍에 소보로 봉투가 들어 있어요. 안에는 언덕 아래 빵집 영수증과 "옥상에서 가현을 만나"라는 쪽지.',
        bonus: '동료 유대 +1 · 비밀 기록 "옥상의 소보로 봉투 메모"',
        bond: 1, clue: 'c3'
      },
      architect: {
        title: '안개 속에서 새어 나온 명단',
        text: '사내 메일함에 발신자 없는 첨부 파일이 와 있어요. 훔의 설계자가 흘린 "이상" 도장 이송 명단 사본이에요.',
        bonus: '비밀 기록 "이상감염 빨간 도장 이송 명단"',
        clue: 'c2'
      },
      bridge: {
        title: '셔터 너머에서 온 진료 카드',
        text: '회색 동네 진료소 할아버지가 윤영에게 맡긴 치료 카드가 당신 손에 들어와요. GPS 기록이 B-7 쪽을 가리켜요.',
        bonus: '동료 유대 +1 · 비밀 기록 "윤영의 치료 카드 GPS 기록"',
        bond: 1, clue: 'c5'
      }
    },
    // 훔의 하루를 시작할 때, 유니밋의 하루에서 본 결말
    'whom-day': {
      from: 'unimit-day',
      keeper: {
        title: '노란 수첩의 마지막 장',
        text: '선우가 남긴 노란 수첩 사본이 빵집 셔터 틈으로 들어와요. 16년 전 보육원 아이들의 지워진 입소 번호가 적혀 있어요.',
        bonus: '식탁의 온기 +1 · 기밀 명단 "16년 전 언덕 위 보육원 원장"',
        bond: 1, clue: 'h5'
      },
      model: {
        title: '결재판 위에 남겨 둔 구멍',
        text: '본부 작전기획실의 누군가가 이송 차량 시간표에 일부러 빈칸을 남겼어요. 도한이 그 빈칸을 읽어 냈어요.',
        bonus: '은신처 보안 +4 · 기밀 명단 "C 판정 야간 이송 일정표"',
        stealth: 4, clue: 'h1'
      },
      border: {
        title: '북쪽 눈밭을 걸어온 사람',
        text: '사원증을 반납하고 눈밭을 걸어온 그 사람이 바로 당신이에요. 경희가 고무줄 묶음에서 숟가락 하나를 미리 빼 두었어요.',
        bonus: '식탁의 온기 +2',
        bond: 2
      }
    }
  };

  // 성향 테스트 결과로 다음 게임 추천
  function recommend(side) {
    if (side === '빌런') {
      return [
        { url: 'whom-day/', title: '훔의 하루', why: '회사가 "위험" 칸에 넣은 사람들의 식탁으로 가요.' },
        { url: 'control-room/', title: '유니밋 관제실 수습 3주', why: '반대편 책상에서 등급표를 직접 넘겨 봐요.' }
      ];
    }
    if (side === '히어로') {
      return [
        { url: 'control-room/', title: '유니밋 관제실 수습 3주', why: '신입 관제관이 되어 누구를 먼저 보낼지 정해요.' },
        { url: 'unimit-day/', title: '유니밋의 하루', why: '사내망 업무 사흘, 그리고 B-7 문서고의 3분.' }
      ];
    }
    return [
      { url: 'unimit-day/', title: '유니밋의 하루', why: '회사 안쪽에서 지워진 숫자를 찾아요.' },
      { url: 'whom-day/', title: '훔의 하루', why: '회사 바깥에서 같은 밤을 다시 봐요.' }
    ];
  }

  window.Kakotopia = {
    ALIGN_FROM_KO,
    GAMES,
    saveAlign(alignKey, name, side) {
      if (!alignKey) return;
      set(ALIGN_KEY, JSON.stringify({ align: alignKey, name: name || '', side: side || '', at: Date.now() }));
    },
    getAlign() {
      try { const v = JSON.parse(get(ALIGN_KEY) || 'null'); return v && v.align ? v : null; } catch (e) { return null; }
    },
    seenEndings(gameId) {
      const g = GAMES.find(x => x.id === gameId);
      return g ? list(g.key) : [];
    },
    // 지금 게임에 이어 붙일 다른 게임의 결말 (가장 최근에 열린 것 우선)
    crossLink(gameId) {
      const c = CROSS[gameId];
      if (!c) return null;
      const seen = this.seenEndings(c.from);
      for (let i = seen.length - 1; i >= 0; i--) {
        if (c[seen[i]]) {
          const g = GAMES.find(x => x.id === c.from);
          const end = g.endings.find(e => e[0] === seen[i]);
          return Object.assign({ fromGame: g.title, fromUrl: '../' + g.url, fromEnding: end ? end[1] : seen[i] }, c[seen[i]]);
        }
      }
      return null;
    },
    recommend
  };
})();
