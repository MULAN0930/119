/* canvas.js — 캔버스 생성과 화면 크기 맞춤 */

/* ---------- 캔버스 ---------- */
const cv=document.getElementById('cv'), ctx=cv.getContext('2d'); cv.width=W; cv.height=H;
let SCALE=4;
function fit(){
  const aw=window.innerWidth-40, ah=window.innerHeight-170;
  SCALE=Math.max(2,Math.floor(Math.min(aw/W,ah/H)));
  cv.style.width=W*SCALE+'px'; cv.style.height=H*SCALE+'px'; }
window.addEventListener('resize',fit); fit();
