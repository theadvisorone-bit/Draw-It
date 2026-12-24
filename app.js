const BUILTIN={
 "DejaVu (Arabic)": "https://cdn.jsdelivr.net/npm/dejavu-fonts-ttf@2.37.3/ttf/DejaVuSans-Bold.ttf",
 "Amiri (Arabic)": "https://cdn.jsdelivr.net/npm/@fontsource/amiri@5/files/amiri-arabic-700-normal.woff",
 "Cairo (Arabic)": "https://cdn.jsdelivr.net/npm/@fontsource/cairo@5/files/cairo-arabic-700-normal.woff",
 "Lateef (Arabic)": "https://cdn.jsdelivr.net/npm/@fontsource/lateef@5/files/lateef-arabic-700-normal.woff",
 "Reem Kufi (Arabic)": "https://cdn.jsdelivr.net/npm/@fontsource/reem-kufi@5/files/reem-kufi-arabic-700-normal.woff",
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
// units are millimetres. Each item is a text line or an imported object; S is the selected one
const base=()=>({type:'text',x:0,y:0,text:'DRAW IT',font:'Poppins',align:'0.5',h:150,sx:1,bold:0,line:.8,space:0,b:false,i:false,u:false,fill:'#ffffff',out:'#000000'});
let paper='l',items=[base()],sel=0,S=items[0];
function load(d){if(d.items){items=d.items.length?d.items:[base()];paper=d.paper||'l'}else{items=[Object.assign(base(),d)];paper=d.paper||'l'}sel=0;S=items[0]}
try{if(localStorage.drawit)load(JSON.parse(localStorage.drawit))}catch(e){}
const fonts={},custom={};let boxes=[],D,view,drag,pan,pinch,zoom=1,panX=0,panY=0,seq=0;const touches=new Map();
const idb=()=>new Promise((ok,no)=>{const r=indexedDB.open('drawit',1);r.onupgradeneeded=()=>r.result.createObjectStore('f');r.onsuccess=()=>ok(r.result.transaction('f','readwrite').objectStore('f'));r.onerror=no});
function option(n){if(![...$('font').options].some(o=>o.value===n))$('font').add(new Option(n,n))}
async function font(n){if(!custom[n]&&!BUILTIN[n])n='Poppins';if(!fonts[n])fonts[n]=opentype.parse(custom[n]||await(await fetch(BUILTIN[n])).arrayBuffer());return fonts[n]}
// Arabic: pick each letter's joined form, then order right to left
const isAr=t=>/[\u0600-\u06ff]/.test(t),FORMS={},LA={'\u0622':0xfef5,'\u0623':0xfef7,'\u0625':0xfef9,'\u0627':0xfefb};
{let p=0xfe80;[1,2,2,2,2,4,2,4,2,4,4,4,4,4,2,2,2,2,4,4,4,4,4,4,4,4,0,0,0,0,0,0,4,4,4,4,4,4,4,2,2,4].forEach((n,i)=>{if(n){FORMS[String.fromCharCode(0x621+i)]=[p,n];p+=n}})}
const mark=c=>/[\u064b-\u065f\u0670]/.test(c);
function shape(t){
  const c=[...t],out=[];
  const near=(i,d)=>{for(i+=d;c[i]&&mark(c[i]);i+=d);return c[i]};
  const joinsNext=x=>x==='\u0640'||(FORMS[x]&&FORMS[x][1]===4),joinsPrev=x=>x==='\u0640'||(FORMS[x]&&FORMS[x][1]>1);
  for(let i=0;i<c.length;i++){const x=c[i],F=FORMS[x];if(!F){out.push(x);continue}
    const prev=F[1]>1&&joinsNext(near(i,-1));
    if(x==='\u0644'&&LA[c[i+1]]){out.push(String.fromCharCode(LA[c[i+1]]+(prev?1:0)));i++;continue}
    const next=F[1]===4&&joinsPrev(near(i,1));
    out.push(String.fromCharCode(F[0]+(prev&&next?3:next?2:prev?1:0)))}
  const flip={'(':')',')':'(','[':']',']':'['};
  const v=out.reverse().map(x=>flip[x]||x).join('');
  // numbers and English words keep left-to-right order
  return v.replace(/[A-Za-z0-9\u0660-\u0669]+(?:[ .,:\/-]+[A-Za-z0-9\u0660-\u0669]+)*/g,m=>[...m].reverse().join(''));
}
const has=(f,c)=>f.charToGlyphIndex(c)>0;
// draws letter by letter, borrowing a spare font for any letter the chosen font lacks
function line(S,f,spare,t,x,y,em,o){
  const ar=isAr(t);
  if(!ar&&[...t].every(c=>has(f,c)))return{w:f.getAdvanceWidth(t,em,o),c:f.getPath(t,x,y,em,o).commands};
  let w=0;const C=[];
  for(const ch of ar?shape(t):t){const F=has(f,ch)?f:spare.find(s=>has(s,ch))||f,g=F.charToGlyph(ch);
    C.push(...g.getPath(x+w,y,em).commands);w+=(g.advanceWidth||0)*em/F.unitsPerEm+(ar?0:S.space*em)}
  return{w,c:C};
}

function layout(S,f,spare){
  const em=1000,cap=(f.tables.os2&&f.tables.os2.sCapHeight||f.unitsPerEm*.7)*em/f.unitsPerEm,k=S.h/cap;
  const lines=S.text.split('\n'),o={kerning:true,letterSpacing:+S.space},wid=lines.map(t=>line(S,f,spare,t,0,0,em,o).w),max=Math.max(...wid);
  const P=[];let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  lines.forEach((t,n)=>{const x=(max-wid[n])*S.align,y=n*em*1.2,C=[...line(S,f,spare,t,x,y,em,o).c];
    if(S.u&&t)C.push({type:'M',x,y:y+90},{type:'L',x:x+wid[n],y:y+90},{type:'L',x:x+wid[n],y:y+160},{type:'L',x,y:y+160},{type:'Z'});
    const add=(a,b)=>{const p=[(a-(S.i?.21*(b-y):0))*k*S.sx,b*k];x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);return p};
    let px=0,py=0;
    for(const c of C){
      if(c.type==='Z'){P.push(['h']);continue}
      if(c.type==='Q')P.push(['c',...add(px+2/3*(c.x1-px),py+2/3*(c.y1-py)),...add(c.x+2/3*(c.x1-c.x),c.y+2/3*(c.y1-c.y)),...add(c.x,c.y)]);
      else if(c.type==='C')P.push(['c',...add(c.x1,c.y1),...add(c.x2,c.y2),...add(c.x,c.y)]);
      else P.push([c.type.toLowerCase(),...add(c.x,c.y)]);
      px=c.x;py=c.y}});
  if(!P.length){x0=y0=0;x1=y1=S.h}
  return{P,x0,y0,w:x1-x0,h:y1-y0};
}
// an item placed on the sheet: its box and its coloured paths
async function build(it,spare){
  const bold=+it.bold+(it.b?it.h*.02:0),pad=bold+ +it.line+1;let parts,w,h;
  const move=(P,fx,fy)=>P.map(c=>c.map((v,j)=>j?(j%2?fx(v):fy(v)):v));
  if(it.type==='obj'){w=it.w;h=it.h;parts=it.parts.map(p=>({P:move(p.P,v=>it.x+pad+v*w,v=>it.y+pad+v*h),fill:p.fill,out:p.out,rule:'evenodd'}))}
  else{const L=layout(it,await font(it.font),spare);w=L.w;h=L.h;parts=[{P:move(L.P,v=>it.x+pad+v-L.x0,v=>it.y+pad+v-L.y0),fill:it.fill,out:it.out}]}
  return{x:it.x,y:it.y,W:w+2*pad,H:h+2*pad,pad,bold,line:+it.line,parts};
}
const passes=(b,p)=>[[b.line?2*(b.bold+b.line):0,p.out],[2*b.bold,p.fill]];
function sheets(){
  const x=Math.min(...boxes.map(b=>b.x)),y=Math.min(...boxes.map(b=>b.y)),W=Math.max(...boxes.map(b=>b.x+b.W))-x,H=Math.max(...boxes.map(b=>b.y+b.H))-y;
  const[pw,ph]=paper==='l'?[297,210]:[210,297],m=8,ov=10,tw=pw-2*m,th=ph-2*m;
  const cols=Math.max(1,Math.ceil((W-ov)/(tw-ov)-1e-6)),rows=Math.max(1,Math.ceil((H-ov)/(th-ov)-1e-6));
  return{x,y,W,H,pw,ph,m,ov,tw,th,cols,rows,GW:cols*(tw-ov)+ov,GH:rows*(th-ov)+ov};
}
const handles=()=>[[0,0],[.5,0],[1,0],[0,.5],[1,.5],[0,1],[.5,1],[1,1]];
async function draw(){
  const n=++seq;let all;
  try{const spare=await Promise.all(['DejaVu (Arabic)','Poppins'].map(font));all=[];for(const it of items)all.push(await build(it,spare))}
  catch(e){$('info').textContent='Font could not load. Try another font.';return}
  if(n!==seq)return;
  // dragging a left or top handle keeps the opposite side still
  if(drag&&drag.h){const b=all[sel],[a,c]=drag.h;
    if(a===0){const x=drag.x0+drag.W-b.W,d=x-S.x;S.x=b.x=x;b.parts.forEach(p=>p.P.forEach(q=>{for(let j=1;j<q.length;j+=2)q[j]+=d}))}
    if(c===0){const y=drag.y0+drag.H-b.H,d=y-S.y;S.y=b.y=y;b.parts.forEach(p=>p.P.forEach(q=>{for(let j=2;j<q.length;j+=2)q[j]+=d}))}}
  boxes=all;D=sheets();
  const vw=cv.clientWidth,vh=cv.clientHeight,q=devicePixelRatio;cv.width=vw*q;cv.height=vh*q;
  if(!drag){const fit=Math.min((vw-40)/D.GW,(vh-40)/D.GH),z=fit*zoom;view={fit,z,x:(vw-D.GW*z)/2+panX-D.x*z,y:(vh-D.GH*z)/2+panY-D.y*z}}
  const z=view.z;g.setTransform(q*z,0,0,q*z,q*view.x,q*view.y);
  g.fillStyle='#fff';g.fillRect(D.x,D.y,D.GW,D.GH);g.lineJoin='round';
  for(const b of boxes)for(const part of b.parts){
    const p=new Path2D();for(const c of part.P){const a=c.slice(1);c[0]==='m'?p.moveTo(...a):c[0]==='l'?p.lineTo(...a):c[0]==='c'?p.bezierCurveTo(...a):p.closePath()}
    for(const[w,col]of passes(b,part))if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke(p)}
    g.fillStyle=part.fill;g.fill(p,part.rule||'nonzero')}
  g.lineWidth=1/z;g.strokeStyle='#1677ff';g.setLineDash([6/z,4/z]);
  for(let y=0;y<D.rows;y++)for(let x=0;x<D.cols;x++)g.strokeRect(D.x+x*(D.tw-D.ov),D.y+y*(D.th-D.ov),D.tw,D.th);
  g.setLineDash([]);const b=boxes[sel];g.strokeStyle='#000';g.strokeRect(b.x,b.y,b.W,b.H);g.fillStyle='#000';
  for(const[a,c]of handles())g.fillRect(b.x+a*b.W-5/z,b.y+c*b.H-5/z,10/z,10/z);
  $('info').textContent=`${D.cols*D.rows} page(s): ${D.cols} across, ${D.rows} down`;
  if(document.activeElement!==$('height'))$('height').value=(S.h/10).toFixed(1);
  if(document.activeElement!==$('width'))$('width').value=((S.type==='obj'?S.w:b.W)/10).toFixed(1);
  for(const k of'biu')$(k).className=S[k]?'on':'';
  try{localStorage.drawit=JSON.stringify({paper,items})}catch(e){}
}
function sync(){for(const k of['text','font','align','bold','line','space'])if(S[k]!==undefined)$(k).value=S[k];$('paper').value=paper;$('text').disabled=S.type==='obj'}
function pick(i){sel=i;S=items[i];sync();draw()}
const bottom=()=>Math.max(...boxes.map(b=>b.y+b.H));
function addItem(it){items.push(it);zoom=1;panX=panY=0;pick(items.length-1)}
$('new').onclick=()=>addItem({...(S.type==='obj'?base():structuredClone(S)),text:'New text',h:S.type==='obj'?80:S.h*.6,x:S.x,y:bottom()+5});
$('copy').onclick=()=>addItem({...structuredClone(S),y:bottom()+5});
$('del').onclick=()=>{if(items.length>1){items.splice(sel,1);boxes.splice(sel,1);pick(0)}};
$('centre').onclick=()=>{const others=boxes.filter((_,i)=>i!==sel);if(!others.length)return;const a=Math.min(...others.map(b=>b.x)),z=Math.max(...others.map(b=>b.x+b.W));S.x=(a+z-boxes[sel].W)/2;draw()};
$('ungroup').onclick=()=>{if(S.type!=='obj'||S.parts.length<2)return;
  const o=S,split=o.parts.map(p=>{let a=1,b=1,c=0,d=0;for(const q of p.P)for(let j=1;j<q.length;j+=2){a=Math.min(a,q[j]);c=Math.max(c,q[j]);b=Math.min(b,q[j+1]);d=Math.max(d,q[j+1])}
    const w=Math.max(c-a,.001),h=Math.max(d-b,.001);
    return{...o,x:o.x+a*o.w,y:o.y+b*o.h,w:w*o.w,h:h*o.h,parts:[{...p,P:p.P.map(q=>q.map((v,j)=>j?(j%2?(v-a)/w:(v-b)/h):v))}]}});
  items.splice(sel,1,...split);pick(sel)};
