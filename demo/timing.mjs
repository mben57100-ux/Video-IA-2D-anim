// Construit timing.json : durées estimées, ou réelles si voix/NN.wav + voix/env.json existent
import fs from 'fs';const L=JSON.parse(fs.readFileSync('lines.json'));let E={};try{E=JSON.parse(fs.readFileSync('voix/env.json'))}catch{}
let t=0;const lines=L.map((l,i)=>{const e=E[i],d=e?e.dur:l.est,t0=t,start=t0+l.gap,end=start+d;t=end+(l.tail??.25);return{...l,t0,start,end,t1:t,...(e?{env:e.env,envRate:e.rate}:{})}});
fs.writeFileSync('timing.json',JSON.stringify({dur:t,lines}));console.log(t.toFixed(2),lines.map(l=>l.shot+'@'+l.t0.toFixed(1)).join(' '));
