const {chromium}=require('playwright');const {spawn}=require('child_process');
(async()=>{const [,,f0,f1,out]=process.argv;const fps=24;const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720},deviceScaleFactor:3});
await p.goto('file://'+process.cwd()+'/full.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
const ff=spawn('ffmpeg',['-loglevel','error','-y','-f','image2pipe','-framerate',''+fps,'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','20','-preset','medium','-tune','animation',out]);
const t0=Date.now();
for(let i=+f0;i<+f1;i++){await p.evaluate(t=>render(t),i/fps);const buf=await p.screenshot({type:'jpeg',quality:94});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));
 if((i-f0)%480===0) console.log(out,i,((Date.now()-t0)/1000).toFixed(0)+'s');}
ff.stdin.end();await new Promise(r=>ff.on('close',r));await b.close();console.log('done',out,((Date.now()-t0)/1000).toFixed(0)+'s');})();
