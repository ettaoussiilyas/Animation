const { chromium } = require('playwright-core');
(async()=>{
 const b = await chromium.launch({channel:'chrome',headless:true});
 const p = await b.newPage({viewport:{width:900,height:430*4}});
 p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://127.0.0.1:8765/_audit_side.html?ids=vintage-penny-farthing-bicycle,classic-roadster-bicycle,road-racing-bicycle,city-commuter-bicycle');
 await p.waitForFunction(()=>window.__done===true,{timeout:60000});
 await p.screenshot({path:process.env.LOCALAPPDATA+'\\Temp\\opencode\\audit_draisienne\\side.png'});
 await b.close();
})();
