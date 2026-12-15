const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1280,height:720}});
for(const k of ['A','B','C']){await p.goto('file://'+__dirname+'/'+k+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
await p.screenshot({path:__dirname+'/thumb_'+k+'.jpg',type:'jpeg',quality:92});}await b.close();})();