$('one').onclick=async()=>{for(let n=0;n<3;n++){const fx=(D.tw-2)/D.W,fy=(D.th-2)/D.H,x=D.x,y=D.y;
  for(const it of items){it.x=(it.x-x)*fx;it.y=(it.y-y)*fy;it.h*=fy;if(it.type==='obj')it.w*=fx;else it.sx*=fx/fy}
  zoom=1;panX=panY=0;await draw()}};
const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
function zoomAt(f,x,y){const z=Math.min(20,Math.max(.5,zoom*f));f=z/zoom;panX=(x-cv.clientWidth/2)*(1-f)+panX*f;panY=(y-cv.clientHeight/2)*(1-f)+panY*f;zoom=z;draw()}
const two=()=>{const[a,b]=[...touches.values()];return{d:Math.hypot(a[0]-b[0],a[1]-b[1])||1,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2}};
cv.onpointerdown=e=>{if(!D)return;const[x,y]=pos(e);touches.set(e.pointerId,[x,y]);cv.setPointerCapture(e.pointerId);
  if(touches.size===2){drag=pan=null;pinch=two();return}
  const wx=(x-view.x)/view.z,wy=(y-view.y)/view.z,b=boxes[sel];
  const h=handles().find(([a,c])=>Math.hypot(b.x+a*b.W-wx,b.y+c*b.H-wy)*view.z<22);
  const start=b=>({x,y,x0:b.x,y0:b.y,W:b.W,H:b.H,sx:S.sx,sh:S.h,sw:S.w});
  if(h){drag={...start(b),h};return}
  for(let i=boxes.length-1;i>=0;i--){const c=boxes[i];if(wx>=c.x&&wx<=c.x+c.W&&wy>=c.y&&wy<=c.y+c.H){sel=i;S=items[i];sync();drag=start(c);draw();return}}
  pan={x,y}};
