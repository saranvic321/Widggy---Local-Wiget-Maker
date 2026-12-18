/* ---------- component registry ---------- */
const tg=ctx=>ctx.live?'button':'div';
const A=(ctx,a,x='')=>ctx.live?`data-a="${a}" ${x}`:'';
const COMP={
 text:{name:'Text',icon:'type',cat:'Basic',d:[150,24],fs:14,p:{text:'Write something'},props:[['text','Text','textarea']],tx:1,
  r:(w,el)=>`<div class="tx" data-dx="${el.id}">${esc(interp(w,el.p.text))}</div>`},
 heading:{name:'Heading',icon:'heading',cat:'Basic',d:[200,32],fs:22,p:{text:'Heading'},props:[['text','Text','text']],tx:1,
  r:(w,el)=>`<div class="tx" data-dx="${el.id}">${esc(interp(w,el.p.text))}</div>`},
 icon:{name:'Icon',icon:'star',cat:'Basic',d:[36,36],s:{color:'accent'},p:{icon:'star'},props:[['icon','Icon','icon']],
  r:(w,el)=>`<div class="ico">${ic(IC[el.p.icon]?el.p.icon:'star',24)}</div>`},
 image:{name:'Image',icon:'image',cat:'Basic',d:[120,90],p:{src:'',fit:'cover'},props:[['src','Image','image'],['fit','Fit','select:cover,contain']],
  r:(w,el)=>/^data:image\//.test(el.p.src||'')?`<div class="im ${el.p.fit==='contain'?'contain':''}" style="background-image:url(&quot;${el.p.src}&quot;)"></div>`:`<div class="im ph">${ic('image',22)}</div>`},
 button:{name:'Button',icon:'button',cat:'Basic',d:[110,38],fs:13.5,p:{label:'Button',icon:'',v:'solid'},props:[['label','Label','text'],['icon','Icon','icon?'],['v','Style','select:solid,soft,outline,ghost']],tx:1,
  r:(w,el,c)=>`<${tg(c)} class="cbtn v-${esc(el.p.v||'solid')}" ${A(c,'click')}>${el.p.icon&&IC[el.p.icon]?ic(el.p.icon,16):''}${el.p.label?`<span>${esc(interp(w,el.p.label))}</span>`:''}</${tg(c)}>`},
 divider:{name:'Divider',icon:'divider',cat:'Layout',d:[200,8],p:{dir:'h'},props:[['dir','Direction','select:h,v']],r:(w,el)=>`<div class="dv ${el.p.dir==='v'?'v':''}"></div>`},
 container:{name:'Container',icon:'container',cat:'Layout',d:[160,100],s:{bg:'surface'},p:{},props:[],r:()=>''},
 stack:{name:'Stack',icon:'stack',cat:'Layout',d:[180,110],fs:13,p:{items:'First item\nSecond item\nThird item',dir:'col',source:'',look:'chips'},props:[['items','Items (one per line)','textarea'],['source','…or bind a collection','collection'],['dir','Layout','select:col,row,grid2'],['look','Look','select:chips,plain']],tx:1,
  r:(w,el,c)=>{const d=wData(w);const items=el.p.source&&d.cols[el.p.source]?d.cols[el.p.source]:String(el.p.items||'').split('\n').filter(Boolean);return `<div class="st ${esc(el.p.dir)} ${el.p.look==='plain'?'plain':''}">${items.map((t,i)=>`<${tg(c)} class="st-i" ${A(c,'item',`data-i="${i}"`)}>${esc(interp(w,t))}</${tg(c)}>`).join('')}</div>`}},
 grid:{name:'Grid',icon:'grid',cat:'Layout',d:[210,96],fs:12,p:{cols:7,rows:3,head:'M,T,W,T,F,S,S',toggle:true,cell:''},props:[['cols','Columns','number'],['rows','Rows','number'],['head','Header labels (comma separated)','text'],['toggle','Cells can be toggled','bool'],['cell','Cell text','text']],
  r:(w,el,c)=>{const d=wData(w),cols=clamp(+el.p.cols||7,1,12),rows=clamp(+el.p.rows||3,1,12),g=d.grids[el.id]||[];const head=String(el.p.head||'').split(',').filter(x=>x!=='');let h=head.length?head.slice(0,cols).map(x=>`<span class="gh">${esc(x.trim())}</span>`).join(''):'';let cells='';const tt=c.live&&el.p.toggle!==false;for(let i=0;i<cols*rows;i++)cells+=`<${tt?'button':'div'} class="gc ${g[i]?'on':''}" ${tt?`data-a="cell" data-i="${i}" aria-pressed="${!!g[i]}" aria-label="Cell ${i+1}"`:''}>${esc(el.p.cell||'')}</${tt?'button':'div'}>`;return `<div class="gd" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:${h?'auto ':''}repeat(${rows},1fr)">${h}${cells}</div>`}},
 progress:{name:'Progress bar',icon:'progress',cat:'Data',d:[200,10],p:{value:'60',max:'100'},props:[['value','Value (expression)','expr'],['max','Maximum (expression)','expr']],
  r:(w,el)=>`<div class="pg"><div class="pg-f" data-dp="${el.id}" style="width:${pctOf(w,el)}%"></div></div>`},
 ring:{name:'Circular progress',icon:'ring',cat:'Data',d:[84,84],fs:15,p:{value:'72',max:'100',label:'{{round(72)}}%'},props:[['value','Value (expression)','expr'],['max','Maximum (expression)','expr'],['label','Center label','text']],
  r:(w,el)=>`<svg viewBox="0 0 100 100"><circle class="rg-t" cx="50" cy="50" r="42"/><circle class="rg-f" data-dp="${el.id}" cx="50" cy="50" r="42" pathLength="100" stroke-dasharray="${pctOf(w,el)} 100" transform="rotate(-90 50 50)"/></svg><div class="rg-l" data-dx="${el.id}:l">${esc(interp(w,el.p.label))}</div>`},
 checkbox:{name:'Checkbox',icon:'checkbox',cat:'Input',d:[160,26],p:{label:'Drink water',bind:'water'},props:[['label','Label','text'],['bind','Bound variable','var']],tx:1,
  r:(w,el,c)=>{const on=truthy(wData(w).vars[el.p.bind]);return `<${tg(c)} class="cbx ${on?'on':''}" ${A(c,'check')} role="checkbox" aria-checked="${on}"><span class="cbx-b">${on?ic('check',12):''}</span><span>${esc(interp(w,el.p.label))}</span></${tg(c)}>`}},
 tasks:{name:'Task list',icon:'list',cat:'Data',d:[260,180],p:{add:true},props:[['add','Show “add task” field','bool']],
  r:(w,el,c)=>{const d=wData(w);const rows=d.tasks.map(t=>`<li class="${t.done?'done':''}"><${tg(c)} class="tk-box" ${A(c,'task',`data-t="${esc(t.id)}" aria-label="${t.done?'Reopen':'Complete'}: ${esc(t.text)}"`)}>${t.done?ic('check',12):''}</${tg(c)}><span>${esc(t.text)}</span>${c.live?`<button class="tk-del" data-a="taskdel" data-t="${esc(t.id)}" aria-label="Delete task">${ic('x',13)}</button>`:''}</li>`).join('');
   return `<ul class="tk">${rows||'<li class="tk-empty">Nothing here — add your first task</li>'}</ul>${el.p.add!==false?`<div class="tk-add">${c.live?`<input data-a="taskin" placeholder="Add a task" aria-label="New task" maxlength="120"><button data-a="taskadd" aria-label="Add task">${ic('plus',15)}</button>`:`<div class="tk-ph">${ic('plus',14)} Add a task</div>`}</div>`:''}`}},
 number:{name:'Number display',icon:'hash',cat:'Data',d:[120,44],fs:30,p:{expr:'42',prefix:'',suffix:'',dec:0},props:[['expr','Value (expression)','expr'],['prefix','Prefix','text'],['suffix','Suffix','text'],['dec','Decimals','number']],tx:1,
  r:(w,el)=>`<div class="nm" data-dx="${el.id}">${esc(numText(w,el))}</div>`},
 clock:{name:'Clock',icon:'clock',cat:'Time',d:[220,64],fs:52,p:{h24:false,sec:false,date:false},props:[['h24','24-hour','bool'],['sec','Show seconds','bool'],['date','Show date','bool']],tx:1,
  r:(w,el)=>`<div class="ck-t" data-dx="${el.id}:t" data-dh="1">${clockHTML(el)}</div>${el.p.date?`<div class="ck-d" data-dx="${el.id}:d">${esc(sysVal('weekday',w)+', '+sysVal('date',w))}</div>`:''}`},
 calendar:{name:'Calendar',icon:'calendar',cat:'Time',d:[230,170],fs:13,p:{marks:'9,12,18'},props:[['marks','Marked days (comma separated)','text']],
  r:(w,el)=>calHTML(el)},
 chart:{name:'Chart',icon:'chart',cat:'Data',d:[220,110],fs:12,p:{values:'4, 7, 5, 9, 6, 8, 10',labels:'M,T,W,T,F,S,S',kind:'bar'},props:[['values','Values (comma separated expressions)','text'],['labels','Labels','text'],['kind','Type','select:bar,line']],
  r:(w,el)=>chartHTML(w,el)},
 badge:{name:'Badge',icon:'badge',cat:'Basic',d:[90,24],fs:12,p:{text:'New'},props:[['text','Text','text']],tx:1,r:(w,el)=>`<span class="bd" data-dx="${el.id}">${esc(interp(w,el.p.text))}</span>`},
 input:{name:'Input field',icon:'input',cat:'Input',d:[200,40],p:{placeholder:'Type here',bind:'note',multi:false},props:[['placeholder','Placeholder','text'],['bind','Bound variable','var'],['multi','Multi-line','bool']],tx:1,
  r:(w,el,c)=>{const v=wData(w).vars[el.p.bind];const val=v==null?'':String(v);if(!c.live)return `<div class="fld ${val?'':'ph'}">${esc(val||el.p.placeholder)}</div>`;return el.p.multi?`<textarea class="fld" data-a="in" placeholder="${esc(el.p.placeholder)}" aria-label="${esc(el.p.placeholder||'Input')}" maxlength="4000">${esc(val)}</textarea>`:`<input class="fld" data-a="in" value="${esc(val)}" placeholder="${esc(el.p.placeholder)}" aria-label="${esc(el.p.placeholder||'Input')}" maxlength="400">`}},
 toggle:{name:'Toggle',icon:'toggle',cat:'Input',d:[180,28],p:{label:'Do not disturb',bind:'dnd'},props:[['label','Label','text'],['bind','Bound variable','var']],tx:1,
  r:(w,el,c)=>{const on=truthy(wData(w).vars[el.p.bind]);return `<${tg(c)} class="tgl ${on?'on':''}" ${A(c,'toggle')} role="switch" aria-checked="${on}"><span>${esc(interp(w,el.p.label))}</span><span class="tgl-b"></span></${tg(c)}>`}},
 slider:{name:'Slider',icon:'slider',cat:'Input',d:[200,28],p:{bind:'level',min:0,max:100,step:1},props:[['bind','Bound variable','var'],['min','Minimum','number'],['max','Maximum','number'],['step','Step','number']],
  r:(w,el,c)=>{const v=+wData(w).vars[el.p.bind]||0,mn=+el.p.min||0,mx=+el.p.max||100;return c.live?`<input type="range" class="rng" data-a="range" min="${mn}" max="${mx}" step="${+el.p.step||1}" value="${v}" aria-label="${esc(el.p.bind)}">`:`<div class="rng-s"><i style="width:${clamp((v-mn)/((mx-mn)||1)*100,0,100)}%"></i></div>`}},
 countdown:{name:'Countdown',icon:'hourglass',cat:'Time',d:[260,64],fs:28,p:{target:'2027-03-14T09:00',units:'dhm'},props:[['target','Target date & time','datetime'],['units','Units','select:dhm,dh,d,hms']],
  r:(w,el)=>`<div class="cd" data-dx="${el.id}:t" data-dh="1">${cdHTML(el)}</div>`},
 timer:{name:'Timer',icon:'timer',cat:'Time',d:[200,92],fs:40,p:{min:25,controls:true},props:[['min','Duration (minutes)','number'],['controls','Show controls','bool'],['time','Show time','bool']],
  r:(w,el,c)=>{const t=timerOf(w,el.id);const go=t.running;return `<div class="tm${el.p.time===false?' tm-nt':''}"><div class="tm-t" data-dx="${el.id}:t">${esc(timerText(t))}</div>${el.p.controls!==false?`<div class="tm-c"><${tg(c)} class="go" ${A(c,'ttoggle')} aria-label="${go?'Pause':'Start'} timer">${ic(go?'pause':'play',14)}${go?'Pause':'Start'}</${tg(c)}><${tg(c)} ${A(c,'treset')} aria-label="Reset timer">${ic('reset',14)}</${tg(c)}></div>`:''}</div>`}},
 weather:{name:'Weather',icon:'cloud',cat:'Data',d:[150,150],fs:14,p:{city:'Lisbon'},props:[['city','City','text']],net:1,
  r:(w,el)=>`<div class="wx"><div style="display:flex;justify-content:space-between;align-items:flex-start"><div><div style="font-weight:650">${esc(el.p.city)}</div><div class="wx-n">Sample · provider not connected</div></div><span style="color:var(--w-accent)">${ic('sun',26)}</span></div><div><div class="wx-t">18°</div><div class="wx-n">Mostly sunny · H 21° L 13°</div></div></div>`},
 shape:{name:'Shape',icon:'shapes',cat:'Decor',d:[60,60],p:{shape:'circle'},props:[['shape','Shape','select:rect,circle,pill,blob,ring,arc,dots']],r:(w,el)=>`<div class="sh sh-${esc(el.p.shape)}"></div>`},
 code:{name:'Custom code',icon:'code',cat:'Developer',d:[200,120],p:{html:'',css:'',js:''},props:[],hidden:1,r:(w,el)=>`<iframe class="cframe" sandbox="allow-scripts" data-code="${el.id}" title="${esc(w.name)}"></iframe>`}
};
const COMP_CATS=['Basic','Layout','Input','Data','Time','Decor'];
function pctOf(w,el){const mx=num(w,el.p.max,100)||100;return clamp(Math.round(num(w,el.p.value,0)/mx*1000)/10,0,100)}
function numText(w,el){const v=num(w,el.p.expr,NaN);const d=clamp(+el.p.dec||0,0,4);return (el.p.prefix||'')+(isNaN(v)?'—':v.toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}))+(el.p.suffix||'')}
function clockHTML(el){const n=new Date();let h=n.getHours(),ap='';if(!el.p.h24){ap=h<12?'AM':'PM';h=h%12||12}return `${el.p.h24?pad2(h):h}:${pad2(n.getMinutes())}${el.p.sec?':'+pad2(n.getSeconds()):''}${ap?`<small>${ap}</small>`:''}`}
function cdHTML(el){const t=new Date(el.p.target).getTime();if(isNaN(t))return '<b>Set a date</b>';let s=Math.max(0,Math.floor((t-Date.now())/1000));if(!s)return '<b>Arrived<small>It’s today</small></b>';const d=Math.floor(s/86400),h=Math.floor(s%86400/3600),m=Math.floor(s%3600/60),sc=s%60;const u=el.p.units||'dhm';const parts=u==='hms'?[[Math.floor(s/3600),'hours'],[m,'min'],[sc,'sec']]:u==='d'?[[d,'days']]:u==='dh'?[[d,'days'],[h,'hours']]:[[d,'days'],[h,'hours'],[m,'min']];return parts.map(([v,l])=>`<b>${v}<small>${l}</small></b>`).join('')}
function timerText(t){const l=Math.ceil(tLeft(t));return `${pad2(Math.floor(l/60))}:${pad2(l%60)}`}
function calHTML(el){const n=new Date(),y=n.getFullYear(),m=n.getMonth();const first=(new Date(y,m,1).getDay()+6)%7,days=new Date(y,m+1,0).getDate(),pd=new Date(y,m,0).getDate();const marks=String(el.p.marks||'').split(',').map(x=>+x.trim());let h=['M','T','W','T','F','S','S'].map(x=>`<span class="h">${x}</span>`).join('');for(let i=0;i<first;i++)h+=`<span class="o">${pd-first+1+i}</span>`;for(let d=1;d<=days;d++)h+=`<span class="${d===n.getDate()?'t':''} ${marks.includes(d)?'m':''}">${d}</span>`;const tot=first+days;for(let i=1;i<=(7-tot%7)%7;i++)h+=`<span class="o">${i}</span>`;return `<div class="cal">${h}</div>`}
function chartHTML(w,el){const vals=String(el.p.values||'').split(',').map(x=>num(w,x.trim(),0));const labs=String(el.p.labels||'').split(',');const mx=Math.max(...vals,1);
 if(el.p.kind==='line'){const n=vals.length;const pts=vals.map((v,i)=>`${n>1?i/(n-1)*100:50},${100-v/mx*92}`).join(' ');return `<svg class="chl" viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="0,100 ${pts} 100,100" fill="color-mix(in srgb,var(--w-accent) 18%,transparent)" stroke="none"/><polyline points="${pts}" fill="none" stroke="var(--w-accent)" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>`}
 return `<div class="ch">${vals.map((v,i)=>`<div><i style="height:${Math.max(2,v/mx*100)}%" title="${esc(fmtVal(v))}"></i>${labs[i]!==undefined&&labs[i].trim()?`<small>${esc(labs[i].trim())}</small>`:''}</div>`).join('')}</div>`}

