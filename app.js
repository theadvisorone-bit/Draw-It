const BUILTIN={
 "Anton": "https://cdn.jsdelivr.net/npm/@fontsource/anton@5/files/anton-latin-400-normal.woff",
 "Archivo Black": "https://cdn.jsdelivr.net/npm/@fontsource/archivo-black@5/files/archivo-black-latin-400-normal.woff",
 "Stardos Stencil": "https://cdn.jsdelivr.net/npm/@fontsource/stardos-stencil@5/files/stardos-stencil-latin-700-normal.woff",
 "Allerta Stencil": "https://cdn.jsdelivr.net/npm/@fontsource/allerta-stencil@5/files/allerta-stencil-latin-400-normal.woff",
 "Black Ops One": "https://cdn.jsdelivr.net/npm/@fontsource/black-ops-one@5/files/black-ops-one-latin-400-normal.woff",
 "Bebas Neue": "https://cdn.jsdelivr.net/npm/@fontsource/bebas-neue@5/files/bebas-neue-latin-400-normal.woff",
 "Oswald": "https://cdn.jsdelivr.net/npm/@fontsource/oswald@5/files/oswald-latin-700-normal.woff",
 "Poppins": "https://cdn.jsdelivr.net/npm/@fontsource/poppins@5/files/poppins-latin-700-normal.woff",
 "Roboto Black": "https://cdn.jsdelivr.net/npm/@fontsource/roboto@5/files/roboto-latin-900-normal.woff",
 "Montserrat": "https://cdn.jsdelivr.net/npm/@fontsource/montserrat@5/files/montserrat-latin-800-normal.woff",
 "Playfair": "https://cdn.jsdelivr.net/npm/@fontsource/playfair-display@5/files/playfair-display-latin-700-normal.woff",
 "Merriweather": "https://cdn.jsdelivr.net/npm/@fontsource/merriweather@5/files/merriweather-latin-700-normal.woff",
 "Lobster": "https://cdn.jsdelivr.net/npm/@fontsource/lobster@5/files/lobster-latin-400-normal.woff",
 "Pacifico": "https://cdn.jsdelivr.net/npm/@fontsource/pacifico@5/files/pacifico-latin-400-normal.woff",
 "Dancing Script": "https://cdn.jsdelivr.net/npm/@fontsource/dancing-script@5/files/dancing-script-latin-700-normal.woff"
};
const $=id=>document.getElementById(id),cv=$('cv'),g=cv.getContext('2d');
// all design units are millimetres
let S={text:'DRAW IT',font:Object.keys(BUILTIN)[0],paper:'l',align:.5,h:150,sx:1,bold:0,line:.8,space:0,b:false,i:false,u:false,fill:'#ffffff',out:'#000000'};
try{Object.assign(S,JSON.parse(localStorage.drawit))}catch(e){}
const fonts={},custom={};let D,view,drag,zoom=1,panX=0,panY=0,pan,pinch;const touches=new Map();
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('drawit',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result.transaction('f','readwrite').objectStore('f'));r.onerror=no});
function option(n){if(![...$('font').options].some(o=>o.value===n))$('font').add(new Option(n,n))}
async function font(n){if(!fonts[n])fonts[n]=opentype.parse(custom[n]||await(await fetch(BUILTIN[n])).arrayBuffer());return fonts[n]}

