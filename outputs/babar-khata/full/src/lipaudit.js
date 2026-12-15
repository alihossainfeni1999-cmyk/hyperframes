const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('file://'+process.cwd()+'/full.html');await p.waitForTimeout(500);
const res=await p.evaluate(()=>{const out=[];
 for(const s of TL.shots){ for(const sp of s.speak){ const key=sp.who; const vars=TL.actors[key].vars; const seq=[];
   for(let t=sp.a;t<=sp.b;t+=1/24){ render(t); const sc=key.split('_').slice(0,-1).join('_');
     const vis=vars.find(n=>{const el=document.getElementById(key+'_'+n); return el&&el.style.opacity==='1';}); seq.push(vis);}
   const talk=seq.filter(v=>v&&(v.endsWith('t')||v==='vs'||v==='vs2')).length; let sw=0, run=[] ,r=1;
   for(let i=1;i<seq.length;i++){ if(seq[i]!==seq[i-1]){sw++; run.push(r); r=1;} else r++; }
   const one=run.filter(x=>x===1).length;
   out.push([key,sp.kind,sp.a.toFixed(1),seq.length,(talk/seq.length).toFixed(2),sw,one,[...new Set(seq)].join(',')]); } }
 return out;});
for(const r of res) console.log(r.join(' | '));
await b.close();})();
