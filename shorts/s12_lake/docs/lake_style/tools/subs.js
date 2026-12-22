const fs=require('fs');
const src=fs.readFileSync('/home/user/j/shorts/lake/web/scene.js','utf8').split('\n');
const subTxt=src.slice(1604,1783).join('\n'); // "const SUB = {" .. "};"
const SUB=eval('('+subTxt.replace(/^const SUB = /,'').replace(/;\s*$/,'')+')');
const TIMING=JSON.parse(fs.readFileSync('/home/user/j/shorts/lake/build/timing.json','utf8'));
const TOTAL=+process.argv[2];
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const shotStart=i=>i===0?0:TIMING.timing[i].start-0.05;
function lineWordTime(i, word, after){const key=word.toLowerCase().replace(/[^a-z0-9']/g,''),W=TIMING.timing[i].words||[];
 for(const w of W) if(w.s>=after-0.02&&w.w.toLowerCase().replace(/[^a-z0-9']/g,'')===key) return w.s;
 for(const w of W) if(w.w.toLowerCase().replace(/[^a-z0-9']/g,'')===key) return w.s; return null;}
const out=[];
for(let i=0;i<TIMING.timing.length;i++){
 const list=SUB[i]; const s0=shotStart(i), s1=i+1<TIMING.timing.length?shotStart(i+1):TOTAL, d=s1-s0;
 if(!list){out.push({line:i,k:0,t0:s0,t1:s1,s:{}});continue;}
 const res=(at,prev,fb)=>{if(typeof at==='number')return at*d;const w=lineWordTime(i,at,s0+prev);if(w===null)return fb;return Math.max(prev,w-s0-0.04);};
 let prev=0;const o=[];
 list.forEach((s,j)=>{const t0=j===0?0:res(s.at,prev,prev+(d-prev)/(list.length-j+1));o.push({t0,s});prev=t0;});
 o.forEach((x,j)=>{x.t1=j+1<o.length?o[j+1].t0:d;out.push({line:i,k:j,t0:s0+x.t0,t1:s0+x.t1,s:x.s});});
}
fs.writeFileSync('lake_subs.json',JSON.stringify(out,null,0));
const L=out.map(o=>o.t1-o.t0).sort((a,b)=>a-b);
const q=p=>L[Math.floor(p*(L.length-1))];
console.log('n',out.length,'median',q(.5).toFixed(2),'p10',q(.1).toFixed(2),'p25',q(.25).toFixed(2),'p75',q(.75).toFixed(2),'p90',q(.9).toFixed(2),'min',L[0].toFixed(2),'max',L[L.length-1].toFixed(2),'mean',(L.reduce((a,b)=>a+b)/L.length).toFixed(2));
// categories
let push=0,pull=0,crash=0,pan=0,roll=0,orbit=0,trk=0,still=0,moveP1=0,fovs=[];
for(const o of out){const s=o.s;if(!s.L)continue;fovs.push(s.fov||50);
 if(s.crash)crash++; if((s.push||0)>0)push++; if((s.push||0)<0)pull++; if(s.pan||s.L1)pan++; if(s.roll)roll++; if(s.a!==undefined)orbit++; if(s.trk)trk++; if(s.P1)moveP1++;
 if(!s.push&&!s.P1&&!s.crash&&!s.pan&&!s.L1)still++;}
console.log({push,pull,crash,pan,roll,orbit,trk,P1:moveP1,still});
fovs.sort((a,b)=>a-b);console.log('fov median',fovs[fovs.length>>1],'min',fovs[0],'max',fovs[fovs.length-1],'mean',(fovs.reduce((a,b)=>a+b)/fovs.length).toFixed(1));
const hist={};fovs.forEach(f=>{const b=Math.floor(f/4)*4;hist[b]=(hist[b]||0)+1});console.log(hist);