/* ---------- frames & responsive breakpoints ---------- */
function frameOf(w,el,size){
  if(el.f[size])return el.f[size];
  const b=el.f[w.base]?w.base:Object.keys(el.f)[0];const fb=el.f[b];const sx=SIZES[size].w/SIZES[b].w,sy=SIZES[size].h/SIZES[b].h;
  return {x:Math.round(fb.x*sx),y:Math.round(fb.y*sy),w:Math.max(4,Math.round(fb.w*sx)),h:Math.max(4,Math.round(fb.h*sy)),fs:Math.round(Math.min(sx,sy)*(fb.fs||1)*100)/100,auto:1};
}
const visibleIn=(w,el,size)=>!(el.hideOn||[]).includes(size)&&(!el.view||el.view===wData(w).view);

/* ---------- shared renderer (string-based so it works in any window) ---------- */
function elStyle(el,f){
  const s=el.s||{},m=clamp(+s.m||0,0,100);
  const k=clamp(+f.fs||1,.2,5);
  let c=`left:${f.x+m}px;top:${f.y+m}px;width:${(Math.max(1,f.w-2*m)/k).toFixed(2)}px;height:${(Math.max(1,f.h-2*m)/k).toFixed(2)}px;`;
  if(k!==1)c+=`transform:scale(${k});transform-origin:0 0;`;
  const fs=(+s.fs||COMP[el.type].fs||14);c+=`--fs:${fs}px;`;
  if(+s.fw)c+=`--fw:${+s.fw};`;if(+s.lh)c+=`--lh:${+s.lh};`;
  if(s.ta)c+=`--ta:${s.ta==='center'?'center':s.ta==='right'?'right':'left'};`;
  if(s.va)c+=`--va:${s.va==='middle'?'center':s.va==='bottom'?'flex-end':'flex-start'};`;
  const col=tone(s.color);if(col)c+=`--ec:${col};`;const bg=tone(s.bg);if(bg)c+=`--eb:${bg};`;
  if(s.r!==undefined&&s.r!=='')c+=`--er:${clamp(+s.r,0,200)}px;`;
  if(+s.bw)c+=`box-shadow:inset 0 0 0 ${clamp(+s.bw,0,20)}px ${tone(s.bc)||'var(--w-ink)'};`;
  if(s.sh&&s.sh!=='none'&&SHADOWS[s.sh])c+=`filter:drop-shadow(${s.sh==='hard'?'3px 3px 0 var(--w-ink)':s.sh==='lifted'?'0 8px 12px rgba(0,0,0,.25)':'0 3px 6px rgba(0,0,0,.14)'});`;
  if(s.op!==undefined&&s.op!==''&&+s.op<100)c+=`opacity:${clamp(+s.op,0,100)/100};`;
  if(s.pad!==undefined&&s.pad!=='')c+=`--pad:${clamp(+s.pad,0,80)}px;`;
  if(s.font&&FONTS[s.font])c+=`font-family:${FONTS[s.font]};`;
  if(s.it)c+='font-style:italic;';
  return c;
}
function widgetHTML(w,size,mode){
  const S0=SIZES[size]||SIZES.m;const ctx={size,mode,live:mode==='live'};
  const els=w.elements.filter(el=>COMP[el.type]&&(mode==='edit'?!(el.hideOn||[]).includes(size)&&(!el.view||el.view===wData(w).view)||true:visibleIn(w,el,size)));
  const body=els.map(el=>{const hidden=!visibleIn(w,el,size)||el.hidden;if(hidden&&mode!=='edit')return'';const f=frameOf(w,el,size);
    return `<div class="el c-${el.type}${hidden?' hid':''}" data-eid="${el.id}" style="${elStyle(el,f)}">${COMP[el.type].r(w,el,ctx)}</div>`}).join('');
  return `<div class="wg wg-${mode}" ${mode==='live'?'data-live="1"':''} data-wid="${esc(w.id)}" style="width:${S0.w}px;height:${S0.h}px;${wgVars(tokensOf(w))}">${body}</div>`;
}

