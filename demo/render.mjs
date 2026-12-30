// node render.mjs qc            -> out/qc.jpg (planche)   |   node render.mjs full [largeur] [fps] -> out/video.mp4 (muet)
import {createRequire} from 'module';import http from 'http';import fs from 'fs';import path from 'path';import {spawn,execFileSync} from 'child_process';
const {chromium}=createRequire(import.meta.url)('playwright');const [,,mode='qc',w='720',fps='24',only]=process.argv;fs.mkdirSync('out',{recursive:true});
const ty={'.js':'text/javascript','.html':'text/html','.json':'application/json','.woff2':'font/woff2'};
const root=process.cwd();const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));if(!f.startsWith(root)||!fs.existsSync(f)){r.writeHead(404);return r.end()}r.writeHead(200,{'content-type':ty[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0,'127.0.0.1');
await new Promise(r=>srv.once('listening',r));const url=`http://127.0.0.1:${srv.address().port}/index.html?w=${w}`;
const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const open=async()=>{const p=await b.newPage();p.on('console',m=>/error/i.test(m.type())&&console.log(m.text().slice(0,900)));p.on('pageerror',e=>console.log('ERR',e.message));await p.goto(url);await p.waitForFunction('window.ready',null,{timeout:60000});return p};
const grab=async(p,t)=>Buffer.from((await p.evaluate(t=>shot(t),t)).split(',')[1],'base64');
if(mode=='qc'){const p=await open();const {lines}=JSON.parse(fs.readFileSync('timing.json'));let n=0;const c=Date.now();fs.rmSync('out/q',{recursive:true,force:true});fs.mkdirSync('out/q',{recursive:true});
 for(const l of lines){if(only&&!only.split(',').includes(l.shot))continue;for(const f of(['reveal','button','end','shrink'].includes(l.shot)?[.35,.85]:[.6]))fs.writeFileSync(`out/q/${String(n++).padStart(2,'0')}.jpg`,await grab(p,l.t0+(l.t1-l.t0)*f))}
 console.log(n,'images',((Date.now()-c)/n).toFixed(0),'ms/image');execFileSync('ffmpeg',['-v','error','-y','-i','out/q/%02d.jpg','-vf',`scale=360:-1,tile=${Math.min(6,n)}x${Math.ceil(n/6)}`,'-frames:v','1','out/qc.jpg'])}
else{const P=await Promise.all([1,2,3,4].map(open));const N=Math.floor(await P[0].evaluate('DUR')*fps);const ff=spawn('ffmpeg',['-v','error','-y','-f','image2pipe','-c:v','mjpeg','-r',fps,'-i','-','-vf','scale=1080:1920:flags=lanczos','-c:v','libx264','-crf','17','-preset','veryfast','-pix_fmt','yuv420p','out/video.mp4'],{stdio:['pipe','inherit','inherit']});
 const buf=new Map();let nx=0,wr=0;const c=Date.now();await Promise.all(P.map(async p=>{while(nx<N){const i=nx++;buf.set(i,await grab(p,i/fps));while(buf.has(wr)){ff.stdin.write(buf.get(wr));buf.delete(wr++)}if(i%120==0)console.log(i,'/',N,((Date.now()-c)/1000).toFixed(0)+'s')}}));ff.stdin.end();await new Promise(r=>ff.on('close',r));console.log('ok',N)}
await b.close();srv.close();
