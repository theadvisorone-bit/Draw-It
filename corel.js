// Draw It: Corel-style layout, W/H boxes and measurement rectangle (part 1)
{
const css=document.createElement('style');css.textContent=`
html,body{background:#f0f0f0;color:#111}
body,body{grid-template:auto auto 1fr 30% auto/42px 1fr}
header{grid-area:1/1/2/3;background:#f0f0f0}
#prop{grid-area:2/1/3/3;display:flex;gap:6px;padding:4px;overflow-x:auto;align-items:center;border-bottom:1px solid #999;white-space:nowrap}
#tools{grid-area:3/1/4/2;display:flex;flex-direction:column;gap:4px;padding:3px;border-right:1px solid #999;overflow-y:auto}
#tools button{min-height:36px;font-size:17px;flex:none}
main{grid-area:3/2/4/3}
aside{grid-area:4/1/5/3;border:0;border-top:1px solid #999}
footer{grid-area:5/1/6/3}
#zoom{display:none}
button,select,input,textarea,.file{background:#fff;color:#111;border-color:#999}
button.on{background:#9cc7ff}
#prop input{width:66px}`;
document.head.append(css);
const el=(tag,id,html)=>{const e=document.createElement(tag);e.id=id;e.innerHTML=html;document.body.insertBefore(e,document.querySelector('main'));return e};
const prop=el('div','prop',['X','Y','W','H'].map(k=>`<label>${k} <input id="p${k}" type="number" step="0.1"></label>`).join('')+'<span>cm</span>');
prop.prepend($('paper'));
const tools=el('div','tools','');
const tool=(icon,title,fn)=>{const b=document.createElement('button');b.textContent=icon;b.title=title;b.onclick=fn;tools.append(b)};
const frame=()=>items.findIndex(i=>i.frame);

tool('▭','Measurement rectangle',()=>{
  let i=frame();
  if(i>=0)return pick(i);
  const w=parseFloat(prompt('Width in cm','60')),h=w>0&&parseFloat(prompt('Height in cm','30'));
  if(!(h>0))return;
  // an empty object: it has a size and handles, but nothing to print
  items.unshift({...base(),type:'obj',frame:true,line:-1,parts:[],x:D.x,y:D.y,w:w*10,h:h*10});
  zoom=1;panX=panY=0;pick(0);
});
tool('A','Text',()=>$('new').click());
tool('⇪','Import SVG',()=>$('svg').click());
tool('＋','Zoom in',()=>$('zin').click());
tool('－','Zoom out',()=>$('zout').click());
tool('⛶','Fit',()=>$('fit').click());

// new text starts inside the rectangle
const oldNew=$('new').onclick;
$('new').onclick=()=>{oldNew();const i=frame();if(i>=0){S.x=items[i].x+10;S.y=items[i].y+10;draw()}};

// A4 pages cover the rectangle exactly, with overlap
const oldSheets=sheets;
sheets=()=>{const i=frame(),all=boxes;if(i<0||!all[i])return oldSheets();boxes=[all[i]];const r=oldSheets();boxes=all;return r};

const oldDraw=draw;
draw=async()=>{
  await oldDraw();
  if(!D)return;
  const z=view.z,q=devicePixelRatio,b=boxes[sel],i=frame();
  g.setTransform(q*z,0,0,q*z,q*view.x,q*view.y);
  g.strokeStyle='#000';g.lineWidth=1.5/z;
  if(i>=0){const f=boxes[i];g.strokeRect(f.x,f.y,f.W,f.H)}
  const cx=b.x+b.W/2,cy=b.y+b.H/2,r=6/z;
  g.beginPath();g.moveTo(cx-r,cy-r);g.lineTo(cx+r,cy+r);g.moveTo(cx+r,cy-r);g.lineTo(cx-r,cy+r);g.stroke();
  const val={X:b.x-D.x,Y:b.y-D.y,W:b.W,H:b.H};
  for(const k in val)if(document.activeElement!==$('p'+k))$('p'+k).value=(val[k]/10).toFixed(1);
};
onresize=draw;

for(const k of['X','Y','W','H'])$('p'+k).onchange=e=>{
  const v=e.target.value*10,b=boxes[sel];e.target.blur();
  if(k==='X')S.x=D.x+v;
  else if(k==='Y')S.y=D.y+v;
  else if(v>2*b.pad){
    if(S.type==='obj'){if(k==='W')S.w=v-2*b.pad;else S.h=v-2*b.pad}
    else{const f=(v-2*b.pad)/((k==='W'?b.W:b.H)-2*b.pad);if(k==='W')S.sx*=f;else{S.h*=f;S.sx/=f}}
  }
  draw();
};
draw();
}