/* ---------- hosts: every place a widget is rendered ---------- */
const HOSTS=new Set();
const TEMP=new Map();
const getW=id=>S.widgets.find(w=>w.id===id)||TEMP.get(id);
function mount(node,wid,size,mode,opt={}){node.innerHTML='';const h={node,wid,size,base:size,mode,...opt};node.__h=h;HOSTS.add(h);paint(h);return h}
function paint(h){const w=getW(h.wid);if(!w){h.node.innerHTML='';return}
  const codeEl=w.elements.find(e=>e.type==='code');const ifr=codeEl&&h.node.querySelector('iframe.cframe');
  if(h.dims){const b=bestLayout(w,h.dims,h.base||h.size);if(b!==h.size)h.size=b}
  tkApply(h);if(ifr&&ifr.dataset.sig===codeSig(codeEl)&&h.size===ifr.dataset.size){try{ifr.contentWindow.postMessage({wgt:1,op:'data',vars:wData(w).vars,env:wEnv(w,h.size,h.mode,h.dims)},'*')}catch(e){}fitHost(h);return}
  h.node.innerHTML=widgetHTML(w,h.size,h.mode);postPaint(h.node,w,h.size,h.mode,h.dims);fitHost(h)}
/* ---------- free sizing (hybrid) ----------
   A placement can have any width × height. Code widgets get the real size and lay themselves out.
   Built widgets use whichever of their S / M / L layouts has the closest shape, scaled to fit. */