cv.onpointermove=e=>{if(!touches.has(e.pointerId))return;const[x,y]=pos(e);touches.set(e.pointerId,[x,y]);
  if(touches.size===2&&pinch){const n=two();panX+=n.x-pinch.x;panY+=n.y-pinch.y;const f=n.d/pinch.d;pinch=n;zoomAt(f,n.x,n.y)}
  else if(drag){const dx=(x-drag.x)/view.z,dy=(y-drag.y)/view.z;
    if(!drag.h){S.x=drag.x0+dx;S.y=drag.y0+dy}
    else{const[a,b]=drag.h,fx=Math.max(.1,1+dx*(a?1:-1)/drag.W),fy=Math.max(.1,1+dy*(b?1:-1)/drag.H),obj=S.type==='obj';
      if(a===.5){S.h=drag.sh*fy;if(!obj)S.sx=drag.sx/fy}
      else if(b===.5){if(obj)S.w=drag.sw*fx;else S.sx=drag.sx*fx}
      else{S.h=drag.sh*fx;if(obj)S.w=drag.sw*fx}}
    draw()}
  else if(pan){panX+=x-pan.x;panY+=y-pan.y;pan={x,y};draw()}};
cv.onpointerup=cv.onpointercancel=e=>{touches.delete(e.pointerId);pinch=pan=null;
  if(drag){drag=null;D=sheets();const z=view.z;zoom=z/Math.min((cv.clientWidth-40)/D.GW,(cv.clientHeight-40)/D.GH);
    panX=view.x+D.x*z-(cv.clientWidth-D.GW*z)/2;panY=view.y+D.y*z-(cv.clientHeight-D.GH*z)/2;draw()}};
