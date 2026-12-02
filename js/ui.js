/* ui.js — HUD, 말풍선, 오버레이 화면(타이틀·결과·엔딩) */

/* ---------- HUD / UI ---------- */
function fmt(s){ s=Math.max(0,Math.ceil(s)); return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0'); }
function updateHUD(){ if(!S) return;
  const r=S.time/TOTAL; $('timeText').textContent=fmt(S.time);
  $('barFill').style.width=(r*100)+'%';
  $('barFill').style.backgroundColor=r>0.5?'#5de38a':r>0.2?'#ffd23f':'#e8383d';
  $('timeBox').classList.toggle('danger',S.time<=60&&S.state==='play');
  $('calls').textContent=S.calls; $('forceLeft').textContent=S.forceLeft;
  $('forceBtn').disabled=S.forceLeft<=0||S.state!=='play'; }
function setHint(h){ $('hint').innerHTML=h; }
let bubbleT=null;
function carScreen(car){ const r=cv.getBoundingClientRect(), w=$('wrap').getBoundingClientRect();
  const cx=BX+(car.dir==='h'?car.vis*CELL+car.len*8:car.c*CELL+8), cy=BY+(car.dir==='h'?car.r*CELL:car.vis*CELL);
  return {x:(r.left-w.left)+cx*r.width/W, y:(r.top-w.top)+cy*r.height/H}; }
function showBubble(car,text,bad){ const b=$('bubble'), p=carScreen(car);
  b.textContent=text; b.className=bad?'bad':''; b.style.left=p.x+'px'; b.style.top=(p.y-6)+'px'; b.style.display='block';
  clearTimeout(bubbleT); bubbleT=setTimeout(()=>b.style.display='none',1800); }
function floatText(car,t,color){ const p=carScreen(car), el=document.createElement('div');
  el.className='float'; el.textContent=t; el.style.color=color; el.style.left=p.x+'px'; el.style.top=(p.y+4)+'px';
  $('wrap').appendChild(el); setTimeout(()=>el.remove(),1200); }

function showOverlay(html){ $('obox').innerHTML=html; $('overlay').style.display='flex';
  $('obox').querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>{ audioInit(); ACT[b.dataset.act](); }); }
function hideOverlay(){ $('overlay').style.display='none'; }
const ACT={
  title(){ showTitle(); },
  begin(){ if(SND.ctx&&SND.ctx.state==='suspended') SND.ctx.resume(); loadStage(0); },
  play(){ startPlay(); },
  retry(){ loadStage(stageIdx); },
  next(){ loadStage(stageIdx+1); },
  restart(){ loadStage(0); }
};
function showTitle(){ sirenOff();
  showOverlay(`<h1>RUSH HOUR 119</h1>
  <p class="dim" style="margin-top:6px">불법주차 한 대가 바꾸는 골든타임</p>
  <ul>
    <li>빨간 <b>3칸 소방차</b>를 오른쪽 출구로 빼내세요.</li>
    <li>차는 <b>앞뒤로만</b> 움직입니다. 드래그해서 옮기세요.</li>
    <li>차를 옮길 때마다 <b>차주를 호출</b>합니다. 합법 주차 −${COST_LEGAL}초, 불법주차 −${COST_ILLEGAL}초.</li>
    <li><span style="color:#ff5a5f">깜빡이는 차</span>는 불법주차입니다. <b>강제처분</b>으로 즉시 치울 수 있지만 횟수가 정해져 있습니다.</li>
    <li>골든타임이 줄수록 <b>불이 번집니다.</b></li>
  </ul>
  <div class="row"><button class="big blink" data-act="begin">▶ PRESS START</button></div>`); }
function showIntro(){ const d=S.def;
  showOverlay(`<p class="dim">STAGE ${stageIdx+1} / ${STAGES.length}</p><h2>${d.name}</h2><p>${d.intro}</p>
  ${d.final?'':`<p class="dim" style="margin-top:8px">강제처분 가능 횟수: ${d.force}회</p>`}
  <div class="row"><button class="big" data-act="play">🚒 출동</button></div>`); }
function cardHTML(c){ return c?`<div class="card"><span class="tag">${c.tag}</span><br>${c.text}</div>`:''; }
function showSuccess(){ const d=S.def;
  if(d.final){ showEnding(); return; }
  const idealTxt=S.idealCalls!==null?`불법주차 차량이 없었다면 차주 호출 <b>${S.idealCalls}회</b>만으로 출동할 수 있었습니다.`:'';
  showOverlay(`<h2>🔥 화재 진압 완료</h2><p class="dim">${d.name} · 골든타임 안에 도착했습니다</p>
  <div class="stats">
    <div>남은 골든타임<b>${fmt(S.time)}</b></div>
    <div>차주 호출<b>${S.calls}회</b></div>
    <div>불법주차 때문에 잃은 시간<b style="color:#ff5a5f">${S.illegalLost}초</b></div>
    <div>강제처분<b>${S.forced}회</b></div>
  </div>
  <div class="ideal">${idealTxt}</div>
  ${cardHTML(d.card)}
  <div class="row"><button data-act="retry">↺ 다시 하기</button><button class="big" data-act="next">다음 골목 ▶</button></div>`); }
function showFail(){ const d=S.def;
  showOverlay(`<div class="go">GAME OVER</div>
  <p class="cont">CONTINUE? <span class="blink">▶</span></p>
  <p style="margin-top:8px;color:#ff5a5f">현실에는 CONTINUE가 없습니다.</p>
  <div class="stats">
    <div>차주 호출<b>${S.calls}회</b></div>
    <div>불법주차 때문에 잃은 시간<b style="color:#ff5a5f">${S.illegalLost}초</b></div>
  </div>
  ${cardHTML(d.card)}
  <p class="dim">게임이라서, 다시 할 수 있습니다.</p>
  <div class="row"><button class="big" data-act="retry">↺ 다시 도전</button></div>`); }
function showEnding(){
  showOverlay(`<p class="dim">STAGE ${STAGES.length} · ${S.def.name}</p>
  <div class="stats"><div>차주 호출<b>0회</b></div><div>강제처분<b>0회</b></div></div>
  <h2 style="margin-top:6px">이 퍼즐은 풀 필요가 없었습니다.</h2>
  <p>가장 좋은 퍼즐은,<br><b style="color:#ffd23f">풀 필요가 없는 퍼즐</b>입니다.</p>
  <p class="dim" style="margin-top:10px">오늘 당신이 비워둔 자리가<br>누군가에게는 길이 됩니다.</p>
  <div class="row"><button class="big" data-act="restart">↺ 처음부터</button><button data-act="title">타이틀</button></div>`); }