function layout(f){
  const em=1000,cap=(f.tables.os2&&f.tables.os2.sCapHeight||f.unitsPerEm*.7)*em/f.unitsPerEm,k=S.h/cap;
  const lines=S.text.split('\n'),o={kerning:true,letterSpacing:S.space},wid=lines.map(t=>f.getAdvanceWidth(t,em,o)),max=Math.max(...wid);
  let C=[];
  lines.forEach((t,n)=>{const x=(max-wid[n])*S.align,y=n*em*1.2;
    C.push(...f.getPath(t,x,y,em,o).commands);
    if(S.u&&t)C.push({type:'M',x,y:y+90},{type:'L',x:x+wid[n],y:y+90},{type:'L',x:x+wid[n],y:y+160},{type:'L',x,y:y+160},{type:'Z'});});
  // italic shear, then scale to mm
  const T=(x,y,row)=>[(x-(S.i?.21*(y-row):0))*k*S.sx,y*k];
  let px=0,py=0,x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;const P=[];
  const add=(x,y)=>{const p=T(x,y,Math.max(0,Math.round((y+300)/1200))*1200);x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);return p};
  for(const c of C){
    if(c.type==='Z')P.push(['h']);
    else if(c.type==='Q'){P.push(['c',...add(px+2/3*(c.x1-px),py+2/3*(c.y1-py)),...add(c.x+2/3*(c.x1-c.x),c.y+2/3*(c.y1-c.y)),...add(c.x,c.y)])}
    else if(c.type==='C')P.push(['c',...add(c.x1,c.y1),...add(c.x2,c.y2),...add(c.x,c.y)]);
    else P.push([c.type.toLowerCase(),...add(c.x,c.y)]);
    if(c.x!==undefined){px=c.x;py=c.y}
  }
  if(!P.length)x0=y0=x1=y1=0;
  const bold=+S.bold+(S.b?S.h*.02:0),pad=bold+ +S.line+1;
  for(const c of P)for(let j=1;j<c.length;j+=2){c[j]+=pad-x0;c[j+1]+=pad-y0}
  const W=x1-x0+2*pad,H=y1-y0+2*pad;
  // A4 pages: 8 mm printer margin, 10 mm glue overlap
  const [pw,ph]=S.paper==='l'?[297,210]:[210,297],m=8,ov=10,tw=pw-2*m,th=ph-2*m;
  const cols=Math.max(1,Math.ceil((W-ov)/(tw-ov))),rows=Math.max(1,Math.ceil((H-ov)/(th-ov)));
  return{P,W,H,bold,pw,ph,m,ov,tw,th,cols,rows,GW:cols*(tw-ov)+ov,GH:rows*(th-ov)+ov};
}
// three passes: outline edge, fill-coloured thickening, fill
const passes=()=>[[+S.line?2*(D.bold+ +S.line):0,S.out],[2*D.bold,S.fill]];

async function draw(){
  let f;try{f=await font(S.font)}catch(e){$('info').textContent='Font could not load. Try another font.';return}
  D=layout(f);
  const r=cv.getBoundingClientRect(),q=devicePixelRatio;cv.width=r.width*q;cv.height=r.height*q;
  const fit=drag?view.fit:Math.min((r.width-40)/D.GW,(r.height-40)/D.GH),z=fit*zoom;
  view=drag?view:{fit,z,x:(r.width-D.GW*z)/2+panX,y:(r.height-D.GH*z)/2+panY};
  g.setTransform(q*z,0,0,q*z,q*view.x,q*view.y);
  g.fillStyle='#fff';g.fillRect(0,0,D.GW,D.GH);
  const p=new Path2D();for(const c of D.P){const a=c.slice(1);c[0]==='m'?p.moveTo(...a):c[0]==='l'?p.lineTo(...a):c[0]==='c'?p.bezierCurveTo(...a):p.closePath()}
  g.lineJoin='round';
  for(const[w,col]of passes())if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke(p)}
  g.fillStyle=S.fill;g.fill(p);
  g.lineWidth=1/z;g.strokeStyle='#1677ff';g.setLineDash([6/z,4/z]);
  for(let y=0;y<D.rows;y++)for(let x=0;x<D.cols;x++)g.strokeRect(x*(D.tw-D.ov),y*(D.th-D.ov),D.tw,D.th);
  g.setLineDash([]);g.strokeStyle='#000';g.strokeRect(0,0,D.W,D.H);g.fillStyle='#000';
  for(const[hx,hy]of handles())g.fillRect(hx*D.W-5/z,hy*D.H-5/z,10/z,10/z);
  $('info').textContent=`${D.cols*D.rows} page(s): ${D.cols} across, ${D.rows} down`;
  if(document.activeElement!==$('height'))$('height').value=(S.h/10).toFixed(1);
  if(document.activeElement!==$('width'))$('width').value=(D.W/10).toFixed(1);
  for(const k of'biu')$(k).className=S[k]?'on':'';
  localStorage.drawit=JSON.stringify(S);
}
const handles=()=>[[0,0],[.5,0],[1,0],[0,.5],[1,.5],[0,1],[.5,1],[1,1]];