cv.onwheel=e=>{e.preventDefault();zoomAt(e.deltaY<0?1.15:.87,...pos(e))};
$('zin').onclick=()=>zoomAt(1.4,cv.clientWidth/2,cv.clientHeight/2);$('zout').onclick=()=>zoomAt(1/1.4,cv.clientWidth/2,cv.clientHeight/2);
$('fit').onclick=()=>{zoom=1;panX=panY=0;draw()};
function makePDF(){
  const K=72/25.4,n=v=>+v.toFixed(3),rgb=c=>[1,3,5].map(i=>n(parseInt(c.substr(i,2),16)/255)).join(' '),pages=[];
  let art='';for(const b of boxes)for(const p of b.parts){const path=p.P.map(c=>c.slice(1).map(n).join(' ')+' '+c[0]).join('\n');
    for(const[w,col]of passes(b,p))if(w)art+=`${n(w)} w ${rgb(col)} RG\n${path}\nS\n`;
    art+=`${rgb(p.fill)} rg\n${path}\n${p.rule?'f*':'f'}\n`}
  for(let y=0;y<D.rows;y++)for(let x=0;x<D.cols;x++){
    let s=`q ${K} 0 0 ${-K} 0 ${n(D.ph*K)} cm 1 j 1 J\nq ${D.m} ${D.m} ${D.tw} ${D.th} re W n 1 0 0 1 ${n(D.m-D.x-x*(D.tw-D.ov))} ${n(D.m-D.y-y*(D.th-D.ov))} cm\n${art}Q\n0.2 w 0.5 0.5 0.5 RG [3 3] 0 d\n`;
    if(x)s+=`${D.m+D.ov} 0 m ${D.m+D.ov} ${D.m} l S\n`;
    if(y)s+=`0 ${D.m+D.ov} m ${D.m} ${D.m+D.ov} l S\n`;
    pages.push(s+`Q\nBT /F1 8 Tf 24 8 Td (Row ${y+1}, column ${x+1}  -  print at 100% / Actual size) Tj ET`)}
  const o=['<</Type/Catalog/Pages 2 0 R>>',`<</Type/Pages/Count ${pages.length}/Kids[${pages.map((_,i)=>4+2*i+' 0 R').join(' ')}]>>`,'<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>'];
  pages.forEach((s,i)=>o.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${n(D.pw*K)} ${n(D.ph*K)}]/Resources<</Font<</F1 3 0 R>>>>/Contents ${5+2*i} 0 R>>`,`<</Length ${s.length}>>\nstream\n${s}\nendstream`));
  let out='%PDF-1.4\n';const at=o.map((b,i)=>{const p=out.length;out+=`${i+1} 0 obj\n${b}\nendobj\n`;return p});
  const x=out.length;return out+`xref\n0 ${o.length+1}\n0000000000 65535 f \n`+at.map(p=>String(p).padStart(10,'0')+' 00000 n \n').join('')+`trailer\n<</Size ${o.length+1}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`;
}
function download(name,data,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type}));a.download=name;a.click()}
$('pdf').onclick=()=>D&&download('draw-it.pdf',makePDF(),'application/pdf');
$('save').onclick=()=>download('draw-it-project.json',JSON.stringify({paper,items}),'application/json');
$('open').onchange=async e=>{try{load(JSON.parse(await e.target.files[0].text()));zoom=1;panX=panY=0;sync();await draw()}catch(x){alert('That is not a Draw It project file.')}e.target.value=''};
// fonts, also from inside a zip
async function unzip(buf){const v=new DataView(buf),out=[];let e=buf.byteLength-22;while(e>0&&v.getUint32(e,true)!==0x06054b50)e--;
  let p=v.getUint32(e+16,true);for(let i=v.getUint16(e+10,true);i>0;i--){
    const how=v.getUint16(p+10,true),size=v.getUint32(p+20,true),nl=v.getUint16(p+28,true),at=v.getUint32(p+42,true);
    const name=new TextDecoder().decode(new Uint8Array(buf,p+46,nl));p+=46+nl+v.getUint16(p+30,true)+v.getUint16(p+32,true);
    if(!/\.(ttf|otf|woff)$/i.test(name)||name.startsWith('__MACOSX'))continue;
    let data=buf.slice(at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true)).slice(0,size);
    if(how===8)data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer();
    out.push({name:name.split('/').pop(),data})}
  return out}
$('addfont').onchange=async e=>{const file=e.target.files[0];if(!file)return;let added;
  try{const list=/\.zip$/i.test(file.name)?await unzip(await file.arrayBuffer()):[{name:file.name,data:await file.arrayBuffer()}];
    for(const f of list){const n=f.name.replace(/\.\w+$/,'');try{fonts[n]=opentype.parse(f.data)}catch(x){continue}
      custom[n]=f.data;(await idb()).put(f.data,n);option(n);added=n}}catch(x){}
  e.target.value='';if(!added)return alert('No readable .ttf or .otf font was found.');
  if(S.type==='text')S.font=added;sync();draw()};
// SVG import: shapes become objects, SVG text becomes editable text
$('svg').onchange=async e=>{const file=e.target.files[0];if(!file)return;
  const doc=new DOMParser().parseFromString(await file.text(),'image/svg+xml'),root=doc.documentElement;e.target.value='';
  if(root.nodeName!=='svg')return alert('Please choose an SVG file.');
  root.querySelectorAll('script,foreignObject,image,use,animate,set').forEach(x=>x.remove());
  for(const el of[root,...root.querySelectorAll('*')])for(const a of[...el.attributes])if(/^on|href/i.test(a.name))el.removeAttribute(a.name);
  const host=document.createElement('div');host.style.cssText='position:fixed;left:-9999px;width:1000px';document.body.append(host);
  const svg=host.attachShadow({mode:'open'}).appendChild(document.importNode(root,true));
  const hex=(c,d)=>{const m=c.match(/\d+/g);return c.startsWith('rgb')&&m?'#'+m.slice(0,3).map(v=>(+v).toString(16).padStart(2,'0')).join(''):d};
  const raw=[],texts=[];
  for(const el of svg.querySelectorAll('path,rect,circle,ellipse,line,polyline,polygon,text')){
    if(el.closest('defs,clipPath,mask,pattern,symbol'))continue;const st=getComputedStyle(el);
    if(el.tagName==='text'){texts.push({t:el.textContent.trim(),fill:hex(st.fill,'#ffffff')});continue}
    const len=el.getTotalLength(),m=el.getCTM();if(!len||!m)continue;
    const n=Math.min(1500,Math.max(40,Math.ceil(len))),step=len/n,P=[];let last;
    for(let i=0;i<=n;i++){const p=el.getPointAtLength(i*step),jump=!last||Math.hypot(p.x-last.x,p.y-last.y)>step*1.5;
      P.push([jump?'m':'l',m.a*p.x+m.c*p.y+m.e,m.b*p.x+m.d*p.y+m.f]);last=p}
    raw.push({P,fill:hex(st.fill,'#ffffff'),out:hex(st.stroke,'#000000')})}
  host.remove();
  let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const p of raw)for(const q of p.P){a=Math.min(a,q[1]);c=Math.max(c,q[1]);b=Math.min(b,q[2]);d=Math.max(d,q[2])}
  let y=bottom()+5;
  if(raw.length){const w=c-a||1,h=d-b||1,k=150/Math.max(w,h);
    addItem({...base(),type:'obj',x:S.x,y,w:w*k,h:h*k,parts:raw.map(p=>({...p,P:p.P.map(q=>[q[0],(q[1]-a)/w,(q[2]-b)/h])}))});y+=h*k+10}
  for(const t of texts)if(t.t){addItem({...base(),text:t.t,h:40,fill:t.fill,x:items[0].x,y});y+=60}
  if(!raw.length&&!texts.length)alert('Nothing editable was found in that SVG.')};
for(const k of['text','font','align','bold','line','space'])$(k).oninput=e=>{S[k]=e.target.value;draw()};
$('paper').oninput=e=>{paper=e.target.value;draw()};
$('height').onchange=e=>{if(e.target.value>0){S.h=e.target.value*10;e.target.blur();draw()}};
$('width').onchange=e=>{const v=e.target.value*10;if(v>0){if(S.type==='obj')S.w=v;else S.sx*=v/boxes[sel].W;e.target.blur();draw()}};
for(const k of'biu')$(k).onclick=()=>{S[k]=!S[k];draw()};
const colour=(k,c)=>{S[k]=c;if(S.type==='obj')S.parts.forEach(p=>p[k]=c);if(k==='out'&&!+S.line)S.line=$('line').value=.8;draw()};
for(const c of['#ffffff','#000000','#808080','#c0c0c0','#e00000','#ff7a00','#ffe000','#009a3a','#00b7eb','#0040c0','#7030a0','#ff4fa0','#6b3f1d']){
  const b=document.createElement('button');b.style.background=c;let t,long;
  b.onpointerdown=()=>{long=false;t=setTimeout(()=>{long=true;colour('out',c)},500)};
  b.onpointerup=()=>{clearTimeout(t);if(!long)colour('fill',c)};b.onpointerleave=b.onpointercancel=()=>clearTimeout(t);
  b.oncontextmenu=e=>e.preventDefault();$('pal').insertBefore(b,$('info'));
}
(async()=>{Object.keys(BUILTIN).forEach(option);
  try{const s=await idb();s.getAllKeys().onsuccess=e=>{Promise.all(e.target.result.map(n=>new Promise(ok=>{s.get(n).onsuccess=ev=>{custom[n]=ev.target.result;option(n);ok()}}))).then(()=>{sync();draw()})}}catch(e){}
  sync();draw();setTimeout(()=>$('splash').remove(),2000)})();
onresize=draw;
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js');