const isCodeOnly=w=>{const v=w.elements.filter(e=>!e.hidden);return v.length===1&&v[0].type==='code'};
function bestLayout(w,d,base){if(isCodeOnly(w))return base;const ar=d.w/d.h;let best=base,bs=1e9;for(const k of ['s','m','l']){const z=SIZES[k];const sc=Math.abs(Math.log(ar/(z.w/z.h)))*3+Math.abs(Math.log((d.w*d.h)/(z.w*z.h)))*.35+(k===base?-.05:0);if(sc<bs){bs=sc;best=k}}return best}
function fitHost(h){const wg=h.node.querySelector(':scope > .wg');if(!wg)return;if(!h.dims){h.node.style.removeProperty('--fitk');return}
  const w=getW(h.wid);const D=h.dims;h.node.style.width=D.w+'px';h.node.style.height=D.h+'px';h.node.style.position='relative';
  if(w&&isCodeOnly(w)){wg.style.width=D.w+'px';wg.style.height=D.h+'px';wg.style.transform='';wg.style.position='absolute';wg.style.left='0';wg.style.top='0';const el=wg.querySelector('.el.c-code');if(el){el.style.left='0';el.style.top='0';el.style.width='100%';el.style.height='100%'}return}
  const z=SIZES[h.size];const k=Math.min(D.w/z.w,D.h/z.h);wg.style.position='absolute';wg.style.transformOrigin='0 0';wg.style.left=((D.w-z.w*k)/2)+'px';wg.style.top=((D.h-z.h*k)/2)+'px';wg.style.transform=`scale(${k})`}
function setHostDims(h,d){h.dims=d;const w=getW(h.wid);if(!w)return;const b=bestLayout(w,d,h.base||h.size);if(b!==h.size){h.size=b;paint(h)}else{fitHost(h);const f=h.node.querySelector('iframe.cframe');if(f)try{f.contentWindow.postMessage({wgt:1,op:'data',vars:wData(w).vars,env:wEnv(w,h.size,h.mode,d)},'*')}catch(e){}}}
/* Takeover: one widget may playfully disturb the others for a while */
function tkLive(){const t=S.takeover;return t&&t.until>Date.now()&&getW(t.by)?t:null}
function tkApply(h){const t=tkLive();const fx=t&&h.wid!==t.by&&h.mode!=='thumb'&&h.mode!=='edit'?(t.fx&&t.fx[h.wid])||'tilt':'';if((h.node.dataset.tk||'')!==fx){if(fx)h.node.dataset.tk=fx;else delete h.node.dataset.tk}}
function wEnv(w,size,mode,dims){const t=tkLive();const L=S.layouts.find(l=>l.id===S.activeLayout)||S.layouts[0];return {mode:mode||'live',size,w:dims?dims.w:(SIZES[size]||SIZES.m).w,h:dims?dims.h:(SIZES[size]||SIZES.m).h,takeover:t?{mine:t.by===w.id,until:t.until,victims:Object.keys(t.fx||{}).length}:null,quietUntil:S.quietUntil||0,held:S.held||0,peers:L?L.items.filter(i=>i.vis&&i.wid!==w.id&&getW(i.wid)).length:0,motion:S.motion||'smart',glass:S.glass||null}}
setInterval(()=>{if(S.takeover&&S.takeover.until<=Date.now()){S.takeover=null;persist();for(const h of HOSTS)paint(h)}},5000);
function gcHosts(){for(const h of HOSTS){let dead=!h.node.isConnected;try{if(h.popup&&h.popup.closed)dead=true}catch(e){dead=true}if(dead)HOSTS.delete(h)}}
function isTyping(node){const d=node.ownerDocument;const a=d&&d.activeElement;return a&&node.contains(a)&&/^(INPUT|TEXTAREA)$/.test(a.tagName)}
function refresh(wid){gcHosts();for(const h of HOSTS)if(h.wid===wid){if(isTyping(h.node))dynUpdate(h.node);else paint(h)}if(typeof edAfterData==='function')edAfterData(wid)}
function dynUpdate(root){
  root.querySelectorAll('.wg').forEach(wg=>{const w=getW(wg.dataset.wid);if(!w)return;
    wg.querySelectorAll('[data-dx]').forEach(n=>{const [id,part]=n.dataset.dx.split(':');const el=w.elements.find(e=>e.id===id);if(!el)return;let v;
      switch(el.type){case'clock':v=part==='d'?esc(sysVal('weekday',w)+', '+sysVal('date',w)):clockHTML(el);break;case'countdown':v=cdHTML(el);break;case'timer':v=esc(timerText(timerOf(w,el.id)));break;case'number':v=esc(numCore(w,el));break;case'ring':v=esc(interp(w,el.p.label));break;default:v=esc(interp(w,el.type==='button'?el.p.label:el.p.text))}
      if(n.__v!==v){n.__v=v;n.innerHTML=v}});
    wg.querySelectorAll('[data-dyn]').forEach(n=>{const en=n.closest('[data-eid]');const el=en&&w.elements.find(e=>e.id===en.dataset.eid);const C=el&&COMP[el.type];if(C&&C.dyn)try{C.dyn(w,el,n)}catch(e){}});
    wg.querySelectorAll('[data-dp]').forEach(n=>{const el=w.elements.find(e=>e.id===n.dataset.dp);if(!el)return;const p=pctOf(w,el);if(n.tagName==='circle')n.setAttribute('stroke-dasharray',p+' 100');else n.style.width=p+'%'})})}
