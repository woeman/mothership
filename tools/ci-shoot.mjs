// In GitHub Actions: runs one item of ci/request.json in a real browser against the live games and saves pictures.
import http from 'http';import fs from 'fs';import path from 'path';import {execFileSync} from 'child_process';import {chromium} from 'playwright';
const job=JSON.parse(process.env.JOB),LIVE='https://woeman.github.io',T={html:'text/html; charset=utf-8',js:'text/javascript',mjs:'text/javascript',css:'text/css',json:'application/json',png:'image/png',jpg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml',mp4:'video/mp4',woff2:'font/woff2',glb:'model/gltf-binary',wasm:'application/wasm'};
const cache=new Map();
http.createServer(async(q,s)=>{try{const u=new URL(q.url,'http://x'),p=decodeURIComponent(u.pathname);
if(p.startsWith('/channel-woe/')){let f=path.join('site',p.slice(13));if(p.endsWith('/'))f+='index.html';if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end('404')}
const st=fs.statSync(f),r=/bytes=(\d*)-(\d*)/.exec(q.headers.range||''),h={'content-type':T[f.split('.').pop()]||'application/octet-stream','accept-ranges':'bytes'};if(r){const a=+r[1]||0,b=r[2]?+r[2]:st.size-1;s.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${st.size}`,'content-length':b-a+1});return fs.createReadStream(f,{start:a,end:b}).pipe(s)}
s.writeHead(200,{...h,'content-length':st.size});return fs.createReadStream(f).pipe(s)}
const k=p+u.search;let c=cache.get(k);if(!c){const r=await fetch(LIVE+k);c={st:r.status,ct:r.headers.get('content-type')||'',b:Buffer.from(await r.arrayBuffer())};if(c.st===200)cache.set(k,c);else console.log(c.st,k)}
s.writeHead(c.st,{'content-type':c.ct});s.end(c.b)}catch(e){console.log('serve',q.url,e.message);s.writeHead(502);s.end()}}).listen(8080);
const w=job.w||960,h=job.h||540,out=`out/${job.name}`;fs.mkdirSync(out,{recursive:true});
const b=await chromium.launch({channel:'chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});
const p=await b.newPage({viewport:{width:w,height:h},hasTouch:!!job.touch,isMobile:!!job.touch});const log=[];const add=x=>{x=String(x).slice(0,260);if(!log.includes(x)&&log.length<60)log.push(x)};
p.on('pageerror',e=>add('ERR '+(e.stack||e.message).slice(0,240)));p.on('console',m=>{if(['error'].includes(m.type())||/^TV/.test(m.text()))add(m.type()+' '+m.text())});
const url=job.url||`test.html?id=${job.id}&style=${job.style||''}&dpr=${job.dpr||1}`;
await p.goto('http://localhost:8080/channel-woe/'+url,{waitUntil:'domcontentloaded',timeout:90000}).catch(e=>add(e.message));
const at=job.at||[15,30,50,70,95,120,150,180];let t0=Date.now(),i=0;const acts=job.acts||[];
const shot=async n=>p.screenshot({path:`${out}/${String(n).padStart(2,'0')}.jpg`,type:'jpeg',quality:80,timeout:120000}).catch(e=>add('shot '+e.message.slice(0,80)));
for(const a of [...at.map(t=>({t})),...acts].sort((x,y)=>x.t-y.t)){const d=a.t*1000-(Date.now()-t0);if(d>0)await p.waitForTimeout(d);
 if(a.key)await p.keyboard.press(a.key);else if(a.click)await p.mouse.click(...a.click);else if(a.tap)await p.touchscreen.tap(...a.tap);else if(a.eval)add('eval '+JSON.stringify(await p.evaluate(a.eval).catch(e=>e.message)));else await shot(i++)}
const L=await p.evaluate(()=>window.LOG||null).catch(()=>null);
let fr=null;if(job.frameEval){const f=p.frames().find(f=>f.url().includes('/play/'));fr=await f?.evaluate(job.frameEval).catch(e=>e.message)}
fs.writeFileSync(`${out}/log.json`,JSON.stringify({job,secs:Math.round((Date.now()-t0)/1000),errors:log,events:L,frameEval:fr},null,1));
await b.close();
const cols=job.cols||(w>h?3:6),tw=job.tile||(w>h?640:260);
if(i)execFileSync('ffmpeg',['-loglevel','error','-y','-framerate','1','-i',`${out}/%02d.jpg`,'-vf',`scale=${tw}:-2,tile=${cols}x${Math.ceil(i/cols)}:padding=4`,'-frames:v','1','-q:v','5',`${out}/sheet.jpg`]);
if(!job.keep)for(const f of fs.readdirSync(out))if(/^\d+\.jpg$/.test(f))fs.unlinkSync(`${out}/${f}`);
process.exit(0);
