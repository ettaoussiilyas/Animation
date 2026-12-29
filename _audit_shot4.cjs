const { chromium } = require('playwright-core');
(async()=>{
 const b = await chromium.launch({channel:'chrome',headless:true});
 const p = await b.newPage({viewport:{width:1200,height:900}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8765/_audit_closeup.html');
 await p.waitForFunction(()=>window.__done===true,{timeout:60000});
 await p.screenshot({path:process.env.LOCALAPPDATA+'\\Temp\\opencode\\audit_draisienne\\closeup.png'});
 await b.close();
})();