function codeSig(el){const s=(el.p.html||'')+'\u0001'+(el.p.css||'')+'\u0001'+(el.p.js||'');let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))|0;return String(h)}
function postPaint(node,w,size,mode,dims){node.querySelectorAll('iframe.cframe').forEach(f=>{const el=w.elements.find(e=>e.id===f.dataset.code);if(!el)return;f.dataset.sig=codeSig(el);f.dataset.size=size;f.srcdoc=sandboxDoc(el,w,size,mode,dims)})}
function sandboxDoc(el,w,size,mode,dims){
  const t=tokensOf(w);const data=JSON.stringify(wData(w).vars).replace(/</g,'\\u003c');const env=JSON.stringify(wEnv(w,size||w.base,mode,dims)).replace(/</g,'\\u003c');const pm=(w.manifest&&w.manifest.permissions)||[];const mdl=pm.includes('vision-models');
  const csp=`default-src 'none'; style-src 'unsafe-inline'; img-src data: blob:; media-src blob: mediastream:; font-src data:; script-src 'unsafe-inline'${mdl?" 'unsafe-eval' 'wasm-unsafe-eval' https://cdn.jsdelivr.net blob:":''}; connect-src ${mdl?'https://cdn.jsdelivr.net https://storage.googleapis.com blob: data:':"'none'"}; worker-src blob:`;
  const bridge=`const __L=[];window.widget={data:${data},get(k){return this.data[k]},set(k,v){this.data[k]=v;parent.postMessage({wgt:1,op:'set',k,v},'*');__L.forEach(f=>f(this.data))},onChange(f){__L.push(f)},notify(title,body){parent.postMessage({wgt:1,op:'notify',title,body},'*')},openUrl(url){parent.postMessage({wgt:1,op:'url',url},'*')},env:${env},takeover(on){parent.postMessage({wgt:1,op:'takeover',on:!!on},'*')},quiet(on,minutes){parent.postMessage({wgt:1,op:'quiet',on:!!on,minutes:+minutes||0},'*')},sensors:{_f:[],_a:[],_s:[],start(o){o=o||{};parent.postMessage({wgt:1,op:'sens',on:true,camera:!!o.camera,mic:!!o.mic,fps:+o.fps||15,width:+o.width||320},'*')},stop(){parent.postMessage({wgt:1,op:'sens',on:false},'*')},onFrame(f){this._f.push(f)},onAudio(f){this._a.push(f)},onState(f){this._s.push(f)}}};addEventListener('message',e=>{const d=e.data;if(!d||!d.wgt)return;if(d.op==='data'){widget.data=d.vars;if(d.env)widget.env=d.env;__L.forEach(f=>f(widget.data))}else if(d.op==='frame'){const S=widget.sensors;if(!S._f.length){try{d.bmp.close()}catch(_){}}else S._f.forEach(f=>{try{f(d.bmp,d.t)}catch(x){console.error(x)}})}else if(d.op==='audio'){widget.sensors._a.forEach(f=>{try{f(d.a)}catch(x){console.error(x)}})}else if(d.op==='sens'){widget.sensors._s.forEach(f=>{try{f(d.s)}catch(x){}})}});`;
  return `<!DOCTYPE html><html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="${csp}"><style>html,body{margin:0;height:100%;background:transparent;color:${safeColor(t.ink)};font:14px/1.4 ${FONTS[t.font]||FONTS.inter};--accent:${safeColor(t.accent)};--ink:${safeColor(t.ink)};--muted:${safeColor(t.muted)};--surface:${safeColor(t.surface)}}*{box-sizing:border-box}${String(el.p.css||'').replace(/<\/style/gi,'')}</style><body>${el.p.html||''}<script>${bridge}<\/script><script>try{${String(el.p.js||'').replace(/<\/script/gi,'<\\/script')}}catch(e){document.body.insertAdjacentHTML('beforeend','<pre style="color:#c8443a;font:11px monospace;white-space:pre-wrap">'+String(e).replace(/</g,'&lt;')+'</pre>')}<\/script></body></html>`;
}
addEventListener('message',e=>{const d=e.data;if(!d||!d.wgt||d.op==='data')return;
  let fr=null;for(const f of document.querySelectorAll('iframe.cframe'))if(f.contentWindow===e.source){fr=f;break}
  if(!fr)for(const h of HOSTS){if(h.popup&&!h.popup.closed){for(const f of h.node.querySelectorAll('iframe.cframe'))if(f.contentWindow===e.source){fr=f;break}}}
  if(!fr)return;const w=getW(fr.closest('.wg').dataset.wid);if(!w)return;const perms=(w.manifest&&w.manifest.permissions)||[];
  if(d.op==='set'){if(!/^\w{1,40}$/.test(d.k))return;let v=d.v;if(!['string','number','boolean'].includes(typeof v))return;if(typeof v==='string')v=v.slice(0,5000);wData(w).vars[d.k]=v;commitData(w,true)}
  else if(d.op==='notify'){if(perms.includes('notifications')&&(S.quietUntil||0)>Date.now()&&!perms.includes('focus')){S.held=(S.held||0)+1;persist()}else if(perms.includes('notifications'))notifyUser(String(d.title||'').slice(0,80),String(d.body||'').slice(0,200));else toast(`“${w.name}” tried to show a notification but did not declare the notifications permission.`,'err')}
  else if(d.op==='takeover'){if(!perms.includes('takeover')){toast(`“${w.name}” tried to take over your widgets without the takeover permission.`,'err');return}
    if(d.on){const L=S.layouts.find(l=>l.id===S.activeLayout)||S.layouts[0];const FX=['tilt','bite','wobble','upside','shrink','slime'];const fx={};const ids=new Set([...(L?L.items.filter(i=>i.vis).map(i=>i.wid):[]),...S.widgets.filter(x=>!x.archived).map(x=>x.id)]);ids.delete(w.id);const sh=FX.slice().sort(()=>Math.random()-.5);[...ids].forEach((id,i)=>fx[id]=sh[i%sh.length]);S.takeover={by:w.id,at:Date.now(),until:Date.now()+2*3600e3,fx}}
    else if(S.takeover&&S.takeover.by===w.id)S.takeover=null;persist();for(const h of HOSTS)paint(h)}
  else if(d.op==='quiet'){if(!perms.includes('focus'))return;if(d.on){S.quietUntil=Date.now()+Math.min(240,Math.max(1,d.minutes||60))*6e4}else{const held=S.held||0;S.quietUntil=0;S.held=0;if(held)toast(`${held} notification${held>1?'s were':' was'} held while you focused.`,'info','Shield down')}persist();for(const h of HOSTS)paint(h)}
  else if(d.op==='sens'){sensReq(fr,w,perms,d)}
  else if(d.op==='url'){if(perms.includes('open-url'))openUrl(String(d.url||''));else toast(`“${w.name}” tried to open a link without the open-url permission.`,'err')}
});

