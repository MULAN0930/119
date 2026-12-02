/* input.js — 입력 — 드래그, 강제처분, 버튼 */

/* ---------- 입력 ---------- */
function toCanvas(e){ const r=cv.getBoundingClientRect(); return {x:(e.clientX-r.left)*W/r.width, y:(e.clientY-r.top)*H/r.height}; }
cv.addEventListener('pointerdown',e=>{
  if(!S||S.state!=='play') return;
  const p=toCanvas(e), col=Math.floor((p.x-BX)/CELL), row=Math.floor((p.y-BY)/CELL);
  if(col<0||col>=N||row<0||row>=N) return;
  const car=carAt(col,row); if(!car) return;

  if(S.forceMode){ doForce(car); return; }

  cv.setPointerCapture(e.pointerId);
  const g=grid(car.id); let min=car.pos,max=car.pos;
  if(car.dir==='h'){ while(min-1>=0 && g[car.r][min-1]===-1) min--; while(max+car.len<N && g[car.r][max+car.len]===-1) max++; }
  else { while(min-1>=0 && g[min-1][car.c]===-1) min--; while(max+car.len<N && g[max+car.len][car.c]===-1) max++; }
  S.drag={car,start:car.pos,p0:car.dir==='h'?p.x:p.y,min,max};
  if(car.type==='illegal'){ sfx.ring(); setTimeout(sfx.excuse,300); showBubble(car,'📞 차주: "'+car.excuse+'"',true); }
  else if(car.type==='legal'){ sfx.ring(); showBubble(car,'📞 차주: "네, 바로 뺄게요!"'); }
  else sfx.pick();
});
cv.addEventListener('pointermove',e=>{
  if(!S||!S.drag) return; const d=S.drag, p=toCanvas(e);
  const delta=((d.car.dir==='h'?p.x:p.y)-d.p0)/CELL;
  d.car.vis=Math.max(d.min,Math.min(d.max,d.start+delta));
});
const endDrag=()=>{
  if(!S||!S.drag) return; const d=S.drag, car=d.car; S.drag=null;
  car.pos=Math.round(car.vis);
  if(car.pos!==d.start){
    if(car.type==='truck'){ sfx.truck(); }
    else{ const cost=car.type==='illegal'?COST_ILLEGAL:COST_LEGAL;
      S.time=Math.max(0,S.time-cost); S.calls++; if(car.type==='illegal') S.illegalLost+=cost;
      sfx.move(); floatText(car,'-'+cost+'초',car.type==='illegal'?'#ff5a5f':'#ffd23f'); }
    checkLifeline();
    if(S.cars[0].pos===N-S.cars[0].len) startExit();
  }
  updateHUD();
};
cv.addEventListener('pointerup',endDrag); cv.addEventListener('pointercancel',endDrag);

function doForce(car){
  if(car.type==='truck') return;
  if(car.type==='legal'){ sfx.denied(); showBubble(car,'합법 주차 차량은 강제처분 대상이 아닙니다',true); return; }
  if(S.forceLeft<=0) return;
  S.forceLeft--; S.forced++; S.forceMode=false; cv.classList.remove('force'); $('forceBtn').classList.remove('on');
  car.crush=0.001; sfx.crash(); showBubble(car,'🚒 강제처분! (파손 시 손실보상 없음)',true);
  const cx=BX+(car.dir==='h'?car.pos*CELL+car.len*8:car.c*CELL+8), cy=BY+(car.dir==='h'?car.r*CELL+8:car.pos*CELL+car.len*8);
  for(let k=0;k<26;k++) S.particles.push({x:cx,y:cy,vx:(Math.random()-.5)*60,vy:(Math.random()-.8)*60,life:0.8+Math.random()*0.5,
    c:Math.random()<.5?car.color:(Math.random()<.5?'#bfe6ff':'#222'),g:120});
  setHint('강제처분은 즉시 길을 열지만, 현실에서는 <b>마지막 수단</b>입니다.');
  updateHUD();
}
$('forceBtn').onclick=()=>{
  if(!S||S.state!=='play'||S.forceLeft<=0) return;
  S.forceMode=!S.forceMode; cv.classList.toggle('force',S.forceMode); $('forceBtn').classList.toggle('on',S.forceMode);
  setHint(S.forceMode?'강제처분할 <b>불법주차 차량</b>을 선택하세요.':''); tone(S.forceMode?520:300,0.08,{vol:0.08}); };
$('muteBtn').onclick=()=>{ audioInit(); SND.muted=!SND.muted; $('muteBtn').textContent=SND.muted?'♪ OFF':'♪ ON';
  if(SND.muted) sirenOff(); else if(S&&S.state==='play') sirenOn(); };

function checkLifeline(){
  const was=S.lifeline; S.lifeline=pathClear();
  if(S.lifeline&&!was){ sfx.chime(); setHint('길이 열렸습니다! <b>소방차를 출구 쪽으로 끌어 출동</b>시키세요.'); } }
