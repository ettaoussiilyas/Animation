const { chromium } = require('playwright-core');
(async()=>{
 const b = await chromium.launch({channel:'chrome',headless:true});
 const p = await b.newPage({viewport:{width:1230,height:560}});
 p.on('console',m=>console.log('C',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8765/_audit_preview2.html');
 await p.waitForFunction(()=>window.__done===true,{timeout:60000});
 await p.screenshot({path:process.env.LOCALAPPDATA+'\\Temp\\opencode\\audit_draisienne\\walkers.png'});
 await b.close();
})();