const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
// zoom around a screen point, keeping that point still
function zoomAt(f,x,y){const z=Math.min(20,Math.max(.5,zoom*f));f=z/zoom;const r=cv.getBoundingClientRect();
  panX=(x-r.width/2)*(1-f)+panX*f;panY=(y-r.height/2)*(1-f)+panY*f;zoom=z;draw()}
const two=()=>{const[a,b]=[...touches.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
cv.onpointerdown=e=>{if(!D)return;const[x,y]=pos(e);touches.set(e.pointerId,[x,y]);cv.setPointerCapture(e.pointerId);
  if(touches.size===2){drag=pan=null;pinch=two();return}
  const h=handles().find(([a,b])=>Math.hypot(view.x+a*D.W*view.z-x,view.y+b*D.H*view.z-y)<22);
  if(h)drag={h,x,y,W:D.W,H:D.H,sx:S.sx,sh:S.h};else pan={x,y}};
cv.onpointermove=e=>{if(!touches.has(e.pointerId))return;const[x,y]=pos(e);touches.set(e.pointerId,[x,y]);
  if(touches.size===2&&pinch){const n=two();panX+=n.x-pinch.x;panY+=n.y-pinch.y;const f=n.d/pinch.d;pinch=n;zoomAt(f,n.x,n.y)}
  else if(drag){const[a,b]=drag.h,fx=Math.max(.1,1+(x-drag.x)/view.z*(a?1:-1)/drag.W),fy=Math.max(.1,1+(y-drag.y)/view.z*(b?1:-1)/drag.H);
    if(a===.5){S.h=drag.sh*fy;S.sx=drag.sx/fy}else if(b===.5)S.sx=drag.sx*fx;else S.h=drag.sh*fx;draw()}
  else if(pan){panX+=x-pan.x;panY+=y-pan.y;pan={x,y};draw()}};
cv.onpointerup=cv.onpointercancel=e=>{touches.delete(e.pointerId);pinch=pan=null;if(drag){drag=null;draw()}};
cv.onwheel=e=>{e.preventDefault();zoomAt(e.deltaY<0?1.15:.87,...pos(e))};
const middle=()=>[cv.clientWidth/2,cv.clientHeight/2];
$('zin').onclick=()=>zoomAt(1.4,...middle());
$('zout').onclick=()=>zoomAt(1/1.4,...middle());
$('fit').onclick=()=>{zoom=1;panX=panY=0;draw()};
function makePDF(){
  const K=72/25.4,n=v=>+v.toFixed(3),rgb=c=>[1,3,5].map(i=>n(parseInt(c.substr(i,2),16)/255)).join(' ');
  const path=D.P.map(c=>c.slice(1).map(n).join(' ')+' '+c[0]).join('\n'),pages=[];
  for(let y=0;y<D.rows;y++)for(let x=0;x<D.cols;x++){
    let s=`q ${K} 0 0 ${-K} 0 ${n(D.ph*K)} cm 1 j 1 J\nq ${D.m} ${D.m} ${D.tw} ${D.th} re W n 1 0 0 1 ${n(D.m-x*(D.tw-D.ov))} ${n(D.m-y*(D.th-D.ov))} cm\n`;
    for(const[w,col]of passes())if(w)s+=`${n(w)} w ${rgb(col)} RG\n${path}\nS\n`;
    s+=`${rgb(S.fill)} rg\n${path}\nf\nQ\n0.2 w 0.5 0.5 0.5 RG [3 3] 0 d\n`;
    if(x)s+=`${D.m+D.ov} 0 m ${D.m+D.ov} ${D.m} l S\n`;
    if(y)s+=`0 ${D.m+D.ov} m ${D.m} ${D.m+D.ov} l S\n`;
    s+=`Q\nBT /F1 8 Tf 24 8 Td (Row ${y+1}, column ${x+1}  -  print at 100% / Actual size) Tj ET`;
    pages.push(s);
  }
  const o=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>4+2*i+' 0 R').join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  pages.forEach((s,i)=>o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(D.pw*K)} ${n(D.ph*K)}]/Resources<</Font<</F1 3 0 R>>>>/Contents ${5+2*i} 0 R>>`,`<</Length ${s.length}>>\nstream\n${s}\nendstream`));
  let out='%PDF-1.4\n';const at=o.map((b,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${b}\nendobj\n`;return p});
  const x=out.length;out+=`xref\n0 ${o.length+1}\n0000000000 65535 f \n`+at.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
  return out;
}
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click()}
$('pdf').onclick=()=>D&&download('draw-it.pdf',makePDF(),'application/pdf');
$('save').onclick=()=>download('draw-it-project.json',JSON.stringify(S),'application/json');
const sync=()=>{for(const k of['text','font','paper','align','bold','line','space'])$(k).value=S[k]};
$('open').onchange=async e=>{try{Object.assign(S,JSON.parse(await e.target.files[0].text()));if(!BUILTIN[S.font]&&!custom[S.font]){alert('Add the font "'+S.font+'" again.');S.font=Object.keys(BUILTIN)[0]}sync();draw()}catch(x){alert('That is not a Draw It project file.')}};
$('addfont').onchange=async e=>{const file=e.target.files[0];if(!file)return;const n=file.name.replace(/\.\w+$/,''),data=await file.arrayBuffer();
  try{fonts[n]=opentype.parse(data)}catch(x){return alert('This font file cannot be read. Try a .ttf or .otf file.')}
  custom[n]=data;(await idb()).put(data,n);option(n);S.font=n;sync();draw()};
