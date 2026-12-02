/* sound.js — 사운드 — Web Audio 8bit 효과음과 사이렌 */

/* ---------- 사운드 (Web Audio, 8bit 신스) ---------- */
const SND={ctx:null,muted:false,siren:null,sirenTimer:null};
function audioInit(){ if(SND.ctx) return; SND.ctx=new (window.AudioContext||window.webkitAudioContext)();
  SND.master=SND.ctx.createGain(); SND.master.gain.value=0.5; SND.master.connect(SND.ctx.destination);
  const len=SND.ctx.sampleRate; SND.noise=SND.ctx.createBuffer(1,len,SND.ctx.sampleRate);
  const d=SND.noise.getChannelData(0); for(let i=0;i<len;i++) d[i]=Math.random()*2-1; }
function tone(f,dur,{type='square',vol=0.12,to=null,delay=0}={}){
  if(!SND.ctx||SND.muted) return; const t=SND.ctx.currentTime+delay;
  const o=SND.ctx.createOscillator(), g=SND.ctx.createGain(); o.type=type; o.frequency.setValueAtTime(f,t);
  if(to) o.frequency.exponentialRampToValueAtTime(to,t+dur);
  g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  o.connect(g); g.connect(SND.master); o.start(t); o.stop(t+dur+0.02); }
function noise(dur,{vol=0.2,freq=1200,q=0.8,delay=0,type='bandpass'}={}){
  if(!SND.ctx||SND.muted) return; const t=SND.ctx.currentTime+delay;
  const s=SND.ctx.createBufferSource(); s.buffer=SND.noise;
  const f=SND.ctx.createBiquadFilter(); f.type=type; f.frequency.value=freq; f.Q.value=q;
  const g=SND.ctx.createGain(); g.gain.setValueAtTime(vol,t); g.gain.exponentialRampToValueAtTime(0.001,t+dur);
  s.connect(f); f.connect(g); g.connect(SND.master); s.start(t, Math.random()*0.5); s.stop(t+dur+0.02); }
const sfx={
  pick(){ tone(330,0.05,{vol:0.08}); },
  move(){ tone(440,0.07,{to:660,vol:0.1}); },
  truck(){ tone(220,0.09,{to:330,vol:0.12}); },
  ring(){ for(let i=0;i<4;i++) tone(i%2?1400:1150,0.06,{vol:0.06,delay:i*0.07}); },
  excuse(){ tone(160,0.22,{type:'sawtooth',vol:0.07,to:120}); },
  ok(){ tone(660,0.06,{vol:0.07}); tone(880,0.08,{vol:0.07,delay:0.07}); },
  denied(){ tone(110,0.25,{type:'square',vol:0.1}); },
  crash(){ noise(0.45,{vol:0.5,freq:900,q:0.5}); tone(90,0.35,{vol:0.2,to:40}); tone(1800,0.15,{type:'triangle',vol:0.05,to:600,delay:0.05}); },
  chime(){ [523,659,784].forEach((f,i)=>tone(f,0.12,{vol:0.08,delay:i*0.08})); },
  tick(){ tone(1000,0.025,{vol:0.05}); },
  crackle(){ noise(0.06,{vol:0.07,freq:2500+Math.random()*2000,q:2}); },
  water(){ noise(1.4,{vol:0.18,freq:3000,q:0.4,type:'highpass'}); },
  win(){ [523,659,784,1047,784,1047].forEach((f,i)=>tone(f,0.14,{vol:0.1,delay:i*0.11})); },
  fail(){ [440,370,311,262,196].forEach((f,i)=>tone(f,0.22,{type:'triangle',vol:0.14,delay:i*0.18})); noise(1.2,{vol:0.2,freq:300,delay:0.3}); },
  start(){ [392,523,659,784].forEach((f,i)=>tone(f,0.09,{vol:0.09,delay:i*0.07})); }
};
function sirenOn(loud=false){
  if(!SND.ctx||SND.muted){ sirenOff(); return; }
  if(SND.siren){ SND.siren.g.gain.setTargetAtTime(loud?0.06:0.022,SND.ctx.currentTime,0.1); return; }
  const o=SND.ctx.createOscillator(), g=SND.ctx.createGain(); o.type='square'; g.gain.value=loud?0.06:0.022;
  o.connect(g); g.connect(SND.master); o.start(); SND.siren={o,g}; let hi=false;
  const step=()=>{ if(!SND.siren) return; hi=!hi; o.frequency.setTargetAtTime(hi?880:660,SND.ctx.currentTime,0.03); };
  step(); SND.sirenTimer=setInterval(step,420); }
function sirenOff(){ if(SND.siren){ try{SND.siren.o.stop();}catch(e){} SND.siren=null; } clearInterval(SND.sirenTimer); }
