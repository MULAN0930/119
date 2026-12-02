/* render.js — 그리기 — 8bit 픽셀 렌더링 */

/* ---------- 그리기 (8bit) ---------- */
function shade(hex,a){ const n=parseInt(hex.slice(1),16); let r=n>>16,g=(n>>8)&255,b=n&255;
  r=Math.max(0,Math.min(255,r+a)); g=Math.max(0,Math.min(255,g+a)); b=Math.max(0,Math.min(255,b+a));
  return '#'+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1); }
function R(x,y,w,h,c){ ctx.fillStyle=c; ctx.fillRect(Math.round(x),Math.round(y),w,h); }

const THEME={
  house:{side:'#5e5a66',roofs:['#8a3b2e','#5b6f8a','#7a6a3a','#6b3d5c'],sky:'#1b1836'},
  apt:{side:'#5d6270',roofs:['#9aa0ab','#868c98','#a8adb6'],sky:'#1a2238'},
  market:{side:'#6a5f55',roofs:['#c43c3c','#e8e4d8','#3c7ac4','#e0a826'],sky:'#2a1f2c'},
  calm:{side:'#5e6470',roofs:['#5b6f8a','#4d8a5b','#8a8f9c'],sky:'#1d2a3a'}};

function draw(){
  ctx.clearRect(0,0,W,H);
  if(!S){ R(0,0,W,H,'#12121a'); return; }
  const th=THEME[S.def.theme];
  // 하늘/배경 건물(상단)
  R(0,0,W,H,th.sky);
  for(let i=0;i<7;i++){ const x=i*18-2, h=10+((i*7)%3)*3; const col=th.roofs[i%th.roofs.length];
    R(x,BY-6-h,16,h+6,shade(col,-30)); R(x,BY-6-h,16,2,col);
    for(let wy=BY-h-2;wy<BY-8;wy+=4) for(let wx=x+3;wx<x+14;wx+=4) R(wx,wy,2,2,(i+wy+wx)%5? '#ffd97a':'#3a3550'); }
  if(S.def.theme==='market'){ for(let i=0;i<10;i++){ R(i*12,BY-8,12,3,i%2?'#e8e4d8':'#c43c3c'); } }
  // 인도
  R(0,BY-4,W,4,th.side); R(0,BY+96,W,H-BY-96,th.side); R(0,BY,BX,96,th.side); R(BX+96,BY,24,96,th.side);
  for(let x=0;x<W;x+=8){ R(x,BY-4,1,4,shade(th.side,-18)); R(x,BY+96,1,8,shade(th.side,-18)); }
  // 도로(보드)
  R(BX,BY,96,96,'#34343f');
  S.dots.forEach(d=>R(BX+d[0],BY+d[1],1,1,d[2]<.5?'#2b2b35':'#40404c'));
  // 출구 도로
  R(BX+96,BY+EXIT_ROW*CELL,24,CELL,'#34343f');
  for(let x=BX+98;x<BX+118;x+=6) R(x,BY+EXIT_ROW*CELL+7,3,2,'#ffd23f');
  // 연석
  ctx.fillStyle='#8c8c96'; ctx.fillRect(BX-1,BY-1,98,1); ctx.fillRect(BX-1,BY+96,98,1); ctx.fillRect(BX-1,BY-1,1,98);
  ctx.fillRect(BX+96,BY-1,1,EXIT_ROW*CELL+1); ctx.fillRect(BX+96,BY+(EXIT_ROW+1)*CELL,1,96-(EXIT_ROW+1)*CELL+1);
  // 금지구역(불법주차 원위치) / 소방차 전용구역
  S.cars.forEach(c=>{ if(!c.zone) return;
    for(let k=0;k<c.len;k++){ const zx=BX+(c.dir==='h'?c.zone.c+k:c.zone.c)*CELL, zy=BY+(c.dir==='h'?c.zone.r:c.zone.r+k)*CELL;
      for(let i=0;i<16;i++) for(let j=0;j<16;j++) if(((i+j)%6)<2) R(zx+i,zy+j,1,1,S.def.zoneLabel?'#c9a21f':'#7a2d2d');
      if(S.def.zoneLabel){ R(zx,zy,16,1,'#d23a3a'); R(zx,zy+15,16,1,'#d23a3a'); R(zx,zy,1,16,'#d23a3a'); R(zx+15,zy,1,16,'#d23a3a'); } } });
  // 주차 칸(합법)
  S.cars.forEach(c=>{ if(!c.slot) return; const x=BX+c.slot.c*CELL, y=BY+c.slot.r*CELL;
    const w=c.dir==='h'?c.len*CELL:CELL, h=c.dir==='h'?CELL:c.len*CELL;
    R(x,y,w,1,'#cfcfd8'); R(x,y+h-1,w,1,'#cfcfd8'); R(x,y,1,h,'#cfcfd8'); R(x+w-1,y,1,h,'#cfcfd8'); });
  // 고정 장애물
  S.fixed.forEach(f=>{ const x=BX+f[1]*CELL, y=BY+f[0]*CELL;
    if(S.def.theme==='market'){ R(x+1,y+3,14,12,'#7a5230'); for(let i=0;i<7;i++) R(x+1+i*2,y+1,2,4,i%2?'#e8e4d8':'#c43c3c');
      R(x+3,y+8,4,4,'#e0a826'); R(x+9,y+8,4,4,'#6cbf4a'); }
    else { R(x+1,y+1,14,14,'#6b5a45'); R(x+2,y+2,12,12,'#3f8a3a'); R(x+4,y+3,4,4,'#5cb84f'); R(x+9,y+8,4,4,'#5cb84f'); } });
  // 생명선
  if(S.lifeline&&(S.state==='play'||S.state==='exit')){
    const t=S.cars[0], a=0.35+0.25*Math.sin(S.t*8);
    ctx.globalAlpha=a; const x0=BX+(t.vis+t.len)*CELL; R(x0,BY+EXIT_ROW*CELL+2,BX+96+24-x0,12,'#fff27a');
    ctx.globalAlpha=1;
    for(let x=Math.ceil(x0/4)*4;x<BX+118;x+=8){ const px=x+((S.t*30)%8); if(px<BX+118) R(px,BY+EXIT_ROW*CELL+7,2,2,'#fff'); } }
  // 차량
  S.cars.forEach(c=>{ if(c.removed||c.type==='truck') return; drawCar(c); });
  drawTruck(S.cars[0]);
  // 건물
  drawBuilding();
  // 입자
  S.particles.forEach(p=>{ ctx.globalAlpha=Math.max(0,Math.min(1,p.life)); R(p.x,p.y,p.size||1,p.size||1,p.c); }); ctx.globalAlpha=1;
  // 드래그 중 선택 표시
  if(S.drag){ const c=S.drag.car; const b=carBox(c); ctx.strokeStyle='#fff'; ctx.lineWidth=1; ctx.strokeRect(b.x-0.5,b.y-0.5,b.w+1,b.h+1); }
}
function carBox(c){ return c.dir==='h'?{x:BX+c.vis*CELL,y:BY+c.r*CELL,w:c.len*CELL,h:CELL}:{x:BX+c.c*CELL,y:BY+c.vis*CELL,w:CELL,h:c.len*CELL}; }
function drawCar(c){
  const b=carBox(c); let sx=0,sy=0;
  if(c.crush>0){ sx=(Math.random()-.5)*3; sy=(Math.random()-.5)*3; ctx.globalAlpha=1-c.crush; }
  const x=b.x+1+sx, y=b.y+1+sy, w=b.w-2, h=b.h-2, col=c.color, dk=shade(col,-50), lt=shade(col,40);
  // 바퀴
  if(c.dir==='h'){ R(x+2,y-0,3,1,'#111'); R(x+w-5,y,3,1,'#111'); R(x+2,y+h-1,3,1,'#111'); R(x+w-5,y+h-1,3,1,'#111'); }
  else { R(x,y+2,1,3,'#111'); R(x+w-1,y+2,1,3,'#111'); R(x,y+h-5,1,3,'#111'); R(x+w-1,y+h-5,1,3,'#111'); }
  R(x+1,y+1,w-2,h-2,dk); R(x+1,y+1,w-3,h-3,col); R(x+2,y+2,w-5,1,lt);
  // 유리/지붕
  if(c.dir==='h'){ R(x+w-7,y+3,2,h-6,'#9fd4ff'); R(x+4,y+3,2,h-6,'#6aa6d0'); R(x+7,y+3,w-15,h-6,dk); R(x+8,y+4,w-17,h-8,shade(col,-20)); }
  else { R(x+3,y+h-7,w-6,2,'#9fd4ff'); R(x+3,y+4,w-6,2,'#6aa6d0'); R(x+3,y+7,w-6,h-15,dk); R(x+4,y+8,w-8,h-17,shade(col,-20)); }
  // 불법주차 표시
  if(c.type==='illegal'){
    if(Math.floor(S.t*3)%2===0){ ctx.strokeStyle='#ff3b3b'; ctx.lineWidth=1; ctx.strokeRect(b.x+0.5+sx,b.y+0.5+sy,b.w-1,b.h-1); }
    const ix=b.x+b.w/2-2, iy=b.y+b.h/2-3; R(ix,iy,5,6,'#ff3b3b'); R(ix+2,iy+1,1,2,'#fff'); R(ix+2,iy+4,1,1,'#fff');
  }
  ctx.globalAlpha=1;
}
function drawTruck(t){
  let x=BX+t.vis*CELL+1, y=BY+t.r*CELL+1; if(S.truckPx!==null) x=S.truckPx+1;
  const w=t.len*CELL-2, h=CELL-2;
  R(x+3,y,4,1,'#111'); R(x+w-12,y,4,1,'#111'); R(x+3,y+h-1,4,1,'#111'); R(x+w-12,y+h-1,4,1,'#111');
  R(x+1,y+1,w-2,h-2,'#8e1418'); R(x+1,y+1,w-3,h-3,'#d8262b'); R(x+2,y+2,w-5,1,'#ff6a6a');
  // 사다리
  R(x+3,y+4,w-17,1,'#e8e8e8'); R(x+3,y+h-5,w-17,1,'#e8e8e8');
  for(let i=x+4;i<x+w-14;i+=3) R(i,y+4,1,h-8,'#c8c8c8');
  // 캡
  R(x+w-12,y+2,9,h-4,'#b81d22'); R(x+w-5,y+3,2,h-6,'#9fd4ff');
  // 경광등
  const on=Math.floor(S.t*6)%2===0 && S.state!=='done' && S.state!=='intro';
  R(x+w-10,y+4,2,3,on?'#ff3030':'#5a1010'); R(x+w-10,y+h-7,2,3,on?'#5a8cff':'#10205a');
  if(on){ ctx.globalAlpha=0.25; R(x+w-14,y-1,10,h+2,'#ff3030'); ctx.globalAlpha=1; }
  // 흰 줄
  R(x+2,y+h/2-0.5,w-15,1,'#fff2b0');
}
function drawBuilding(){
  const bx=126, by=10, bw=30, bh=110;
  R(bx,by,bw,bh,'#4b4456'); R(bx,by,bw,2,'#6c6478'); R(bx+bw-2,by,2,bh,'#3a3445');
  const burning=Math.round(S.fire*21);
  for(let k=0;k<21;k++){ const col=k%3,row=Math.floor(k/3); const wx=bx+3+col*9, wy=by+6+row*14;
    const idx=S.winOrder.indexOf(k), on=idx<burning;
    if(on){ const f=Math.floor(S.t*10+k)%3; R(wx,wy,6,8,'#3a1208'); R(wx+1,wy+2-f%2,4,6,'#ff7a1a'); R(wx+2,wy+4-f,2,4,'#ffd23f');
      if(f===0) R(wx+1,wy-2,4,2,'#ff9a2a'); }
    else R(wx,wy,6,8,S.state==='done'||S.state==='spray'?'#2a3e5a':'#1d2433'); }
  R(bx+11,by+bh-12,8,12,'#2a2230');
  if(S.fire>0.7){ const f=Math.floor(S.t*8)%2; R(bx+4,by-4-f*2,22,4,'#ff7a1a'); R(bx+9,by-7-f,12,3,'#ffd23f'); }
}
