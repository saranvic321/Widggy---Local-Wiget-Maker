/* ================= SIGNATURE COLLECTION ================= */
Object.assign(IC,{fossil:'<path d="M12 12.5a1.5 1.5 0 1 1 1.5-1.5 3 3 0 0 1-3 3 4.5 4.5 0 0 1-4.5-4.5A6 6 0 0 1 12 3.5a7.5 7.5 0 0 1 7.5 7.5A9 9 0 0 1 10.5 20"/>',battery:'<rect x="2" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3M6 10v4M10 10v4"/>',coins:'<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',orb:'<circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="8.5"/>',partly:'<circle cx="8" cy="8" r="3"/><path d="M8 2.5v1M2.5 8h1M4.2 4.2l.7.7M11.8 4.2l-.7.7"/><path d="M9 20h8.5a3.5 3.5 0 0 0 .5-7 5 5 0 0 0-9.6 1.2A3 3 0 0 0 9 20z"/>',rain:'<path d="M7 15h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 15z"/><path d="M8 18l-1 3M12 18l-1 3M16 18l-1 3"/>',storm:'<path d="M7 14h10a4 4 0 0 0 .6-8 6 6 0 0 0-11.4 1.5A3.3 3.3 0 0 0 7 14z"/><path d="M12.5 14 10 18h4l-2.5 4"/>',duck:'<path d="M9 9.5a4 4 0 1 1 7.6 1.8H20a1 1 0 0 1 0 2h-2"/><path d="M4 13c0 4.2 3.3 7 8 7s8-2.6 8-6.2c-2 .9-4.2.9-6.2-.2-1.6-.9-2.7-1.6-4.3-1.6H6.5"/>',sky:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="15.5" cy="9" r="2.5"/><path d="M3 17c4-3 7-3 10-1s5 2 8-1"/>',sprout:'<path d="M12 21v-9"/><path d="M12 12c0-4 3-6.5 7-6.5 0 4-3 6.5-7 6.5zM12 14c0-3-2.4-5-5.5-5 0 3 2.4 5 5.5 5z"/>',capsule:'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="m3 8 9 6 9-6"/><circle cx="12" cy="14" r="2.2"/>',one:'<circle cx="12" cy="12" r="9"/><path d="M11 8.5 13 7v10"/>'});
COMP_CATS.unshift('Signature');
const dkey=(d=new Date())=>`${d.getFullYear()}-${pad2(d.getMonth()+1)}-${pad2(d.getDate())}`;
const hm=s=>{const m=/^(\d{1,2}):(\d{2})/.exec(String(s||'').trim());return m?(+m[1])*60+(+m[2]):null};
const fmtDur=mins=>{mins=Math.max(0,Math.round(mins));const h=Math.floor(mins/60),m=mins%60;return h?`${h}h ${pad2(m)}m`:`${m} min`};
const hhmm=mins=>`${pad2(Math.floor(mins/60)%24)}:${pad2(Math.round(mins%60))}`;
const fmtDate=s=>{const d=new Date(s+'T12:00');return isNaN(d)?s:d.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'})};
const daysUntil=s=>Math.ceil((new Date(s+'T00:00')-new Date(dkey()+'T00:00'))/864e5);

/* ---- Burning candle ---- */
function candleState(el){const n=new Date();const now=n.getHours()*60+n.getMinutes()+n.getSeconds()/60;const s=hm(el.p.start)??540,e=Math.max((hm(el.p.end)??1080),s+1);const span=e-s;const left=clamp((e-now)/span,0,1);
  const ev=String(el.p.events||'').split(',').map(x=>x.trim()).filter(Boolean).map(x=>{const t=hm(x);return t==null?null:{t,label:x.replace(/^\d{1,2}:\d{2}\s*/,'')||'Meeting'}}).filter(Boolean).sort((a,b)=>a.t-b.t);
  return {now,s,e,span,left,ev,lit:now>=s&&now<e,before:now<s}}
function candleText(el){const c=candleState(el);const nx=c.ev.find(x=>x.t>c.now);
  if(c.before)return ['Unlit',`Your day lights at ${hhmm(c.s)}`,nx?`First drip · ${hhmm(nx.t)} ${nx.label}`:'No meetings today'];
  if(!c.lit)return ['Burned out',`Rest now. It relights at ${hhmm(c.s)}`,'See you tomorrow'];
  return [fmtDur(c.e-c.now),'of flame left today',nx?`Next drip · ${hhmm(nx.t)} ${nx.label}`:'No more meetings. Clear flame.']}
COMP.candle={name:'Burning candle',icon:'fire',cat:'Signature',d:[316,134],fs:14,p:{start:'09:00',end:'18:00',events:'11:00 Standup, 14:00 Design review, 16:30 1:1 with Sam'},props:[['start','Day starts (HH:MM)','text'],['end','Day ends (HH:MM)','text'],['events','Meetings, comma separated (e.g. 14:00 Review)','textarea']],
  r:(w,el)=>{const c=candleState(el);const T=candleText(el);const drips=c.ev.map(x=>{const f=clamp((x.t-c.s)/c.span,0,1);return `<i class="cnd-drip${x.t<=c.now?' gone':''}" data-t="${x.t}" style="bottom:${((1-f)*100).toFixed(2)}%" title="${esc(hhmm(x.t)+' '+x.label)}"></i>`}).join('');
    return `<div class="cnd" data-dyn="1"><div class="cnd-stick"><div class="cnd-track">${drips}</div><div class="cnd-col" style="height:calc(30px + (100% - 30px) * ${c.left.toFixed(4)})"><div class="cnd-flame${c.lit?'':' off'}"><i></i></div><div class="cnd-wax"></div></div><div class="cnd-plate"></div></div><div class="cnd-info"><div class="cnd-big">${esc(T[0])}</div><div class="cnd-sub">${esc(T[1])}</div><div class="cnd-next">${ic('fire',13)}<span>${esc(T[2])}</span></div></div></div>`},
  dyn:(w,el,n)=>{const c=candleState(el);const T=candleText(el);const col=n.querySelector('.cnd-col');if(col)col.style.height=`calc(30px + (100% - 30px) * ${c.left.toFixed(4)})`;const fl=n.querySelector('.cnd-flame');if(fl)fl.classList.toggle('off',!c.lit);n.querySelectorAll('.cnd-drip').forEach(d=>d.classList.toggle('gone',+d.dataset.t<=c.now));const b=n.querySelector('.cnd-big');if(b&&b.textContent!==T[0])b.textContent=T[0];const s=n.querySelector('.cnd-sub');if(s&&s.textContent!==T[1])s.textContent=T[1];const x=n.querySelector('.cnd-next span');if(x&&x.textContent!==T[2])x.textContent=T[2]}};

/* ---- Fossil to-do ---- */
function fossilStage(t,D){const age=(Date.now()-(t.created||Date.now()))/864e5;return age>=D?3:age>=D*.42?2:age>=D*.14?1:0}
COMP.fossil={name:'Fossil to-do',icon:'fossil',cat:'Signature',d:[300,250],fs:13.5,p:{days:7,add:true},props:[['days','Days until a task turns to stone','number'],['add','Show “add task” field','bool']],
  r:(w,el,c)=>{const d=wData(w);const D=Math.max(.05,+el.p.days||7);d.tasks.forEach(t=>{if(!t.created)t.created=Date.now()});const open=d.tasks.filter(t=>!t.done),done=d.tasks.filter(t=>t.done);const stages=open.map(t=>fossilStage(t,D));const stone=stages.filter(s=>s===3).length,crack=stages.filter(s=>s===2).length;
    const age=t=>{const a=(Date.now()-t.created)/864e5;return a<1/24?'new':a<1?Math.round(a*24)+'h':Math.floor(a)+'d'};
    const LBL=['fresh','dusty','cracking','fossil'];
    const row=(t,s)=>`<li class="fs-r fs-${s}${t.done?' done':''}" title="${t.done?'Done':LBL[s]+', '+age(t)+' old'}"><${tg(c)} class="tk-box" ${A(c,'c:done',`data-t="${esc(t.id)}" aria-label="${t.done?'Reopen':'Complete'}: ${esc(t.text)}"`)}>${t.done?ic('check',12):''}</${tg(c)}><span class="fs-t">${esc(t.text)}</span>${s===3&&!t.done?(c.live?`<button class="fs-b" data-a="c:chisel" data-t="${esc(t.id)}" aria-label="Chisel ${esc(t.text)} back to life">${ic('pen',12)}Chisel</button><button class="fs-b gh" data-a="c:bury" data-t="${esc(t.id)}" aria-label="Bury ${esc(t.text)}">Bury</button>`:'<span class="fs-age">fossil</span>'):`<span class="fs-age">${t.done?'':age(t)}</span>`}</li>`;
    return `<div class="fs"><div class="fs-h"><span>${open.length} open</span>${stone?`<span class="fs-pill st">${stone} fossil${stone>1?'s':''}</span>`:''}${crack?`<span class="fs-pill">${crack} cracking</span>`:''}${!stone&&!crack&&open.length?'<span class="fs-pill ok">All fresh</span>':''}</div><ul class="fs-l">${open.map((t,i)=>row(t,stages[i])).join('')}${done.map(t=>row(t,0)).join('')}${d.tasks.length?'':'<li class="tk-empty">Nothing here. Add something before it gathers dust.</li>'}</ul>${el.p.add!==false?`<div class="tk-add">${c.live?`<input data-a="ci:add" placeholder="Add a task" aria-label="New task" maxlength="120"><button data-a="c:addbtn" aria-label="Add task">${ic('plus',15)}</button>`:`<div class="tk-ph">${ic('plus',14)} Add a task</div>`}</div>`:''}</div>`},
  act:(w,el,op,t,val)=>{const d=wData(w);const tk=d.tasks.find(x=>x.id===(t&&t.dataset.t));
    if(op==='done'&&tk){tk.done=!tk.done;if(tk.done){tk.doneAt=Date.now();fire(w,el,'complete',{task:tk.text})}}
    if(op==='chisel'&&tk){tk.created=Date.now();toast(`“${tk.text}” is fresh again.`,'ok','Chiselled')}
    if(op==='bury'&&tk){d.tasks=d.tasks.filter(x=>x!==tk);toast(`Buried “${tk.text}”. It had a good run.`,'info')}
    if(op==='add'||op==='addbtn'){const inp=op==='add'?t:t.parentNode.querySelector('input');const v=(inp&&inp.value||'').trim();if(v){d.tasks.unshift({id:uid('t'),text:v.slice(0,120),done:false,created:Date.now()});inp.value=''}return 'refocus'}}};

/* ---- Energy battery ---- */
function energyInsight(logs){const by={};logs.forEach(l=>{const h=new Date(l.t).getHours();(by[h]=by[h]||[]).push(l.v)});const avg={};Object.keys(by).forEach(h=>{if(by[h].length>=2)avg[h]=by[h].reduce((a,b)=>a+b,0)/by[h].length});let best=null;Object.keys(avg).forEach(h=>{if(best==null||avg[h]>avg[best])best=+h});return {avg,best:logs.length>=8?best:null}}
const h12=h=>`${h%12||12} ${h<12?'AM':'PM'}`;
COMP.battery={name:'Energy battery',icon:'battery',cat:'Signature',d:[324,138],fs:13.5,p:{},props:[],
  r:(w,el,c)=>{const d=wData(w);const logs=d.logs=d.logs||[];const last=logs[logs.length-1];const fresh=last&&Date.now()-last.t<6*36e5;const v=fresh?last.v:0;const ins=energyInsight(logs);const ago=last?Math.round((Date.now()-last.t)/6e4):null;
    const cells=[1,2,3,4,5].map(i=>`<${tg(c)} class="bt-c${i<=v?' on':''}${v&&v<=2?' low':''}" ${A(c,'c:log',`data-v="${i}" aria-label="Energy ${i} of 5"`)}></${tg(c)}>`).join('');
    const bars=[];for(let h=7;h<=22;h++){const a=ins.avg[h];bars.push(`<i class="${h===ins.best?'b':''}" style="height:${a?Math.max(10,a/5*100):6}%" title="${h12(h)}${a?': '+a.toFixed(1):''}"></i>`)}
    return `<div class="bt"><div class="bt-h"><b>Energy</b><span>${fresh?(ago<60?`Checked in ${Math.max(1,ago)} min ago`:`Checked in ${Math.round(ago/60)} h ago`):(c.live?'Tap a cell to check in':'Not checked in yet')}</span></div><div class="bt-body"><div class="bt-cells">${cells}</div><i class="bt-cap"></i></div><div class="bt-f"><div class="bt-ins">${ins.best!=null?`<span>Best focus hour</span><b>${h12(ins.best)}</b>`:`<span>${logs.length}/8 check-ins</span><b>until your best hour</b>`}</div><div class="bt-bars" aria-hidden="true">${bars.join('')}</div></div></div>`},
  act:(w,el,op,t)=>{if(op==='log'){const d=wData(w);d.logs=d.logs||[];const v=+t.dataset.v;const last=d.logs[d.logs.length-1];if(last&&Date.now()-last.t<15*6e4)last.v=v;else d.logs.push({t:Date.now(),v});if(d.logs.length>400)d.logs.splice(0,d.logs.length-400);d.vars.energy=v}}};

/* ---- Life in months ---- */
COMP.months={name:'Life in months',icon:'dots',cat:'Signature',d:[320,250],fs:12.5,p:{birth:'1995-06',years:80},props:[['birth','Born (YYYY-MM)','text'],['years','Years to show','number']],
  r:(w,el)=>{const m=/^(\d{4})-(\d{1,2})/.exec(el.p.birth||'');const yrs=clamp(Math.round(+el.p.years||80),10,120);const total=yrs*12,cols=40,rows=Math.ceil(total/cols);let lived=0;if(m){const n=new Date();lived=clamp((n.getFullYear()-(+m[1]))*12+(n.getMonth()+1-(+m[2])),0,total)}const full=Math.floor(lived/cols),part=lived%cols;
    return `<div class="mo"><div class="mo-g" style="--c:${cols};--r:${rows}">${full?`<i class="mo-a" style="height:${(full/rows*100).toFixed(3)}%;--r2:${full}"></i>`:''}${part?`<i class="mo-p" style="top:${(full/rows*100).toFixed(3)}%;height:${(100/rows).toFixed(3)}%;width:${(part/cols*100).toFixed(3)}%;--c2:${part}"></i>`:''}${lived<total?`<b class="mo-now" style="left:${((part+.5)/cols*100).toFixed(3)}%;top:${((full+.5)/rows*100).toFixed(3)}%"></b>`:''}</div><div class="mo-f"><span>Month ${lived.toLocaleString()} of ${total.toLocaleString()}</span><span>${m?Math.round(lived/total*100)+'% lived':'Set your birth month'}</span></div></div>`}};

/* ---- Meeting cost meter ---- */
function meterOf(w,el){const d=wData(w);d.meters=d.meters||{};return d.meters[el.id]=d.meters[el.id]||{run:false,start:0,acc:0,people:null}}
function meterVals(w,el){const m=meterOf(w,el);const ms=m.acc+(m.run?Date.now()-m.start:0);const ppl=m.people??(+el.p.people||1);const cost=ms/36e5*ppl*(+el.p.rate||0);return {m,ms,ppl,cost}}
const money=(cur,v)=>`${cur}${v.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
const mmss=ms=>{const s=Math.floor(ms/1000);return `${Math.floor(s/3600)?Math.floor(s/3600)+':':''}${pad2(Math.floor(s%3600/60))}:${pad2(s%60)}`};
COMP.meeting={name:'Meeting cost meter',icon:'coins',cat:'Signature',d:[324,138],fs:14,p:{people:6,rate:85,cur:'$'},props:[['people','People in the room','number'],['rate','Average cost per person per hour','number'],['cur','Currency symbol','text']],
  r:(w,el,c)=>{const v=meterVals(w,el);const cur=String(el.p.cur||'$').slice(0,4);return `<div class="mt" data-dyn="1"><div class="mt-top"><span>This meeting has cost</span><span class="mt-st${v.m.run?' on':''}">${v.m.run?'Live':'Paused'}</span></div><div class="mt-big">${esc(money(cur,v.cost))}</div><div class="mt-sub"><span class="mt-ppl">${c.live?`<button data-a="c:pm" aria-label="One fewer person">${ic('minus',12)}</button>`:''}<b>${v.ppl}</b> people${c.live?`<button data-a="c:pp" aria-label="One more person">${ic('plus',12)}</button>`:''}</span><span class="mt-t">${mmss(v.ms)}</span><span class="mt-cmp">≈ ${Math.floor(v.cost/4.5)} coffees</span></div><div class="mt-c"><${tg(c)} class="go" ${A(c,'c:toggle')}>${ic(v.m.run?'pause':'play',13)}${v.m.run?'Pause':'Start'}</${tg(c)}><${tg(c)} ${A(c,'c:reset','aria-label="Reset meter"')}>${ic('reset',13)}</${tg(c)}></div></div>`},
  dyn:(w,el,n)=>{const v=meterVals(w,el);const cur=String(el.p.cur||'$').slice(0,4);const b=n.querySelector('.mt-big');const t1=money(cur,v.cost);if(b&&b.textContent!==t1)b.textContent=t1;const t=n.querySelector('.mt-t');if(t)t.textContent=mmss(v.ms);const cm=n.querySelector('.mt-cmp');if(cm)cm.textContent=`≈ ${Math.floor(v.cost/4.5)} coffees`},
  act:(w,el,op)=>{const m=meterOf(w,el);const p0=m.people??(+el.p.people||1);if(op==='toggle'){if(m.run){m.acc+=Date.now()-m.start;m.run=false}else{m.start=Date.now();m.run=true}}if(op==='reset'){m.run=false;m.acc=0;m.start=0}if(op==='pp')m.people=Math.min(200,p0+1);if(op==='pm')m.people=Math.max(1,p0-1)}};

/* ---- Breathing orb ---- */
const BREATH={'478':{len:19,ph:[[4,'Breathe in'],[7,'Hold'],[8,'Breathe out']],lbl:'4 · 7 · 8'},box:{len:16,ph:[[4,'Breathe in'],[4,'Hold'],[4,'Breathe out'],[4,'Hold']],lbl:'Box 4 · 4 · 4 · 4'},calm:{len:10,ph:[[5,'Breathe in'],[5,'Breathe out']],lbl:'Calm 5 · 5'}};
function breathPhase(p){const B=BREATH[p]||BREATH['478'];let t=(Date.now()/1000)%B.len;for(const [d,l] of B.ph){if(t<d)return [l,Math.ceil(d-t)];t-=d}return [B.ph[0][1],B.ph[0][0]]}
COMP.orb={name:'Breathing orb',icon:'orb',cat:'Signature',d:[150,150],fs:13,p:{pattern:'478'},props:[['pattern','Rhythm','select:478,box,calm']],
  r:(w,el)=>{const p=BREATH[el.p.pattern]?el.p.pattern:'478';const B=BREATH[p];const [l,s]=breathPhase(p);return `<div class="orb" data-dyn="1"><div class="orb-b orb-${p}" style="animation-delay:-${(Date.now()%(B.len*1000))}ms"></div><div class="orb-l"><b>${l}</b><span>${s}</span></div><div class="orb-p">${B.lbl}</div></div>`},
  dyn:(w,el,n)=>{const [l,s]=breathPhase(el.p.pattern);const b=n.querySelector('.orb-l b'),c=n.querySelector('.orb-l span');if(b&&b.textContent!==l)b.textContent=l;if(c&&c.textContent!==String(s))c.textContent=s}};

/* ---- Desk plant ---- */
function plantOf(w){const d=wData(w);return d.plant=d.plant||{streak:0,last:'',total:0,t:0}}
function plantState(w){const p=plantOf(w);const today=dkey(),y=dkey(new Date(Date.now()-864e5));const wilted=!!p.last&&p.last!==today&&p.last!==y;return {p,today,watered:p.last===today,wilted,stage:wilted?Math.max(1,Math.min(7,p.streak)):Math.min(7,p.streak)}}
COMP.plant={name:'Desk plant',icon:'sprout',cat:'Signature',d:[150,154],fs:12.5,p:{},props:[],
  r:(w,el,c)=>{const s=plantState(w);const n=s.stage;const top=86-10-n*8.5;let leaves='';for(let i=0;i<n;i++){const y=80-10-i*8.5,L=i%2===0;leaves+=`<path class="pl-leaf" style="--d:${i*60}ms" d="${L?`M50 ${y} C40 ${y-2} 32 ${y-9} 30 ${y-15} C38 ${y-14} 47 ${y-9} 50 ${y}`:`M50 ${y} C60 ${y-2} 68 ${y-9} 70 ${y-15} C62 ${y-14} 53 ${y-9} 50 ${y}`}" transform-origin="50 ${y}"/>`}
    const drink=Date.now()-s.p.t<1600;
    return `<div class="pl${s.wilted?' wilt':''}${drink?' drink':''}"><svg viewBox="0 0 100 118" class="pl-svg" aria-hidden="true"><ellipse cx="50" cy="112" rx="26" ry="3.5" fill="currentColor" opacity=".08"/>${drink?'<g class="pl-drops"><circle cx="44" cy="14" r="2.4"/><circle cx="52" cy="6" r="2.4"/><circle cx="58" cy="16" r="2.4"/></g>':''}<path class="pl-stem" d="M50 88 C49 ${(88+top)/2+4} 51 ${(88+top)/2-4} 50 ${top}"/>${leaves}${n===0?'<path class="pl-leaf" d="M50 84 C45 83 42 79 42 75 C47 76 50 79 50 84"/>':''}<path class="pl-pot" d="M30 86 H70 L65 110 Q64 113 61 113 H39 Q36 113 35 110 Z"/><rect class="pl-rim" x="27" y="83" width="46" height="8" rx="3"/></svg><div class="pl-f"><span>${s.wilted?'Thirsty':s.p.streak?`Day ${s.p.streak}`:'New sprout'}</span>${c.live?`<button data-a="c:water" ${s.watered?'aria-disabled="true"':''}>${ic('droplet',12)}${s.watered?'Done':'Water'}</button>`:`<span class="pl-w">${ic('droplet',12)}</span>`}</div></div>`},
  act:(w,el,op)=>{if(op!=='water')return;const s=plantState(w);if(s.watered){toast('Already watered today. Come back tomorrow.','info');return}const y=dkey(new Date(Date.now()-864e5));s.p.streak=s.p.last===y?s.p.streak+1:1;s.p.last=s.today;s.p.total++;s.p.t=Date.now();if(s.p.streak===7)toast('A full week. Your plant is thriving.','ok','7-day streak')}};

/* ---- Real sky window (offline solar maths) ---- */
const RAD=Math.PI/180;
function sunAlt(date,lat,lng){const d=date.valueOf()/864e5-.5+2440588-2451545;const M=RAD*(357.5291+.98560028*d);const C=RAD*(1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M));const L=M+C+RAD*102.9372+Math.PI;const e=RAD*23.4397;const dec=Math.asin(Math.sin(e)*Math.sin(L));const ra=Math.atan2(Math.sin(L)*Math.cos(e),Math.cos(L));const H=RAD*(280.16+360.9856235*d)-RAD*-lng-ra;const phi=RAD*lat;return Math.asin(Math.sin(phi)*Math.sin(dec)+Math.cos(phi)*Math.cos(dec)*Math.cos(H))/RAD}
const SKYC={};
function sunTimes(lat,lng){const k=dkey()+lat+','+lng;if(SKYC[k])return SKYC[k];const b=new Date();b.setHours(0,0,0,0);let rise=null,set=null,prev=sunAlt(b,lat,lng),peak=-90;for(let m=5;m<=1440;m+=5){const t=new Date(b.valueOf()+m*6e4);const a=sunAlt(t,lat,lng);peak=Math.max(peak,a);if(prev<-.833&&a>=-.833&&rise==null)rise=m-5+5*(-.833-prev)/(a-prev);if(prev>=-.833&&a<-.833&&set==null)set=m-5+5*(prev+.833)/(prev-a);prev=a}return SKYC[k]={rise,set,peak:Math.max(peak,1)}}
function skyState(el){const lat=+el.p.lat||0,lng=+el.p.lon||0;const n=new Date();const a=sunAlt(n,lat,lng);const T=sunTimes(lat,lng);const mins=n.getHours()*60+n.getMinutes();
  let g,phase;if(a>20){g=['#2F7FF0','#9CCBFF'];phase='day'}else if(a>6){g=['#5C9BF0','#D9EAFF'];phase='soft'}else if(a>-4){g=['#4C63B6','#F5A86B'];phase='golden'}else if(a>-12){g=['#1E2659','#8D5D8F'];phase='twilight'}else{g=['#070B1F','#1A2450'];phase='night'}
  const fx=T.rise!=null&&T.set!=null?clamp((mins-T.rise)/(T.set-T.rise),0,1):.5;const up=a>-2;
  let status;if(T.rise==null||T.set==null)status=a>0?'Midnight sun':'Polar night';else if(mins<T.rise)status=`Sunrise in ${fmtDur(T.rise-mins)}`;else if(mins<T.set){const left=T.set-mins;status=left<90?`Golden hour · sunset ${hhmm(T.set)}`:`Sunset in ${fmtDur(left)}`}else status=`Night · sunrise ${hhmm(T.rise)}`;
  return {a,g,phase,fx,up,status,T}}
COMP.sky={name:'Real sky window',icon:'sky',cat:'Signature',d:[360,170],fs:14,p:{place:'Lisbon',lat:38.72,lon:-9.14},props:[['place','Place name','text'],['lat','Latitude','number'],['lon','Longitude','number']],
  r:(w,el)=>{const s=skyState(el);return `<div class="sky ph-${s.phase}" data-dyn="1" style="--s1:${s.g[0]};--s2:${s.g[1]}"><i class="sky-stars"></i><b class="sky-sun${s.up?'':' moon'}" style="left:${s.up?(8+s.fx*84).toFixed(2):84}%;top:${s.up?(78-clamp(s.a/Math.max(s.T.peak,10),0,1)*60).toFixed(2):22}%"></b><i class="sky-h1"></i><i class="sky-h2"></i><div class="sky-t"><b>${esc(el.p.place||'Here')}</b><span>${esc(s.status)}</span></div></div>`},
  dyn:(w,el,n)=>{const s=skyState(el);n.style.setProperty('--s1',s.g[0]);n.style.setProperty('--s2',s.g[1]);n.className='sky ph-'+s.phase;const sun=n.querySelector('.sky-sun');if(sun){sun.classList.toggle('moon',!s.up);sun.style.left=(s.up?8+s.fx*84:84).toFixed(2)+'%';sun.style.top=(s.up?(78-clamp(s.a/Math.max(s.T.peak,10),0,1)*60):22).toFixed(2)+'%'}const st=n.querySelector('.sky-t span');if(st&&st.textContent!==s.status)st.textContent=s.status}};

/* ---- Time capsule ---- */
function capOf(w){const d=wData(w);return d.cap=d.cap||{text:'',until:'',sealed:false,at:0,opened:false,draft:'',draftUntil:''}}
const ENV=`<svg viewBox="0 0 96 70" class="cap-env" aria-hidden="true"><rect x="3" y="8" width="90" height="58" rx="7" class="e1"/><path d="M5 12 L48 42 L91 12" class="e2"/><path d="M5 64 L38 36 M91 64 L58 36" class="e3"/><circle cx="48" cy="42" r="10" class="e4"/><path d="M48 36.5l1.3 3.4 3.6.3-2.8 2.3.9 3.5-3-1.9-3 1.9.9-3.5-2.8-2.3 3.6-.3z" class="e5"/></svg>`;
COMP.capsule={name:'Time capsule',icon:'capsule',cat:'Signature',d:[324,138],fs:13.5,p:{},props:[],
  r:(w,el,c)=>{const k=capOf(w);
    if(!k.sealed){const min=dkey(new Date(Date.now()+864e5));return `<div class="cap"><div class="cap-h"><b>Time capsule</b><span>Write to your future self</span></div>${c.live?`<textarea class="fld cap-ta" data-a="cin:draft" placeholder="Dear future me…" aria-label="Your note" maxlength="2000">${esc(k.draft)}</textarea><div class="cap-row"><label>Open on <input type="date" data-a="cin:until" min="${min}" value="${esc(k.draftUntil||'')}" aria-label="Opening date"></label><button class="cap-go" data-a="c:seal">${ic('lock',13)}Seal it</button></div>`:`<div class="fld ph cap-ta">Dear future me…</div><div class="cap-row"><span class="mut2">Pick a date</span><span class="cap-go">${ic('lock',13)}Seal it</span></div>`}</div>`}
    const left=daysUntil(k.until);
    if(k.opened)return `<div class="cap"><div class="cap-h"><b>From ${fmtDate(dkey(new Date(k.at)))}</b><span>Opened</span></div><div class="cap-letter">${esc(k.text)}</div>${c.live?`<div class="cap-row"><span></span><button class="cap-ghost" data-a="c:new">${ic('pen',13)}Write another</button></div>`:''}</div>`;
    if(left<=0)return `<div class="cap sealed ready">${ENV}<div class="cap-i"><span>Sealed ${fmtDate(dkey(new Date(k.at)))}</span><b>Ready to open</b>${c.live?`<button class="cap-go" data-a="c:open">${ic('sparkles',13)}Open it</button>`:''}</div></div>`;
    return `<div class="cap sealed">${ENV}<div class="cap-i"><span>Sealed ${fmtDate(dkey(new Date(k.at)))}</span><b>Opens in ${left} day${left>1?'s':''}</b><small>${fmtDate(k.until)}</small>${c.live?`<button class="cap-ghost" data-a="c:new">Start a new one</button>`:''}</div></div>`},
  act:(w,el,op,t)=>{const k=capOf(w);
    if(op==='set:draft'){k.draft=t.value.slice(0,2000);return 'quiet'}if(op==='set:until'){k.draftUntil=t.value;return 'quiet'}
    if(op==='seal'){if(!k.draft.trim()){toast('Write something first.','info');return}if(!k.draftUntil||daysUntil(k.draftUntil)<1){toast('Pick an opening date from tomorrow onwards.','info');return}Object.assign(k,{text:k.draft.trim(),until:k.draftUntil,sealed:true,at:Date.now(),opened:false,draft:'',draftUntil:''});toast(`Sealed until ${fmtDate(k.until)}. No peeking.`,'ok','Capsule sealed')}
    if(op==='open'){if(daysUntil(k.until)>0){toast('Still sealed.','info');return}k.opened=true}
    if(op==='new'){const reset=()=>{Object.assign(k,{text:'',until:'',sealed:false,opened:false,at:0});commitData(w)};if(k.sealed&&!k.opened){confirmBox({title:'Discard the sealed capsule?',body:'Its note is deleted without being opened. This cannot be undone.',ok:'Discard',danger:true}).then(ok=>{if(ok)reset()});return 'quiet'}reset()}}};

/* ---- One thing ---- */
COMP.onething={name:'One thing',icon:'one',cat:'Signature',d:[324,138],fs:14,p:{},props:[],
  r:(w,el,c)=>{const d=wData(w);const open=d.tasks.filter(t=>!t.done);const t=open[0];const add=c.live?`<input class="ot-in" data-a="ci:add" placeholder="Add to the queue" aria-label="Add a task to the queue" maxlength="120">`:'';
    if(!t)return `<div class="ot"><span class="ot-k">Your one thing</span><div class="ot-t done">All clear. Nothing waiting.</div><div class="ot-f"><span class="ot-n">Enjoy it</span>${add}</div></div>`;
    return `<div class="ot"><span class="ot-k">Your one thing</span><div class="ot-t">${esc(t.text)}</div><div class="ot-f"><${tg(c)} class="ot-done" ${A(c,'c:done',`data-t="${esc(t.id)}"`)}>${ic('check',14)}Done</${tg(c)}><${tg(c)} class="ot-later" ${A(c,'c:later',`data-t="${esc(t.id)}"`)}>Later</${tg(c)}><span class="ot-n">${open.length>1?`${open.length-1} more, hidden on purpose`:'Last one'}</span>${add}</div></div>`},
  act:(w,el,op,t)=>{const d=wData(w);const tk=d.tasks.find(x=>x.id===(t&&t.dataset.t));if(op==='done'&&tk){tk.done=true;fire(w,el,'complete',{task:tk.text})}if(op==='later'&&tk){d.tasks=d.tasks.filter(x=>x!==tk);d.tasks.push(tk)}if(op==='add'){const v=t.value.trim();if(v){d.tasks.push({id:uid('t'),text:v.slice(0,120),done:false,created:Date.now()});t.value='';toast('Added to the end of the queue.','ok')}return 'refocus'}}};

/* ---- Mood forecast ---- */
const MOODS=[['sun','Sunny'],['partly','Partly cloudy'],['cloud','Cloudy'],['rain','Rainy'],['storm','Stormy']];
function moodSummary(m){const days=[];for(let i=0;i<7;i++){const k=dkey(new Date(Date.now()-i*864e5));if(m[k]!=null)days.push(m[k])}const avg=days.length?days.reduce((a,b)=>a+b,0)/days.length:null;const fc=avg==null?'No forecast yet':['Mostly sunny','Sunny spells','Overcast','Showers likely','Stormy week'][Math.round(avg)];
  const wd={};Object.entries(m).forEach(([k,v])=>{const d=new Date(k+'T12:00').getDay();(wd[d]=wd[d]||[]).push(v)});const all=Object.values(m);const mean=all.length?all.reduce((a,b)=>a+b,0)/all.length:0;let worst=null;Object.entries(wd).forEach(([d,v])=>{if(v.length>=2){const a=v.reduce((x,y)=>x+y,0)/v.length;if(a-mean>=.7&&(worst==null||a>worst[1]))worst=[+d,a]}});
  return {fc,pattern:worst?`Clouds tend to gather on ${WDAYS[worst[0]]}s`:''}}
COMP.mood={name:'Mood forecast',icon:'partly',cat:'Signature',d:[324,138],fs:13,p:{},props:[],
  r:(w,el,c)=>{const d=wData(w);const m=d.moods=d.moods||{};const today=dkey();const sel=m[today];const S0=moodSummary(m);let strip='';for(let i=27;i>=0;i--){const k=dkey(new Date(Date.now()-i*864e5));const v=m[k];strip+=`<i class="${i===0?'t':''}" title="${k}${v!=null?': '+MOODS[v][1]:''}">${v!=null?ic(MOODS[v][0],12):'<s></s>'}</i>`}
    return `<div class="md"><div class="md-h"><b>${esc(S0.fc)}</b><span>${esc(S0.pattern||'Log the weather inside, once a day')}</span></div><div class="md-s">${strip}</div><div class="md-p"><span>Today</span>${MOODS.map(([i,l],k)=>`<${tg(c)} class="md-b${sel===k?' on':''}" ${A(c,'c:m',`data-v="${k}" aria-pressed="${sel===k}" aria-label="${l}"`)} title="${l}">${ic(i,17)}</${tg(c)}>`).join('')}</div></div>`},
  act:(w,el,op,t)=>{if(op==='m'){const d=wData(w);d.moods=d.moods||{};const v=+t.dataset.v;const k=dkey();if(d.moods[k]===v)delete d.moods[k];else d.moods[k]=v}}};

/* ---- Rubber duck ---- */
const DUCKQ=['What did you expect to happen?','And what actually happened instead?','What changed since it last worked?','Can you make it smaller? The tiniest case that still breaks.','What have you already ruled out?','If you had to guess, where is it hiding?','What would you tell a friend with this problem?','Say the very next step out loud. Just one.'];
function duckReply(txt,i){const s=txt.toLowerCase();if(/(fixed|solved|got it|works now|thank)/.test(s))return 'Quack. You knew it all along.';if(/(error|exception|crash|undefined|null|bug)/.test(s))return 'What does the message say, word for word?';if(/(slow|lag|perf|freez)/.test(s))return 'Where does the time actually go? Have you measured it?';if(/(stuck|confus|don.?t know|no idea|lost)/.test(s))return 'Which part do you understand for sure? Start there.';if(/(design|layout|ui|ugly|look)/.test(s))return 'What should someone notice first? Is it the first thing they see?';return DUCKQ[i%DUCKQ.length]}
COMP.duck={name:'Rubber duck',icon:'duck',cat:'Signature',d:[324,138],fs:13.5,p:{},props:[],
  r:(w,el,c)=>{const d=wData(w);const k=d.duck=d.duck||{i:0,lines:[]};const lastD=[...k.lines].reverse().find(l=>l.who==='d');const lastY=[...k.lines].reverse().find(l=>l.who==='y');const fresh=lastD&&Date.now()-lastD.t<1500;
    return `<div class="dk"><div class="dk-duck${fresh?' quack':''}"><svg viewBox="0 0 80 70" aria-hidden="true"><ellipse cx="40" cy="64" rx="26" ry="3" fill="currentColor" opacity=".08"/><path d="M14 40c0 13 11 21 27 21s25-7 25-19c-5 3-12 3-17 0-4-2-6-5-11-5H20c-4 0-6 1-6 3z" fill="#FFD43B"/><path d="M18 44c4 6 12 9 22 9" stroke="#E5B400" stroke-width="2" fill="none" stroke-linecap="round"/><circle cx="34" cy="26" r="14" fill="#FFD43B"/><path d="M46 27c5-1 9 0 12 2-3 3-8 4-12 3z" fill="#FF8A3D"/><circle cx="37" cy="22" r="2.4" fill="#1D1D1F"/><circle cx="37.8" cy="21.2" r=".8" fill="#fff"/></svg></div><div class="dk-r"><div class="dk-b">${esc(lastD?lastD.x:'Hi. What are you stuck on?')}</div><div class="dk-y">${lastY?'You: '+esc(lastY.x):'Explain it out loud. I only quack.'}</div>${c.live?`<input class="dk-in" data-a="ci:say" placeholder="Tell the duck…" aria-label="Tell the duck what is wrong" maxlength="300">`:'<div class="dk-in ph">Tell the duck…</div>'}</div></div>`},
  act:(w,el,op,t)=>{if(op!=='say')return;const v=t.value.trim();if(!v)return 'refocus';const d=wData(w);const k=d.duck=d.duck||{i:0,lines:[]};k.lines.push({who:'y',x:v.slice(0,300),t:Date.now()});k.lines.push({who:'d',x:duckReply(v,k.i++),t:Date.now()});if(k.lines.length>12)k.lines.splice(0,k.lines.length-12);t.value='';return 'refocus'}};


COMP.candle.about='Burns down through your workday; upcoming meetings show as wax drips';
COMP.fossil.about='Tasks visibly age: dusty, cracking, then stone. Chisel or bury fossils';
COMP.battery.about='Tap a cell to log energy; finds your best focus hour from your history';
COMP.months.about='Lights one dot per month lived; the current month pulses';
COMP.meeting.about='Start, pause and reset a live cost meter; change headcount on the fly';
COMP.orb.about='Grows and shrinks to a breathing rhythm with a live countdown';
COMP.plant.about='Water once a day to grow a leaf; it droops if you skip a day';
COMP.sky.about='Live sky colour, sun and moon for any place, calculated offline';
COMP.capsule.about='Write a note, seal it until a date, open it when the day comes';
COMP.onething.about='Shows only the front of your queue; Done reveals the next';
COMP.mood.about='Log today as weather; spots weekday patterns across the month';
COMP.duck.about='Type what you’re stuck on; the duck replies with the right question';
Object.assign(TRIG_BY_TYPE,{candle:[],fossil:['complete','change'],battery:['change'],months:[],meeting:['change'],orb:[],plant:['change'],sky:[],capsule:['change'],onething:['complete','change'],mood:['change'],duck:['change']});
const SIG_INTER=['fossil','battery','meeting','plant','capsule','onething','mood','duck'];

/* ---- templates ---- */
const ago_=(d)=>Date.now()-d*864e5;
TPL.unshift(
 {id:'candle',sig:1,name:'Burning candle',cat:'Productivity',base:'m',preset:'midnight',desc:'Your workday as a candle that burns down from start to finish. Meetings show as wax drips, so you can see how much flame is left.',els:[E('candle',22,18,316,134,{start:'09:00',end:'18:00',events:'11:00 Standup, 14:00 Design review, 16:30 1:1 with Sam'})]},
 {id:'fossil',sig:1,name:'Fossil to-do',cat:'Productivity',base:'l',preset:'paper',desc:'Tasks age as you ignore them: dusty after a day, cracking after three, stone after a week. Chisel a fossil back to life or bury it.',els:[E('heading',20,18,240,30,{text:'Fossil to-do'},{fs:22}),E('icon',316,20,24,24,{icon:'fossil'}),E('fossil',12,56,336,292,{days:7,add:true})],dataFn:()=>({tasks:[['Call grandma',.04],['Reply to the landlord',.3],['Renew passport',2.2],['Tidy the Figma file',4.4],['Learn the guitar intro',9.5]].map(([text,a])=>({id:uid('t'),text,done:false,created:ago_(a)}))})},
 {id:'battery',sig:1,name:'Energy battery',cat:'Personal',base:'m',preset:'soft',desc:'Tap a cell to log your energy a few times a day. After a week it finds your best focus hour from your own history.',els:[E('battery',18,16,324,138)],dataFn:()=>{const logs=[];for(let dd=13;dd>=1;dd--){[[9,4],[11,5],[15,2],[19,3]].forEach(([h,v],i)=>{if((dd+i)%4===0)return;const t=new Date(Date.now()-dd*864e5);t.setHours(h,15*((dd+i)%3),0,0);logs.push({t:t.valueOf(),v:clamp(v+((dd*7+i)%3)-1,1,5)})})}return {logs}}},
 {id:'months',sig:1,name:'Life in months',cat:'Lifestyle',base:'l',preset:'mono',desc:'Every dot is one month of an 80-year life. The lit ones are behind you; the pulsing one is now.',els:[E('heading',20,18,260,30,{text:'Life in months'},{fs:21}),E('text',20,48,320,20,{text:'One dot per month. Make this one count.'},{fs:12.5,color:'muted'}),E('months',20,80,320,262,{birth:'1995-06',years:80})]},
 {id:'meeting',sig:1,name:'Meeting cost meter',cat:'Productivity',base:'m',preset:'brutal',desc:'Set the headcount and an hourly rate, press start, and watch the money tick up. Funny, and it quietly shortens meetings.',els:[E('meeting',18,16,324,138,{people:6,rate:85,cur:'$'})]},
 {id:'orb',sig:1,name:'Breathing orb',cat:'Personal',base:'s',preset:'soft',desc:'A soft orb that grows and shrinks to a 4-7-8, box or calm breathing rhythm. Follow it for a minute.',els:[E('orb',8,8,154,154,{pattern:'478'})]},
 {id:'plant',sig:1,name:'Desk plant',cat:'Lifestyle',base:'s',preset:'paper',desc:'Water it once a day and it grows a leaf. Miss a day and it droops until you come back.',els:[E('plant',10,6,150,158)],dataFn:()=>({plant:{streak:4,last:dkey(new Date(Date.now()-864e5)),total:9,t:0}})},
 {id:'sky',sig:1,name:'Real sky window',cat:'Lifestyle',base:'m',preset:'soft',custom:{bw:0,shadow:'lifted'},desc:'The sky colour and sun position for a place you choose, worked out offline from the time and its coordinates.',els:[E('sky',0,0,360,170,{place:'Lisbon',lat:38.72,lon:-9.14},{r:22})]},
 {id:'capsule',sig:1,name:'Time capsule',cat:'Personal',base:'m',preset:'analog',desc:'Write a note to your future self and seal it until a date. It stays locked until then.',els:[E('capsule',18,16,324,138)],dataFn:()=>({cap:{text:'Dear future me, did you finish the course? Either way, be kind to yourself.',until:dkey(new Date(Date.now()+163*864e5)),sealed:true,at:ago_(12),opened:false,draft:'',draftUntil:''}})},
 {id:'onething',sig:1,name:'One thing',cat:'Productivity',base:'m',preset:'soft',desc:'Shows only the task at the front of your queue. Finish it to reveal the next. The rest stay hidden on purpose.',els:[E('onething',20,16,320,138)],dataFn:()=>({tasks:['Send the Q1 invoice','Book train tickets','Draft the onboarding email'].map((text,i)=>({id:uid('t'),text,done:false,created:ago_(i*.3)}))})},
 {id:'mood',sig:1,name:'Mood forecast',cat:'Personal',base:'m',preset:'glass',desc:'Log your mood as weather, once a day. A month becomes a forecast strip, and patterns jump out.',els:[E('mood',18,14,324,142)],dataFn:()=>{const moods={};const pat=[0,1,0,2,1,0,1,3,0,1,2,0,1,0,4,1,0,1,2,0,0,1,3];pat.forEach((v,i)=>{const d=new Date(Date.now()-(i+1)*864e5);if(i%9===5)return;moods[dkey(d)]=d.getDay()===1?Math.max(v,3):v});return {moods}}},
 {id:'duck',sig:1,name:'Rubber duck',cat:'Creative',base:'m',preset:'soft',desc:'Explain what you are stuck on and the duck asks the question you needed. Scripted, offline and surprisingly effective.',els:[E('duck',16,14,328,142)]}
);

/* ---- styles for the collection (also used in pop-outs and previews) ---- */
$('#wgcss').textContent+=`
.wg .cnd{display:flex;gap:18px;height:100%;align-items:stretch}
.wg .cnd-stick{position:relative;width:54px;flex:none;display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:7px}
.wg .cnd-track{position:absolute;left:0;right:0;top:30px;bottom:7px;pointer-events:none;z-index:2}
.wg .cnd-col{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;transition:height 1.2s cubic-bezier(.22,1,.36,1)}
.wg .cnd-wax{width:34px;flex:1;min-height:4px;border-radius:9px 9px 4px 4px;background:linear-gradient(90deg,#E6DAC2,#FFFDF6 38%,#F6EEDF 70%,#D9CBB0);box-shadow:inset 0 3px 0 rgba(255,255,255,.7),inset 0 -6px 10px rgba(120,90,40,.08)}
.wg .cnd-flame{position:relative;width:18px;height:28px;margin-bottom:2px;flex:none}
.wg .cnd-flame::before{content:'';position:absolute;left:50%;bottom:0;width:14px;height:25px;margin-left:-7px;border-radius:50% 50% 50% 50%/62% 62% 38% 38%;background:radial-gradient(circle at 50% 74%,#FFFBE6 0 20%,#FFD45E 42%,#FF9A2E 74%,rgba(255,120,40,0) 100%);transform-origin:50% 100%;animation:cflick 1.7s ease-in-out infinite alternate}
.wg .cnd-flame::after{content:'';position:absolute;left:50%;bottom:-3px;width:2px;height:7px;margin-left:-1px;border-radius:2px;background:#3B332A}
.wg .cnd-flame i{position:absolute;left:50%;bottom:-8px;width:64px;height:64px;margin-left:-32px;border-radius:50%;background:radial-gradient(circle,rgba(255,196,92,.42),transparent 66%);animation:cglow 2.6s ease-in-out infinite alternate;pointer-events:none}
.wg .cnd-flame.off::before,.wg .cnd-flame.off i{display:none}
@keyframes cflick{0%{transform:scale(1,1) skewX(0)}35%{transform:scale(.93,1.07) skewX(2.5deg)}65%{transform:scale(1.05,.95) skewX(-2deg)}100%{transform:scale(.97,1.04) skewX(1deg)}}
@keyframes cglow{from{opacity:.65;transform:scale(.9)}to{opacity:1;transform:scale(1.08)}}
.wg .cnd-plate{position:absolute;left:3px;right:3px;bottom:0;height:9px;border-radius:6px;background:color-mix(in srgb,var(--w-ink) 20%,transparent)}
.wg .cnd-drip{position:absolute;left:7px;width:8px;height:17px;margin-bottom:-8px;border-radius:4px 4px 8px 8px;background:linear-gradient(90deg,#D9CBAE,#F7EFDF 60%,#E2D4B8);box-shadow:-1px 1px 3px rgba(0,0,0,.25);transition:opacity .6s}
.wg .cnd-drip.gone{opacity:0}
.wg .cnd-info{display:flex;flex-direction:column;justify-content:center;gap:3px;min-width:0}
.wg .cnd-big{font-size:2.4em;font-weight:650;letter-spacing:-.035em;line-height:1}
.wg .cnd-sub{color:var(--w-muted)}
.wg .cnd-next{margin-top:12px;font-size:.86em;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;background:color-mix(in srgb,var(--w-ink) 8%,transparent);align-self:flex-start;max-width:100%;color:var(--w-ink)}
.wg .cnd-next span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.wg .cnd-next .i{color:#FF9A2E}
.wg .fs{display:flex;flex-direction:column;height:100%;gap:6px}
.wg .fs-h{display:flex;align-items:center;gap:6px;padding:0 6px;font-size:.88em;color:var(--w-muted)}
.wg .fs-h span:first-child{margin-right:auto}
.wg .fs-pill{padding:2px 8px;border-radius:99px;background:color-mix(in srgb,var(--w-ink) 8%,transparent);color:var(--w-ink);font-weight:600;font-size:.92em}
.wg .fs-pill.st{background:#C9C3B6;color:#3E3A33}.wg .fs-pill.ok{background:color-mix(in srgb,var(--w-accent) 15%,transparent);color:var(--w-accent)}
.wg .fs-l{list-style:none;margin:0;padding:0;flex:1;overflow:auto;display:flex;flex-direction:column;gap:4px;scrollbar-width:thin}
.wg .fs-r{position:relative;display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:10px;overflow:hidden;transition:background .5s,color .5s,opacity .4s}
.wg .fs-t{flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.wg .fs-age{font-size:.8em;color:var(--w-muted);font-variant-numeric:tabular-nums}
.wg .fs-0{background:color-mix(in srgb,var(--w-ink) 3%,transparent)}
.wg .fs-1{background:radial-gradient(color-mix(in srgb,var(--w-ink) 20%,transparent) .7px,transparent 1px) 0 0/6px 6px,color-mix(in srgb,var(--w-ink) 4%,transparent)}
.wg .fs-1 .fs-t{opacity:.85}
.wg .fs-2{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='36'%3E%3Cpath d='M0 22 L16 17 L25 24 L39 11 L50 18 L66 8 L74 14 M39 11 L42 2 M50 18 L56 30' fill='none' stroke='%23000' stroke-opacity='.22' stroke-width='1'/%3E%3C/svg%3E") right center/140px 36px no-repeat,radial-gradient(color-mix(in srgb,var(--w-ink) 22%,transparent) .7px,transparent 1px) 0 0/5px 5px,color-mix(in srgb,var(--w-ink) 7%,transparent)}
.wg .fs-2 .fs-t{opacity:.72}
.wg .fs-3{background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 40'%3E%3Cpath d='M20 21a2 2 0 1 1 2-2 4 4 0 0 1-4 4 6 6 0 0 1-6-6 8 8 0 0 1 8-8 10 10 0 0 1 10 10 12 12 0 0 1-12 12' fill='none' stroke='%23716A5D' stroke-opacity='.45' stroke-width='1.6' stroke-linecap='round'/%3E%3C/svg%3E") 72% 50%/34px no-repeat,radial-gradient(rgba(0,0,0,.08) 1px,transparent 1.4px) 0 0/7px 7px,linear-gradient(135deg,#DAD5CB,#BEB7AA);color:#4A453D;box-shadow:inset 0 1px 0 rgba(255,255,255,.45),inset 0 -2px 4px rgba(0,0,0,.08)}
.wg .fs-3 .fs-t{font-style:italic;letter-spacing:.01em}
.wg .fs-3 .tk-box{border-color:rgba(74,69,61,.4)}
.wg .fs-b{all:unset;display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:7px;font-size:.82em;font-weight:600;cursor:pointer;background:rgba(255,255,255,.6);color:#3E3A33;position:relative;z-index:1;transition:background .25s}
.wg .fs-b:hover{background:#fff}.wg .fs-b.gh{background:none}.wg .fs-b.gh:hover{background:rgba(255,255,255,.4)}
.wg .fs-r.done{background:none}.wg .fs-r.done .fs-t{text-decoration:line-through;opacity:.45}.wg .fs-r.done .tk-box{background:var(--w-accent);border-color:var(--w-accent)}
.wg .bt{display:flex;flex-direction:column;height:100%;gap:9px}
.wg .bt-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.wg .bt-h b{font-size:1.1em;font-weight:650}.wg .bt-h span{font-size:.86em;color:var(--w-muted);white-space:nowrap}
.wg .bt-body{display:flex;align-items:center;gap:4px;flex:1;min-height:30px}
.wg .bt-cells{flex:1;height:100%;display:flex;gap:5px;padding:5px;border-radius:12px;box-shadow:inset 0 0 0 2px color-mix(in srgb,var(--w-ink) 22%,transparent)}
.wg .bt-c{all:unset;box-sizing:border-box;flex:1;border-radius:7px;background:color-mix(in srgb,var(--w-ink) 7%,transparent);cursor:pointer;transition:background .45s cubic-bezier(.22,1,.36,1),transform .3s cubic-bezier(.22,1,.36,1)}
.wg button.bt-c:hover{background:color-mix(in srgb,var(--w-accent) 25%,transparent)}.wg button.bt-c:active{transform:scale(.94)}
.wg .bt-c.on{background:var(--w-accent)}.wg .bt-c.on.low{background:#F59E0B}
.wg .bt-c.on:nth-child(1){transition-delay:0ms}.wg .bt-c.on:nth-child(2){transition-delay:40ms}.wg .bt-c.on:nth-child(3){transition-delay:80ms}.wg .bt-c.on:nth-child(4){transition-delay:120ms}.wg .bt-c.on:nth-child(5){transition-delay:160ms}
.wg .bt-cap{width:5px;height:40%;border-radius:0 4px 4px 0;background:color-mix(in srgb,var(--w-ink) 22%,transparent);display:block}
.wg .bt-f{display:flex;align-items:flex-end;justify-content:space-between;gap:12px}
.wg .bt-ins{display:flex;flex-direction:column;line-height:1.2}.wg .bt-ins span{font-size:.82em;color:var(--w-muted)}.wg .bt-ins b{font-size:1.15em;font-weight:650}
.wg .bt-bars{display:flex;align-items:flex-end;gap:3px;height:30px;width:52%}
.wg .bt-bars i{flex:1;border-radius:2px;background:color-mix(in srgb,var(--w-ink) 14%,transparent)}.wg .bt-bars i.b{background:var(--w-accent)}
.wg .mo{display:flex;flex-direction:column;height:100%;gap:10px}
.wg .mo-g{position:relative;flex:1;background:radial-gradient(circle,color-mix(in srgb,var(--w-ink) 17%,transparent) 30%,transparent 36%) 0 0/calc(100% / var(--c)) calc(100% / var(--r))}
.wg .mo-a{position:absolute;left:0;top:0;right:0;background:radial-gradient(circle,var(--w-accent) 32%,transparent 38%) 0 0/calc(100% / var(--c)) calc(100% / var(--r2))}
.wg .mo-p{position:absolute;left:0;background:radial-gradient(circle,var(--w-accent) 32%,transparent 38%) 0 0/calc(100% / var(--c2)) 100%}
.wg .mo-now{position:absolute;width:9px;height:9px;margin:-4.5px 0 0 -4.5px;border-radius:50%;background:var(--w-accent);box-shadow:0 0 0 0 var(--w-accent);animation:mopulse 2.2s ease-out infinite}
@keyframes mopulse{0%{box-shadow:0 0 0 0 color-mix(in srgb,var(--w-accent) 60%,transparent)}100%{box-shadow:0 0 0 10px transparent}}
.wg .mo-f{display:flex;justify-content:space-between;font-size:.92em;color:var(--w-muted)}.wg .mo-f span:last-child{color:var(--w-ink);font-weight:600}
.wg .mt{display:flex;flex-direction:column;height:100%;gap:4px}
.wg .mt-top{display:flex;justify-content:space-between;align-items:center;font-size:.9em}
.wg .mt-st{font-size:.8em;font-weight:700;padding:2px 8px;border-radius:99px;background:color-mix(in srgb,var(--w-ink) 9%,transparent)}
.wg .mt-st.on{background:var(--w-accent);color:var(--w-on);animation:mtblink 1.6s ease-in-out infinite}
@keyframes mtblink{50%{opacity:.6}}
.wg .mt-big{font-size:2.5em;font-weight:700;letter-spacing:-.035em;line-height:1.05}
.wg .mt-sub{display:flex;align-items:center;gap:12px;font-size:.86em;color:var(--w-muted);flex-wrap:wrap}
.wg .mt-ppl{display:inline-flex;align-items:center;gap:5px;color:var(--w-ink)}
.wg .mt-ppl button{all:unset;width:20px;height:20px;border-radius:6px;display:grid;place-items:center;cursor:pointer;background:color-mix(in srgb,var(--w-ink) 9%,transparent)}
.wg .mt-c{display:flex;gap:6px;margin-top:auto}
.wg .mt-c>*{all:unset;box-sizing:border-box;height:32px;padding:0 13px;border-radius:9px;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer;background:color-mix(in srgb,var(--w-ink) 8%,transparent)}
.wg .mt-c>.go{background:var(--w-accent);color:var(--w-on)}
.wg .mt-c>button:active{transform:scale(.96)}
.wg .orb{position:relative;width:100%;height:100%;display:grid;place-items:center}
.wg .orb-b{position:absolute;width:82%;aspect-ratio:1;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fff 0,color-mix(in srgb,var(--w-accent) 35%,#fff) 35%,var(--w-accent) 100%);box-shadow:0 0 40px -6px var(--w-accent),inset 0 -10px 24px color-mix(in srgb,var(--w-accent) 70%,#000 0%);transform:scale(.56);will-change:transform}
.wg .orb-478{animation:o478 19s infinite}.wg .orb-box{animation:obox 16s infinite}.wg .orb-calm{animation:ocalm 10s infinite}
@keyframes o478{0%{transform:scale(.56);animation-timing-function:cubic-bezier(.45,0,.55,1)}21.05%{transform:scale(1)}57.9%{transform:scale(1);animation-timing-function:cubic-bezier(.45,0,.55,1)}100%{transform:scale(.56)}}
@keyframes obox{0%{transform:scale(.56);animation-timing-function:cubic-bezier(.45,0,.55,1)}25%{transform:scale(1)}50%{transform:scale(1);animation-timing-function:cubic-bezier(.45,0,.55,1)}75%{transform:scale(.56)}100%{transform:scale(.56)}}
@keyframes ocalm{0%{transform:scale(.56);animation-timing-function:cubic-bezier(.45,0,.55,1)}50%{transform:scale(1);animation-timing-function:cubic-bezier(.45,0,.55,1)}100%{transform:scale(.56)}}
.wg .orb-l{position:relative;display:flex;flex-direction:column;align-items:center;color:#fff;text-shadow:0 1px 8px rgba(0,0,0,.25);line-height:1.15}.wg .orb-l b{font-weight:650}.wg .orb-l span{font-size:1.6em;font-weight:300;font-variant-numeric:tabular-nums}
.wg .orb-p{position:absolute;bottom:2px;font-size:.78em;color:var(--w-muted)}
.wg .pl{display:flex;flex-direction:column;height:100%;align-items:center}
.wg .pl-svg{flex:1;width:100%;min-height:0;overflow:visible}
.wg .pl-pot{fill:var(--w-accent)}.wg .pl-rim{fill:color-mix(in srgb,var(--w-accent) 82%,#000)}
.wg .pl-stem{stroke:#3E9B62;stroke-width:2.6;fill:none;stroke-linecap:round;transition:all 1s cubic-bezier(.22,1,.36,1)}
.wg .pl-leaf{fill:#4CB377;transform-box:view-box;animation:leafin .9s cubic-bezier(.22,1,.36,1) both;animation-delay:var(--d,0ms);transition:transform 1.2s cubic-bezier(.22,1,.36,1),fill 1s}
.wg .pl-leaf:nth-of-type(even){fill:#3FA56A}
@keyframes leafin{from{transform:scale(.2);opacity:0}}
.wg .pl.wilt .pl-leaf{fill:#9DA36A;transform:rotate(28deg)}.wg .pl.wilt .pl-leaf:nth-of-type(even){transform:rotate(-28deg)}.wg .pl.wilt .pl-stem{stroke:#8C9257}
.wg .pl-drops circle{fill:#5AB8F0;animation:drip .9s cubic-bezier(.55,0,1,.45) forwards}.wg .pl-drops circle:nth-child(2){animation-delay:.15s}.wg .pl-drops circle:nth-child(3){animation-delay:.3s}
@keyframes drip{to{transform:translateY(62px);opacity:0}}
.wg .pl-f{display:flex;align-items:center;justify-content:space-between;width:100%;gap:6px;font-size:.92em;font-weight:600}
.wg .pl-f button,.wg .pl-w{all:unset;display:inline-flex;align-items:center;gap:4px;padding:4px 10px;border-radius:99px;background:var(--w-accent);color:var(--w-on);font-size:.92em;font-weight:600;cursor:pointer}
.wg .pl-f button[aria-disabled=true]{background:color-mix(in srgb,var(--w-ink) 9%,transparent);color:var(--w-muted)}
.wg .sky{position:relative;width:100%;height:100%;overflow:hidden;border-radius:inherit;background:linear-gradient(180deg,var(--s1),var(--s2));transition:--s1 2s,--s2 2s}
.wg .sky-stars{position:absolute;inset:0;opacity:0;transition:opacity 2s;background:radial-gradient(1px 1px at 12% 20%,#fff,transparent),radial-gradient(1px 1px at 28% 42%,#fff,transparent),radial-gradient(1.2px 1.2px at 46% 14%,#fff,transparent),radial-gradient(1px 1px at 63% 33%,#fff,transparent),radial-gradient(1.4px 1.4px at 78% 12%,#fff,transparent),radial-gradient(1px 1px at 88% 38%,#fff,transparent),radial-gradient(1px 1px at 36% 26%,#fff,transparent),radial-gradient(1px 1px at 70% 50%,#fff,transparent);animation:twk 4s ease-in-out infinite alternate}
@keyframes twk{to{filter:brightness(.6)}}
.wg .sky.ph-night .sky-stars{opacity:1}.wg .sky.ph-twilight .sky-stars{opacity:.5}
.wg .sky-sun{position:absolute;width:30px;height:30px;margin:-15px 0 0 -15px;border-radius:50%;background:radial-gradient(circle,#FFF8E0 0 40%,#FFD36B 70%);box-shadow:0 0 0 10px rgba(255,220,130,.18),0 0 50px 14px rgba(255,200,100,.45);transition:left 2s cubic-bezier(.22,1,.36,1),top 2s cubic-bezier(.22,1,.36,1)}
.wg .ph-golden .sky-sun{background:radial-gradient(circle,#FFE9C4 0 35%,#FF9E5A 75%);box-shadow:0 0 0 12px rgba(255,160,90,.2),0 0 60px 18px rgba(255,140,70,.5)}
.wg .sky-sun.moon{width:22px;height:22px;margin:-11px 0 0 -11px;background:radial-gradient(circle at 38% 38%,#FFFFFF,#D9DEEA);box-shadow:0 0 24px 4px rgba(200,215,255,.35)}
.wg .sky-h1,.wg .sky-h2{position:absolute;left:-10%;right:-10%;border-radius:50% 50% 0 0;transition:background 2s}
.wg .sky-h1{bottom:-58%;height:90%;background:color-mix(in srgb,#2D5B48 85%,var(--s1));left:-30%;right:30%}
.wg .sky-h2{bottom:-66%;height:92%;background:color-mix(in srgb,#21463A 90%,var(--s1));left:25%;right:-35%}
.wg .ph-night .sky-h1,.wg .ph-night .sky-h2,.wg .ph-twilight .sky-h1,.wg .ph-twilight .sky-h2{filter:brightness(.45)}
.wg .sky-t{position:absolute;left:18px;top:14px;display:flex;flex-direction:column;color:#fff;text-shadow:0 1px 10px rgba(0,0,0,.25)}.wg .sky-t b{font-size:1.15em;font-weight:650}.wg .sky-t span{font-size:.9em;opacity:.92}
.wg .cap{display:flex;flex-direction:column;height:100%;gap:8px}
.wg .cap.sealed{flex-direction:row;align-items:center;gap:18px}
.wg .cap-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.wg .cap-h b{font-weight:650}.wg .cap-h span{font-size:.85em;color:var(--w-muted)}
.wg .cap-ta{flex:1;resize:none;min-height:0;font-size:.95em}
.wg .cap-row{display:flex;align-items:center;justify-content:space-between;gap:8px;font-size:.86em;color:var(--w-muted)}
.wg .cap-row input{all:unset;font:inherit;color:var(--w-ink);padding:4px 8px;border-radius:7px;background:color-mix(in srgb,var(--w-ink) 6%,transparent);margin-left:4px}
.wg .cap-go{all:unset;display:inline-flex;align-items:center;gap:6px;padding:7px 13px;border-radius:9px;background:var(--w-accent);color:var(--w-on);font-weight:600;font-size:13px;cursor:pointer}
.wg .cap-ghost{all:unset;font-size:.82em;color:var(--w-muted);cursor:pointer;text-decoration:underline;text-underline-offset:3px;margin-top:6px;align-self:flex-start}
.wg .cap-env{width:104px;flex:none;filter:drop-shadow(0 8px 12px rgba(0,0,0,.14));animation:envf 6s ease-in-out infinite alternate}
@keyframes envf{from{transform:translateY(-2px) rotate(-3deg)}to{transform:translateY(2px) rotate(-1deg)}}
.wg .cap-env .e1{fill:#FFF9EE;stroke:color-mix(in srgb,var(--w-ink) 18%,transparent)}.wg .cap-env .e2,.wg .cap-env .e3{fill:none;stroke:color-mix(in srgb,var(--w-ink) 20%,transparent);stroke-width:1.2}.wg .cap-env .e4{fill:var(--w-accent)}.wg .cap-env .e5{fill:color-mix(in srgb,var(--w-on) 85%,transparent)}
.wg .cap.ready .cap-env{animation:envr 1.8s ease-in-out infinite alternate}@keyframes envr{to{transform:scale(1.05) rotate(2deg)}}
.wg .cap-i{display:flex;flex-direction:column;gap:2px}.wg .cap-i span,.wg .cap-i small{color:var(--w-muted);font-size:.86em}.wg .cap-i b{font-size:1.45em;font-weight:650;letter-spacing:-.02em;line-height:1.15}.wg .cap-i .cap-go{margin-top:8px;align-self:flex-start}
.wg .cap-letter{flex:1;overflow:auto;padding:10px 12px;border-radius:10px;background:#FFF9EE;color:#3B2F22;font-family:'Newsreader',Georgia,serif;font-size:1.05em;line-height:1.45;white-space:pre-wrap}
.wg .ot{display:flex;flex-direction:column;height:100%;gap:6px}
.wg .ot-k{font-size:.82em;color:var(--w-muted);font-weight:600}
.wg .ot-t{font-size:1.65em;font-weight:650;letter-spacing:-.025em;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;animation:otin .6s cubic-bezier(.22,1,.36,1)}
.wg .ot-t.done{color:var(--w-muted)}
@keyframes otin{from{opacity:0;transform:translateY(8px)}}
.wg .ot-f{display:flex;align-items:center;gap:6px;margin-top:auto}
.wg .ot-f>.ot-done,.wg .ot-f>.ot-later{all:unset;box-sizing:border-box;height:32px;padding:0 13px;border-radius:9px;display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:600;cursor:pointer;background:color-mix(in srgb,var(--w-ink) 8%,transparent)}
.wg .ot-f>.ot-done{background:var(--w-accent);color:var(--w-on)}
.wg .ot-n{font-size:.8em;color:var(--w-muted);margin-left:4px;flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wg .ot-in{all:unset;width:130px;height:30px;padding:0 10px;border-radius:8px;background:color-mix(in srgb,var(--w-ink) 6%,transparent);font-size:12.5px;color:var(--w-ink)}
.wg .md{display:flex;flex-direction:column;height:100%;gap:7px}
.wg .md-h{display:flex;justify-content:space-between;align-items:baseline;gap:8px}.wg .md-h b{font-weight:650;font-size:1.08em}.wg .md-h span{font-size:.84em;color:var(--w-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wg .md-s{display:grid;grid-template-columns:repeat(14,1fr);gap:3px;flex:1}
.wg .md-s i{display:grid;place-items:center;border-radius:6px;background:color-mix(in srgb,var(--w-ink) 5%,transparent);color:var(--w-accent)}
.wg .md-s i.t{box-shadow:inset 0 0 0 1.5px var(--w-accent)}
.wg .md-s s{width:4px;height:4px;border-radius:50%;background:color-mix(in srgb,var(--w-ink) 18%,transparent)}
.wg .md-p{display:flex;align-items:center;gap:4px}.wg .md-p>span{font-size:.84em;color:var(--w-muted);margin-right:auto}
.wg .md-b{all:unset;box-sizing:border-box;width:34px;height:30px;border-radius:9px;display:grid;place-items:center;cursor:pointer;color:var(--w-ink);background:color-mix(in srgb,var(--w-ink) 6%,transparent);transition:background .35s cubic-bezier(.22,1,.36,1),color .3s}
.wg .md-b.on{background:var(--w-accent);color:var(--w-on)}.wg button.md-b:active{transform:scale(.94)}
.wg .dk{display:flex;gap:12px;height:100%;align-items:stretch}
.wg .dk-duck{width:92px;flex:none;display:flex;align-items:flex-end;color:var(--w-ink)}.wg .dk-duck svg{width:100%;animation:dbob 3.6s ease-in-out infinite alternate;transform-origin:50% 90%}
@keyframes dbob{from{transform:rotate(-3deg) translateY(0)}to{transform:rotate(3deg) translateY(-3px)}}
.wg .dk-duck.quack svg{animation:quack .5s cubic-bezier(.22,1,.36,1)}@keyframes quack{40%{transform:scale(1.08,.94) rotate(-4deg)}}
.wg .dk-r{flex:1;display:flex;flex-direction:column;gap:6px;min-width:0}
.wg .dk-b{position:relative;padding:9px 12px;border-radius:12px 12px 12px 4px;background:color-mix(in srgb,var(--w-accent) 13%,transparent);font-weight:600;line-height:1.3;animation:otin .5s cubic-bezier(.22,1,.36,1)}
.wg .dk-y{font-size:.82em;color:var(--w-muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;flex:1}
.wg .dk-in{all:unset;box-sizing:border-box;height:32px;padding:0 11px;border-radius:9px;background:color-mix(in srgb,var(--w-ink) 6%,transparent);font-size:13px;color:var(--w-ink)}.wg .dk-in.ph{color:var(--w-muted);display:flex;align-items:center}
.wg .mut2{color:var(--w-muted)}
`;
