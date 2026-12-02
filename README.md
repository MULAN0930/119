# RUSH HOUR 119 — 프로토타입

## 실행
- `index.html`을 브라우저로 바로 열면 됩니다. (서버 필요 없음)
- VS Code에서는 Live Server 확장으로 열면 저장할 때마다 자동 새로고침돼요.

## 파일 구조
```
index.html        화면 뼈대(HUD, 캔버스, 오버레이)와 스크립트 로드 순서
css/style.css     스타일
js/config.js      설정값 (격자 크기, 골든타임 TOTAL, 흐르는 속도 RATE, 이동 비용)
js/stages.js      스테이지 데이터 (차량 배치·색·핑계 대사·사례 카드)  ← 레벨 수정은 여기
js/solver.js      BFS 솔버 ("불법주차가 없었다면" 계산)
js/sound.js       효과음·사이렌
js/canvas.js      캔버스 생성, 화면 크기 맞춤
js/state.js       스테이지 로드, 격자 판정(grid / carAt / pathClear)
js/input.js       드래그·강제처분·버튼 입력
js/game.js        진행 흐름(시작·출동·실패)과 매 프레임 update
js/ui.js          HUD, 말풍선, 타이틀/결과/게임오버/엔딩 화면 문구  ← 문구 수정은 여기
js/render.js      8bit 픽셀 그리기 (차, 소방차, 건물, 배경 테마)
js/main.js        시작
```

## 주의
- 모듈(import/export)이 아니라 일반 스크립트라서, 파일끼리 전역 변수를 공유해요.
  `index.html`의 `<script>` 순서를 바꾸지 마세요.
- 스테이지의 차량 배치를 바꾸면 풀 수 있는 판인지 꼭 확인하세요.
  (브라우저 콘솔에서 `solve(STAGES[0].cars, STAGES[0].fixed)` → 배열이 나오면 풀림, null이면 못 풂)