/* ---------- interaction engine: trigger → condition → action ---------- */
const TRIGGERS={click:'On click',toggle:'On toggle',input:'On input',complete:'On task completion',timerDone:'On timer completion',change:'On value change'};
const TRIG_BY_TYPE={button:['click'],text:['click'],heading:['click'],icon:['click'],image:['click'],shape:['click'],container:['click'],badge:['click'],stack:['click'],checkbox:['toggle','change'],toggle:['toggle','change'],grid:['toggle','change'],input:['input','change'],slider:['input','change'],tasks:['complete','change'],timer:['timerDone'],countdown:[],clock:[],calendar:[],chart:[],progress:[],ring:[],number:[],divider:[],weather:[]};
const ACTIONS={
 openUrl:{label:'Open a URL',perm:'Opens the link in your default browser',f:[['url','URL (https://…)','text']]},
 launchApp:{label:'Launch an installed app',perm:'Starts a program on Windows — you approve each app once',planned:1,f:[['app','App (e.g. Spotify or a .exe path)','text']]},
 openPath:{label:'Open a local file or folder',perm:'Reads one approved path; nothing else on disk',planned:1,f:[['path','Path','text']]},
 setVar:{label:'Update a widget value',f:[['var','Variable','var'],['expr','New value (expression, or blank to clear)','text']]},
 toggleVar:{label:'Toggle a true/false value',f:[['var','Variable','var']]},
 addTask:{label:'Add a task',f:[['text','Task text (supports {{variables}})','text']]},
 completeTask:{label:'Complete the next open task',f:[]},
 clearDone:{label:'Clear completed tasks',f:[]},
 timerStart:{label:'Start a timer',f:[['target','Timer','timer']]},
 timerPause:{label:'Pause a timer',f:[['target','Timer','timer']]},
 timerReset:{label:'Reset a timer',f:[['target','Timer','timer']]},
 notify:{label:'Show a notification',perm:'Shows a desktop notification',f:[['title','Title','text'],['body','Message','text']]},
 switchView:{label:'Switch widget view',f:[['view','View name (main = default)','text']]},
 copyText:{label:'Copy text to clipboard',perm:'Writes to the clipboard when you click',f:[['text','Text (supports {{item}})','text']]},
 media:{label:'Media control (play / next / previous)',perm:'Controls the Windows media session',planned:1,f:[['cmd','Command','select:playpause,next,previous']]}
};
function condOk(w,c,extra){if(!c||!c.var)return true;const g=n=>sysVal(n,w,extra);const a=evalExpr(c.var,g),b=evalExpr(c.val,g);if(isNaN(a)||isNaN(b)){const sa=String(sysVal(c.var,w,extra)??''),sb=String(c.val??'');return c.op==='!='?sa!==sb:c.op==='='?sa===sb:false}
  switch(c.op){case'>':return a>b;case'<':return a<b;case'>=':return a>=b;case'<=':return a<=b;case'!=':return a!==b;default:return a===b}}
function fire(w,el,trig,extra){(el.ix||[]).filter(r=>r.on===trig).forEach(r=>{if(condOk(w,r.cond,extra))runAction(w,el,r,extra)})}
function runAction(w,el,r,extra,test){
  const A0=ACTIONS[r.act];if(!A0)return;const p=r.p||{};const d=wData(w);const I=t=>interp(w,t,extra);
  if(A0.planned){toast(`“${A0.label}” needs the widggy desktop runtime. It is planned and was not run in this browser preview.`,'plan','Planned capability');return}
  switch(r.act){
    case'openUrl':openUrl(I(p.url));break;
    case'setVar':{if(!p.var)return;const raw=String(p.expr??'');if(!raw.trim()){d.vars[p.var]='';break}const v=evalExpr(raw,n=>sysVal(n,w,extra));d.vars[p.var]=isNaN(v)?I(raw):v;break}
    case'toggleVar':if(p.var)d.vars[p.var]=!truthy(d.vars[p.var]);break;
    case'addTask':{const t=I(p.text).trim();if(t)d.tasks.push({id:uid('t'),text:t.slice(0,120),done:false});break}
    case'completeTask':{const t=d.tasks.find(x=>!x.done);if(t)t.done=true;break}
    case'clearDone':d.tasks=d.tasks.filter(t=>!t.done);break;
    case'timerStart':case'timerPause':case'timerReset':{const te=w.elements.find(e=>e.id===p.target)||w.elements.find(e=>e.type==='timer');if(te)timerOp(w,te,r.act==='timerStart'?'start':r.act==='timerPause'?'pause':'reset');break}
    case'notify':notifyUser(I(p.title)||w.name,I(p.body));break;
    case'switchView':d.view=(I(p.view)||'main').trim();break;
    case'copyText':{const t=I(p.text);try{navigator.clipboard.writeText(t).then(()=>toast(`Copied “${t.length>40?t.slice(0,40)+'…':t}”`,'ok'),()=>toast('The clipboard is blocked here. Text: '+t,'err'))}catch(e){toast('The clipboard is blocked here. Text: '+t,'err')}break}
  }
  if(test)toast(`Ran “${A0.label}”`,'ok');
}
function openUrl(u){u=String(u||'').trim();if(!/^https?:\/\/[^\s]+$/i.test(u)){toast('That link is not a valid http(s) URL: '+(u||'(empty)'),'err');return}if(window.__TAURI__&&window.__TAURI__.core){window.__TAURI__.core.invoke('plugin:opener|open_url',{url:u}).catch(e=>toast('Could not open the link: '+e,'err'));return}let ok=null;try{ok=window.open(u,'_blank','noopener')}catch(e){}if(!ok)toast(`This preview blocks opening new tabs. The desktop app opens: ${u}`,'plan','Link not opened')}
function notifyUser(title,body){toast(body,'bell',title);try{if(window.Notification&&Notification.permission==='granted')new Notification(title,{body})}catch(e){}}
function timerOp(w,el,op){const t=timerOf(w,el.id);if(op==='start'&&!t.running){if(t.left<=0)t.left=t.dur;t.running=true;t.endAt=Date.now()+t.left*1000}else if(op==='pause'&&t.running){t.left=tLeft(t);t.running=false}else if(op==='reset'){t.running=false;t.left=t.dur}else if(op==='toggle'){return timerOp(w,el,t.running?'pause':'start')}}
function commitData(w,quiet){if(!TEMP.has(w.id))persist();refresh(w.id)}