for(const k of['text','font','paper','align','bold','line','space'])$(k).oninput=e=>{S[k]=e.target.value;draw()};
$('height').onchange=e=>{if(e.target.value>0){S.h=e.target.value*10;e.target.blur();draw()}};
$('width').onchange=e=>{if(e.target.value>0){S.sx*=e.target.value*10/D.W;e.target.blur();draw()}};
for(const k of'biu')$(k).onclick=()=>{S[k]=!S[k];draw()};
// palette: tap = fill, long press = outline
for(const c of['#ffffff','#000000','#808080','#c0c0c0','#e00000','#ff7a00','#ffe000','#009a3a','#00b7eb','#0040c0','#7030a0','#ff4fa0','#6b3f1d']){
  const b=document.createElement('button');b.style.background=c;let t,long;
  b.onpointerdown=()=>{long=false;t=setTimeout(()=>{long=true;S.out=c;if(!+S.line)S.line=$('line').value=.8;draw()},500)};
  b.onpointerup=()=>{clearTimeout(t);if(!long){S.fill=c;draw()}};b.onpointerleave=b.onpointercancel=()=>clearTimeout(t);
  b.oncontextmenu=e=>e.preventDefault();$('pal').insertBefore(b,$('info'));
}
(async()=>{Object.keys(BUILTIN).forEach(option);
  try{const s=await idb();s.getAllKeys().onsuccess=e=>{const keys=e.target.result;Promise.all(keys.map(n=>new Promise(ok=>{s.get(n).onsuccess=ev=>{custom[n]=ev.target.result;option(n);ok()}}))).then(()=>{sync();draw()})}}catch(e){}
  if(!BUILTIN[S.font])S.font=Object.keys(BUILTIN)[0];
  sync();draw();setTimeout(()=>$('splash').remove(),2000)})();
onresize=draw;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
