// Reproducible logo conversion from the approved-design isolated reference.
// No network calls. Usage: node branding/wissenssnack/build_assets.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';
import { chromium } from 'playwright-core';

const root = path.dirname(fileURLToPath(import.meta.url));
const source = path.join(root, 'source', 'logo-master-reference.png');
const C = { black:'#111111', red:'#DD0000', gold:'#FFCE00', white:'#FFFFFF' };
const dir = n => {const p=path.join(root,n);fs.mkdirSync(p,{recursive:true});return p;};
const logo=dir('logo'), profile=dir('profile-pictures'), qa=dir('qa');
const run=(bin,args)=>{const result=spawnSync(bin,args,{maxBuffer:80*1024*1024});if(result.status!==0)throw Error(bin+': '+String(result.stderr));return result.stdout;};
const meta=JSON.parse(run('ffprobe',['-v','error','-select_streams','v:0','-show_entries','stream=width,height','-of','json',source]));
const {width:w,height:h}=meta.streams[0], n=w*h, stride=w+1;
const rgb=run('ffmpeg',['-v','error','-i',source,'-frames:v','1','-f','rawvideo','-pix_fmt','rgb24','-']);
if(rgb.length!==n*3)throw Error('Unexpected raster length');
const gold=new Uint8Array(n), red=new Uint8Array(n), ink=new Uint8Array(n);
for(let i=0;i<n;i++){const r=rgb[3*i],g=rgb[3*i+1],b=rgb[3*i+2];if(r>125&&g>65&&g>r*.42&&b<g*.60)gold[i]=1;else if(r>100&&g<r*.45&&b<r*.5)red[i]=1;ink[i]=gold[i]||red[i]?1:0;}
// Fill the enclosed black interiors, preserving transparency outside the emblem.
const outside=new Uint8Array(n), q=new Int32Array(n);let head=0,tail=0;
function push(i){if(!ink[i]&&!outside[i]){outside[i]=1;q[tail++]=i;}}
for(let x=0;x<w;x++){push(x);push((h-1)*w+x)}for(let y=0;y<h;y++){push(y*w);push(y*w+w-1)}
while(head<tail){const i=q[head++],x=i%w,y=(i/w)|0;if(x)push(i-1);if(x<w-1)push(i+1);if(y)push(i-w);if(y<h-1)push(i+w);}
const silhouette=Uint8Array.from(outside,x=>1-x);
function area(points){let a=0;for(let i=0;i<points.length;i++){const p=points[i],q=points[(i+1)%points.length];a+=p[0]*q[1]-q[0]*p[1]}return a/2}
function distSq(p,a,b){const x=b[0]-a[0],y=b[1]-a[1],u=x*x+y*y;const t=u?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/u)):0;return (p[0]-a[0]-t*x)**2+(p[1]-a[1]-t*y)**2}
function simplify(points,eps=1.15){if(points.length<4)return points;let far=1,fd=0;for(let i=1;i<points.length;i++){const p=points[i],d=(p[0]-points[0][0])**2+(p[1]-points[0][1])**2;if(d>fd){fd=d;far=i}}const line=arr=>{let keep=new Uint8Array(arr.length);keep[0]=keep[arr.length-1]=1;let stack=[[0,arr.length-1]];while(stack.length){let [a,b]=stack.pop(),best=eps*eps,j=-1;for(let k=a+1;k<b;k++){const d=distSq(arr[k],arr[a],arr[b]);if(d>best){j=k;best=d}}if(j>=0){keep[j]=1;stack.push([a,j],[j,b])}}return arr.filter((_,i)=>keep[i]);};return [...line(points.slice(0,far+1)).slice(0,-1),...line([...points.slice(far),points[0]]).slice(0,-1)];}
function trace(mask){const adj=new Map();const add=(a,b)=>{const v=adj.get(a);if(v)v.push(b);else adj.set(a,[b]);};for(let y=0;y<h;y++){for(let x=0;x<w;x++){const i=y*w+x;if(!mask[i])continue;let a=y*stride+x,b=a+1,c=b+stride,d=a+stride;if(!y||!mask[i-w])add(a,b);if(x===w-1||!mask[i+1])add(b,c);if(y===h-1||!mask[i+w])add(c,d);if(!x||!mask[i-1])add(d,a);}}
const direction=(a,b)=>b===a+1?0:b===a+stride?1:b===a-1?2:3;
const pieces=[];while(adj.size){const start=adj.keys().next().value;let current=start,previous=-1,points=[];for(let guard=0;guard<200000;guard++){points.push([current%stride,Math.floor(current/stride)]);const av=adj.get(current);if(!av?.length)break;let k=0;if(av.length>1&&previous>=0){const d=direction(previous,current),pref=[(d+1)%4,d,(d+3)%4,(d+2)%4];k=av.reduce((best,v,i)=>pref.indexOf(direction(current,v))<pref.indexOf(direction(current,av[best]))?i:best,0);}const next=av.splice(k,1)[0];if(!av.length)adj.delete(current);previous=current;current=next;if(current===start)break;}if(current!==start||points.length<4||Math.abs(area(points))<22)continue;const p=simplify(points);if(p.length<3)continue;const mid=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2];const pt=a=>a.map(v=>Number(v.toFixed(1))).join(' ');let d='M '+pt(mid(p[p.length-1],p[0]));for(let i=0;i<p.length;i++)d+=' Q '+pt(p[i])+' '+pt(mid(p[i],p[(i+1)%p.length]));pieces.push(d+' Z');}return pieces.join(' ');}
const P={silhouette:trace(silhouette),gold:trace(gold),red:trace(red)};
if(!P.silhouette||!P.gold||!P.red)throw Error('Vector contour missing');
const paths=(mono=null,back=true)=>`<g fill-rule="evenodd">${back?'<path fill="'+C.black+'" d="'+P.silhouette+'"/>':''}<path fill="${mono||C.gold}" d="${P.gold}"/><path fill="${mono||C.red}" d="${P.red}"/></g>`;
const svg=(body,vw=w,vh=h)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${vw}" height="${vh}" viewBox="0 0 ${vw} ${vh}" role="img" aria-label="Wissenssnack brain-burger logo">${body}</svg>`;
const square=(dark=false,mono=null)=>svg((dark?`<rect width="${w}" height="${h}" fill="${C.black}"/>`:'')+paths(mono,!mono));
const wordmark=(dark=true)=>svg((dark?`<rect width="2400" height="920" fill="${C.black}"/>`:'')+`<g transform="translate(15,-21) scale(.74)">${paths()}</g><text x="900" y="437" fill="${dark?C.gold:C.black}" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="178" letter-spacing="-5">Wissenssnack</text><text x="907" y="535" font-family="Arial, Helvetica, sans-serif" font-weight="500" font-size="55" fill="${dark?C.white:C.black}">Jeden Tag ein Snack fürs Hirn.</text>`,2400,920);
const sources={'logo-transparent.svg':square(false),'logo-dark.svg':square(true),'logo-monochrome-black.svg':square(false,C.black),'logo-monochrome-white.svg':square(false,C.white),'logo-horizontal-dark.svg':wordmark(true),'logo-horizontal-light.svg':wordmark(false)};
for(const [name,data] of Object.entries(sources))fs.writeFileSync(path.join(logo,name),data);
const candidates=[process.env.CHROME_PATH,'C:/Program Files/Google/Chrome/Application/chrome.exe','C:/Program Files (x86)/Google/Chrome/Application/chrome.exe'].filter(Boolean);
const executablePath=candidates.find(v=>fs.existsSync(v));
if(!executablePath)throw Error('Chrome not found');
const browser=await chromium.launch({executablePath,headless:true,args:['--disable-gpu','--no-sandbox']});
try {
const page=await browser.newPage();
async function shot(data,filename,width,height){await page.setViewportSize({width,height});await page.setContent(`<html><body style="margin:0;background:transparent;overflow:hidden"><div style="width:${width}px;height:${height}px;display:flex;align-items:center;justify-content:center">${data.replace(/<svg /,'<svg style="display:block;width:100%;height:100%" ')}</div></body></html>`);await page.screenshot({path:filename,omitBackground:true});}
for(const size of [2048,1024,512,256]){await shot(sources['logo-transparent.svg'],path.join(logo,`logo-transparent-${size}.png`),size,size);await shot(sources['logo-dark.svg'],path.join(logo,`logo-dark-${size}.png`),size,size);}
for(const size of [1080,800,400,128,64,48])await shot(sources['logo-dark.svg'],path.join(profile,`profile-${size}.png`),size,size);
for(const variant of ['black','white'])await shot(sources[`logo-monochrome-${variant}.svg`],path.join(logo,`logo-monochrome-${variant}-1024.png`),1024,1024);
for(const variant of ['dark','light'])await shot(sources[`logo-horizontal-${variant}.svg`],path.join(logo,`logo-horizontal-${variant}.png`),2400,920);
// PDF logo artwork, editable paths retained in the SVG source.
await page.setContent(`<html><head><style>@page{size:100mm 100mm;margin:0}html,body{margin:0;padding:0}svg{width:100mm;height:100mm;display:block}</style></head><body>${sources['logo-dark.svg']}</body></html>`);await page.pdf({path:path.join(logo,'logo-print.pdf'),preferCSSPageSize:true,printBackground:true});
await page.close();
}finally{await browser.close()}
const convert=(input,output,args=[])=>run('ffmpeg',['-v','error','-y','-i',input,...args,output]);
const master=path.join(logo,'logo-dark-2048.png');
convert(master,path.join(logo,'logo-dark-2048.jpg'),['-q:v','2']);
convert(master,path.join(logo,'logo-dark-2048.webp'),['-c:v','libwebp','-lossless','1']);
convert(path.join(logo,'logo-transparent-2048.png'),path.join(logo,'logo-transparent-2048.webp'),['-c:v','libwebp','-lossless','1']);
convert(path.join(profile,'profile-64.png'),path.join(profile,'favicon.ico'),['-pix_fmt','rgba','-c:v','png']);
const count=fs.readdirSync(logo).length+fs.readdirSync(profile).length;
fs.writeFileSync(path.join(qa,'vector-conversion.json'),JSON.stringify({sourceFormat:meta.streams[0],vectorMethod:'RGB threshold; boundary contour reconstruction; simplified quadratic curves; exact brand palette',palette:C,sourcePixels:n,vectorPathChars:{gold:P.gold.length,red:P.red.length,silhouette:P.silhouette.length},generatedFiles:count},null,2));
console.log('Generated',count,'asset files from',w+'x'+h,'reference.');
