/* solver.js — BFS 솔버 — "불법주차가 없었다면" 최소 호출 수 계산 */

/* ---------- 솔버: '불법주차가 없었다면' 최소 호출 수 계산 ---------- */
function solve(cars,fixed){
  const key=s=>s.join(','), start=cars.map(c=>c.dir==='h'?c.c:c.r);
  const goal=s=>s[0]===N-cars[0].len;
  if(goal(start)) return [];
  const seen=new Map([[key(start),null]]); let q=[start];
  while(q.length){ const nq=[];
    for(const s of q){
      const g=Array.from({length:N},()=>Array(N).fill(-1));
      fixed.forEach(f=>g[f[0]][f[1]]=99);
      cars.forEach((c,i)=>{for(let k=0;k<c.len;k++){ if(c.dir==='h') g[c.r][s[i]+k]=i; else g[s[i]+k][c.c]=i; }});
      for(let i=0;i<cars.length;i++){ const c=cars[i];
        for(const d of[-1,1]){ let p=s[i];
          while(true){ p+=d; if(p<0||p+c.len>N) break;
            const edge=d>0?p+c.len-1:p;
            const v=c.dir==='h'?g[c.r][edge]:g[edge][c.c];
            if(v!==-1) break;
            const ns=s.slice(); ns[i]=p; const k=key(ns);
            if(!seen.has(k)){ seen.set(k,{prev:key(s),car:i});
              if(goal(ns)){ const path=[]; let cur=k; while(seen.get(cur)){path.unshift(seen.get(cur).car);cur=seen.get(cur).prev;} return path; }
              nq.push(ns); }
          }}}}
    q=nq; }
  return null;
}