/* delegated events: attach once per document (main window + pop-outs) */
function bindDoc(doc){
  doc.addEventListener('click',e=>{const t=e.target.closest('[data-a]');if(!t)return;const wg=t.closest('.wg[data-live]');if(!wg)return;const w=getW(wg.dataset.wid);if(!w)return;const elN=t.closest('[data-eid]');const el=elN&&w.elements.find(x=>x.id===elN.dataset.eid);if(!el)return;e.stopPropagation();act(w,el,t.dataset.a,t)});
  doc.addEventListener('keydown',e=>{const t=e.target;if(t.dataset&&t.dataset.a&&t.dataset.a.startsWith('ci:')&&e.key==='Enter'){e.preventDefault();const wg=t.closest('.wg[data-live]');const w=wg&&getW(wg.dataset.wid);const el=w&&w.elements.find(x=>x.id===t.closest('[data-eid]').dataset.eid);if(el)compAct(w,el,t.dataset.a.slice(3),t);return}if(t.dataset&&t.dataset.a==='taskin'&&e.key==='Enter'){e.preventDefault();const wg=t.closest('.wg[data-live]');const w=wg&&getW(wg.dataset.wid);const el=w&&w.elements.find(x=>x.id===t.closest('[data-eid]').dataset.eid);if(el)addTaskFrom(w,el,t)}});
  doc.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.a&&t.dataset.a.startsWith('cin:')){const wg=t.closest('.wg[data-live]');const w=wg&&getW(wg.dataset.wid);const el=w&&w.elements.find(x=>x.id===t.closest('[data-eid]').dataset.eid);if(el)compAct(w,el,'set:'+t.dataset.a.slice(4),t);return}if(!t.dataset||!['in','range'].includes(t.dataset.a))return;const wg=t.closest('.wg[data-live]');const w=wg&&getW(wg.dataset.wid);if(!w)return;const el=w.elements.find(x=>x.id===t.closest('[data-eid]').dataset.eid);if(!el||!el.p.bind)return;const d=wData(w);d.vars[el.p.bind]=t.dataset.a==='range'?+t.value:(t.value!==''&&!isNaN(+t.value)&&!el.p.multi?+t.value:t.value);fire(w,el,'input');commitData(w)});
  doc.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!['in','range'].includes(t.dataset.a))return;const wg=t.closest('.wg[data-live]');const w=wg&&getW(wg.dataset.wid);if(!w)return;const el=w.elements.find(x=>x.id===t.closest('[data-eid]').dataset.eid);if(!el)return;const has=(el.ix||[]).some(r=>r.on==='change');if(has){fire(w,el,'change');setTimeout(()=>commitData(w),180)}else persist()});
}
function addTaskFrom(w,el,input){const v=input.value.trim();if(!v){input.focus();return}wData(w).tasks.push({id:uid('t'),text:v.slice(0,120),done:false});input.value='';fire(w,el,'change');const wg=input.closest('.wg');commitData(w);setTimeout(()=>{const n=wg&&wg.isConnected?wg:null;const inp=(n||document).querySelector(`.wg[data-wid="${w.id}"] [data-eid="${el.id}"] [data-a=taskin]`);inp&&inp.focus()},0)}
function refocus(w,el){setTimeout(()=>{for(const doc of new Set([document,...[...HOSTS].filter(h=>h.popup&&!h.popup.closed).map(h=>h.popup.document)])){const n=doc.querySelector(`.wg[data-wid="${w.id}"] [data-eid="${el.id}"] input[data-a^="ci:"]`);if(n){n.focus();return}}},0)}
function compAct(w,el,op,t){const C=COMP[el.type];if(!C||!C.act)return;const r=C.act(w,el,op,t);if(r==='quiet'){persist();return}fire(w,el,'change');if(r==='refocus'&&t&&t.blur&&/^(INPUT|TEXTAREA)$/.test(t.tagName))t.blur();commitData(w);if(r==='refocus')refocus(w,el)}
function act(w,el,a,t){const d=wData(w);if(a.startsWith('c:')){compAct(w,el,a.slice(2),t);return}
  switch(a){
    case'click':fire(w,el,'click');break;
    case'dot':{if(!el.p.bind)return;const i=+t.dataset.i+1,cur=Math.round(+d.vars[el.p.bind]||0);d.vars[el.p.bind]=cur===i?i-1:i;fire(w,el,'change');break}
    case'item':{const i=+t.dataset.i;const items=el.p.source&&d.cols[el.p.source]?d.cols[el.p.source]:String(el.p.items||'').split('\n').filter(Boolean);fire(w,el,'click',{item:interp(w,items[i]||''),index:i});break}
    case'check':case'toggle':if(!el.p.bind)return;d.vars[el.p.bind]=!truthy(d.vars[el.p.bind]);fire(w,el,'toggle');fire(w,el,'change');break;
    case'task':{const tk=d.tasks.find(x=>x.id===t.dataset.t);if(!tk)return;tk.done=!tk.done;if(tk.done)fire(w,el,'complete',{task:tk.text});fire(w,el,'change');break}
    case'taskdel':d.tasks=d.tasks.filter(x=>x.id!==t.dataset.t);fire(w,el,'change');break;
    case'taskadd':{const inp=t.parentNode.querySelector('[data-a=taskin]');if(inp)addTaskFrom(w,el,inp);return}
    case'cell':{const g=d.grids[el.id]=d.grids[el.id]||[];const i=+t.dataset.i;g[i]=!g[i];fire(w,el,'toggle');fire(w,el,'change');break}
    case'ttoggle':timerOp(w,el,'toggle');break;
    case'treset':timerOp(w,el,'reset');break;
  }
  commitData(w);
}
/* ticking: clocks, countdowns, timers */
setInterval(()=>{const now=Date.now();
  [...S.widgets,...TEMP.values()].forEach(w=>{const d=w.data;if(!d||!d.timers)return;Object.keys(d.timers).forEach(id=>{const t=d.timers[id];if(t.running&&t.endAt<=now){t.running=false;t.left=0;const el=w.elements.find(e=>e.id===id);if(el){fire(w,el,'timerDone');if(!(el.ix||[]).some(r=>r.on==='timerDone'&&r.act==='notify'))toast(`${w.name}: timer finished`,'bell','Time’s up')}commitData(w)}})});
  gcHosts();for(const h of HOSTS)if(h.mode!=='edit'||h.dyn)dynUpdate(h.node);
},500);

