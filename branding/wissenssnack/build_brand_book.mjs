import { chromium } from 'playwright-core';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const root=path.dirname(fileURLToPath(import.meta.url));
const executablePath=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].filter(Boolean).find(v=>fs.existsSync(v));
if(!executablePath)throw Error('Chrome not found');
const browser=await chromium.launch({executablePath,headless:true});
try{
  const page=await browser.newPage();
  await page.goto(pathToFileURL(path.join(root,'BRAND_BOOK.html')).href,{waitUntil:'load'});
  await page.evaluate(()=>document.fonts.ready);
  await page.pdf({path:path.join(root,'BRAND_BOOK.pdf'),preferCSSPageSize:true,printBackground:true});
  const check=await page.evaluate(()=>[...document.querySelectorAll('.page')].map(p=>({height:p.clientHeight,scrollHeight:p.scrollHeight,images:[...p.querySelectorAll('img')].every(i=>i.complete&&i.naturalWidth>0)})));
  if(check.some(p=>p.scrollHeight>p.height+1||!p.images))throw Error('Brand book overflow or missing image: '+JSON.stringify(check));
  console.log(JSON.stringify(check));
}finally{await browser.close()}
