/* state.js — 게임 상태 — 스테이지 로드, 격자 판정 */

/* ---------- 상태 ---------- */
let S=null, stageIdx=0;
const $=id=>document.getElementById(id);
function rng(seed){ return ()=>{ seed=(seed*16807)%2147483647; return seed/2147483647; }; }

function loadStage(i){
  stageIdx=i; const d=STAGES[i];
  const cars=d.cars.map((c,k)=>({...c,id:k,pos:c.dir==='h'?c.c:c.r,vis:c.dir==='h'?c.c:c.r,
    slot:c.type==='legal'?{r:c.r,c:c.c}:null, zone:c.type==='illegal'?{r:c.r,c:c.c}:null, removed:false, crush:0}));
  const legalOnly=d.cars.filter(c=>c.type!=='illegal');
  const ideal=solve(legalOnly,d.fixed);
  const r=rng(1234+i*77); const dots=[]; for(let k=0;k<140;k++) dots.push([Math.floor(r()*96),Math.floor(r()*96),r()]);
  const winOrder=[]; for(let k=0;k<21;k++) winOrder.push(k); winOrder.sort(()=>r()-0.5);
  S={def:d,cars,fixed:d.fixed,time:TOTAL,calls:0,forced:0,forceLeft:d.force,illegalLost:0,
     state:'intro',fire:0.12,truckPx:null,dots,winOrder,particles:[],t:0,drag:null,forceMode:false,
     lifeline:false,idealCalls:ideal?ideal.filter(x=>x!==0).length:null,lastTick:0,sprayT:0,endT:0};
  $('stageName').innerHTML=`STAGE ${i+1} · <b>${d.name}</b>`;
  updateHUD(); setHint('');
  showIntro();
}

/* ---------- 그리드 ---------- */
function grid(exclude){
  const g=Array.from({length:N},()=>Array(N).fill(-1));
  S.fixed.forEach(f=>g[f[0]][f[1]]=99);
  S.cars.forEach(c=>{ if(c.removed||c.id===exclude) return;
    for(let k=0;k<c.len;k++){ if(c.dir==='h') g[c.r][c.pos+k]=c.id; else g[c.pos+k][c.c]=c.id; } });
  return g; }
function carAt(col,row){
  return S.cars.find(c=>!c.removed && (c.dir==='h' ? (c.r===row && col>=c.pos && col<c.pos+c.len)
                                                    : (c.c===col && row>=c.pos && row<c.pos+c.len))); }
function pathClear(){
  const t=S.cars[0], g=grid(0);
  for(let c=t.pos+t.len;c<N;c++) if(g[EXIT_ROW][c]!==-1) return false; return true; }