/* ---------- sensor broker ----------
   Widgets run in an opaque-origin sandbox and cannot open the camera or microphone.
   widggy opens them for widgets that declared the permission, after the widget asks
   (only on a user's Start press), and streams small frames / sound levels in. Nothing is stored. */
const SENS={stream:null,cam:false,mic:false,video:null,actx:null,an:null,buf:null,fq:null,users:new Map(),tick:0,opening:null};
function sensPost(fr,msg,tr){try{fr.contentWindow.postMessage(msg,'*',tr||[])}catch(e){}}
async function sensOpen(cam,mic){
  const need=(cam&&!SENS.cam)||(mic&&!SENS.mic);if(!need)return;
  if(SENS.opening){await SENS.opening.catch(()=>{});return sensOpen(cam,mic)}
  SENS.opening=(async()=>{const wantCam=cam||SENS.cam,wantMic=mic||SENS.mic;sensClose();
    const st=await navigator.mediaDevices.getUserMedia({video:wantCam?{width:{ideal:640},height:{ideal:480},facingMode:'user'}:false,audio:wantMic?{echoCancellation:false,noiseSuppression:false,autoGainControl:false}:false});
    SENS.stream=st;SENS.cam=wantCam;SENS.mic=wantMic;
    if(wantCam){const v=document.createElement('video');v.muted=true;v.playsInline=true;v.srcObject=st;await v.play().catch(()=>{});SENS.video=v}
    if(wantMic){const AC=window.AudioContext||window.webkitAudioContext;const ac=new AC();const src=ac.createMediaStreamSource(st);const an=ac.createAnalyser();an.fftSize=2048;an.smoothingTimeConstant=0;src.connect(an);SENS.actx=ac;SENS.an=an;SENS.buf=new Float32Array(an.fftSize);SENS.fq=new Uint8Array(an.frequencyBinCount)}})();
  try{await SENS.opening}finally{SENS.opening=null}}
function sensClose(){if(SENS.stream)SENS.stream.getTracks().forEach(t=>t.stop());try{SENS.actx&&SENS.actx.close()}catch(e){}Object.assign(SENS,{stream:null,cam:false,mic:false,video:null,actx:null,an:null})}
async function sensReq(fr,w,perms,d){
  if(!d.on){SENS.users.delete(fr);sensMark(fr,false);sensGc();return}
  const cam=!!d.camera&&perms.includes('camera'),mic=!!d.mic&&perms.includes('microphone');
  if(d.camera&&!cam)toast(`“${w.name}” asked for the camera without declaring the camera permission.`,'err');
  if(d.mic&&!mic)toast(`“${w.name}” asked for the microphone without declaring the microphone permission.`,'err');
  if(!cam&&!mic){sensPost(fr,{wgt:1,op:'sens',s:{ok:false,error:'not-permitted'}});return}
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia){sensPost(fr,{wgt:1,op:'sens',s:{ok:false,error:'unsupported'}});return}
  try{await sensOpen(cam,mic)}catch(e){sensPost(fr,{wgt:1,op:'sens',s:{ok:false,error:(e&&e.name)||'failed'}});return}
  SENS.users.set(fr,{cam,mic,fps:Math.max(2,Math.min(30,d.fps||15)),width:Math.max(96,Math.min(640,d.width||320)),last:0,busy:false});sensMark(fr,true);
  sensPost(fr,{wgt:1,op:'sens',s:{ok:true,camera:cam,mic}});
  if(!SENS.tick)SENS.tick=setInterval(sensLoop,25)}
function sensMark(fr,on){const h=fr.closest('.wg');if(h)h.classList.toggle('sensing',on)}
function sensGc(){for(const fr of [...SENS.users.keys()])if(!fr.isConnected||!fr.contentWindow)SENS.users.delete(fr);
  if(!SENS.users.size){clearInterval(SENS.tick);SENS.tick=0;sensClose()}}
function sensLoop(){sensGc();if(!SENS.users.size)return;const now=performance.now();let a=null;
  if(SENS.an){const an=SENS.an;an.getFloatTimeDomainData(SENS.buf);let pk=0,sq=0;for(const x of SENS.buf){const v=Math.abs(x);if(v>pk)pk=v;sq+=x*x}an.getByteFrequencyData(SENS.fq);const n=SENS.fq.length,bands=[];let cw=0,ct=0;for(let b=0;b<8;b++){const lo=Math.floor(n*Math.pow(2,b-8)),hi=Math.max(lo+1,Math.floor(n*Math.pow(2,b-7)));let m=0;for(let i=lo;i<hi;i++)m+=SENS.fq[i];bands.push(m/(hi-lo)/255)}for(let i=0;i<n;i++){cw+=i*SENS.fq[i];ct+=SENS.fq[i]}
    a={rms:Math.sqrt(sq/SENS.buf.length),peak:pk,bands,centroid:ct?cw/ct/n:0,t:Date.now()}}
  for(const [fr,u] of SENS.users){if(u.mic&&a)sensPost(fr,{wgt:1,op:'audio',a});
    if(u.cam&&SENS.video&&SENS.video.readyState>=2&&!u.busy&&now-u.last>=1000/u.fps){u.last=now;u.busy=true;const v=SENS.video;const h=Math.round(u.width*v.videoHeight/(v.videoWidth||1))||240;
      createImageBitmap(v,{resizeWidth:u.width,resizeHeight:h,resizeQuality:'low'}).then(b=>{u.busy=false;if(SENS.users.has(fr))sensPost(fr,{wgt:1,op:'frame',bmp:b,t:performance.now()},[b]);else b.close()}).catch(()=>{u.busy=false})}}}

document.addEventListener('click',e=>{if(e.target.closest('[data-pixo]')){e.preventDefault();openUrl('https://pixodesigns.in')}});
