# 카코토피아 게임

웹소설 『카코토피아』 세계관 게임 모음. 주소: https://posot-it.github.io/kakotopia-games/

| 게임 | 폴더 | 썸네일 | 소리 |
|---|---|---|---|
| 너는 어느 쪽의 능력자일까? (성향 테스트) | `hero-test/` | `og/og-test.png` | 빗소리 |
| 유니밋 관제실 수습 3주 (판정 시뮬레이션) | `control-room/` | `og/og-control.png` | 무전 잡음 |
| 유니밋의 하루 (업무+보드+현장) | `unimit-day/` | `og/og-day.png` | 사무실 |
| 훔의 하루 (빌런 사이드) | `whom-day/` | `og/og-whom.png` | 지하 물방울 |

소설

- `novel/reader/` — 카코토피아 · 리벤지 소설 리더. 강현수 시점은 `1-1.html` 식, 채선우 시점은 `1-(1).html` 식 파일 이름
  - `novel/reader/kk-reader.js` — 모든 화가 같이 쓰는 도구: 두 시점 오가기 버튼, 인물·용어 사전. 사전에 새 인물을 넣으려면 `GLOSSARY`에 한 줄 추가 (`since`는 처음 나오는 권)
- `novel/d-sim/` — 경계선 위의 연애 (비주얼 노벨)

인물 그림

- `control-room/people/g1.png` ~ `g6.png`, `x1.png` ~ `x6.png` — 관제실 「주말 수첩 회고」에 나오는 사람들. 파일을 넣으면 자동으로 보이고, 없으면 글만 나와요. 각 인물 묘사는 프로젝트 파일 `kakotopia/recall-portraits.md`에 있어요.

공통 파일 (`common/`)

- `kakotopia.js` — 네 게임이 함께 쓰는 기록철. 성향 테스트 결과 저장, 결말 도감, 유니밋의 하루 ↔ 훔의 하루 결말 연결
- `sfx.js` — 소리 파일 없이 브라우저에서 만드는 배경 소리. 오른쪽 아래 🔈 버튼으로 켜고 꺼요

옛 주소 `hero-test(G)/`, `hero-test(C)/`, `control-room(G)/`, `control-room(C)/`, `unimit-day(G)/`, `unimit-day(C)/`, `whom-day(G)/`, `spp-test/`, `hoom-day/` 는 공유 링크 때문에 새 주소로 넘겨주는 안내 페이지로 남겨 두었어요. 예전 (C)판은 git 기록에 남아 있어요.

정적 HTML이라 GitHub Pages로 바로 배포돼요. (Settings → Pages → Branch: main / root)

각 페이지의 `og:url`은 실제 폴더 주소와 같게 맞춰 두세요. 폴더 이름을 바꾸면 홈 링크와 `og:url`도 같이 바꿔야 해요.

## Tailwind 다시 만들기

`unimit-day/`, `whom-day/`, `novel/d-sim/`, `novel/reader/`는 Tailwind를 인터넷에서 불러오지 않고, 미리 만든 `tw.css`를 써요. 화면에 새 Tailwind 클래스를 넣었다면 그 폴더의 `tw.css`를 다시 만들어야 해요.

```bash
npm i -D tailwindcss@3
# 게임 두 개 (폰트 설정 포함)
npx tailwindcss -c tools/tw-game.config.js -i tools/tw-in.css -o unimit-day/tw.css --content unimit-day/index.html --minify
npx tailwindcss -c tools/tw-game.config.js -i tools/tw-in.css -o whom-day/tw.css --content whom-day/index.html --minify
# 소설 두 개
npx tailwindcss -i tools/tw-in.css -o novel/d-sim/tw.css --content novel/d-sim/index.html --minify
npx tailwindcss -i tools/tw-in.css -o novel/reader/tw.css --content novel/reader/index.html --minify
```
