/* game.js — 진행 흐름과 매 프레임 업데이트 */

/* ---------- 진행 ---------- */
function startPlay(){ hideOverlay(); S.state='play'; S.lifeline=pathClear(); sirenOn(); sfx.start();
  if(S.def.final) setHint('길이 이미 열려 있습니다. <b>소방차를 출구로</b> 보내세요.');
  else setHint('차를 <b>드래그</b>해 소방차(빨간 3칸)의 길을 여세요. 차를 옮길 때마다 차주를 부르느라 시간이 흐릅니다.'); }
function startExit(){ S.state='exit'; S.truckPx=BX+S.cars[0].pos*CELL; sirenOn(true); setHint(''); }
function fail(){ S.state='fail'; S.fire=1; sirenOff(); sfx.fail(); setTimeout(showFail,1300); }

/* ---------- 업데이트 ---------- */
let last=performance.now();
function loop(now){ const dt=Math.min(0.05,(now-last)/1000); last=now; if(S) update(dt); draw(); requestAnimationFrame(loop); }
function update(dt){
  S.t+=dt;
  if(S.state==='play'){
    S.time-=dt*RATE;
    if(S.time<=60){ const sec=Math.ceil(S.time); if(sec!==S.lastTick){ S.lastTick=sec; if(sec%(S.time<=30?3:6)===0) sfx.tick(); } }
    if(S.time<=0){ S.time=0; updateHUD(); fail(); }
    S.fire=Math.min(1,0.12+0.88*(1-S.time/TOTAL));
    if(Math.random()<dt*S.fire*6) sfx.crackle();
    if(Math.floor(S.t*4)!==Math.floor((S.t-dt)*4)) updateHUD();
  }
  S.cars.forEach(c=>{ if(!S.drag||S.drag.car!==c) c.vis+=(c.pos-c.vis)*Math.min(1,dt*18);
    if(c.crush>0){ c.crush+=dt*1.8; if(c.crush>=1){ c.removed=true; c.crush=0; checkLifeline(); } } });
  if(S.state==='exit'){
    const target=124-48; S.truckPx=Math.min(target,S.truckPx+dt*60);
    if(S.truckPx>=target){ S.state='spray'; S.sprayT=0; sirenOff(); sfx.water(); }
  }
  if(S.state==='spray'){
    S.sprayT+=dt; S.fire=Math.max(0,S.fire-dt*0.7);
    for(let k=0;k<4;k++) S.particles.push({x:122,y:BY+EXIT_ROW*CELL+5,vx:40+Math.random()*30,vy:-50-Math.random()*40,life:0.7,c:Math.random()<.5?'#7fd0ff':'#d8f2ff',g:140});
    if(S.sprayT>0.9&&S.sprayT-dt<=0.9) sfx.water();
    if(S.fire<=0&&S.sprayT>1.6){ S.state='done'; sfx.win(); setTimeout(showSuccess,700); }
  }
  S.particles.forEach(p=>{ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=(p.g||0)*dt; p.life-=dt; });
  S.particles=S.particles.filter(p=>p.life>0);
  // 연기
  if(S.fire>0.05 && Math.random()<dt*20*S.fire) S.particles.push({x:128+Math.random()*26,y:12,vx:(Math.random()-.3)*8,vy:-10-Math.random()*10,life:1.4,c:Math.random()<.5?'#4a4a55':'#2e2e36',g:-2,size:2});
}
