/* ---------- boot ---------- */
applyTheme();bindDoc(document);renderFloats();
function floatItem(pid){for(const L of S.layouts){const it=L.items.find(i=>i.id===pid);if(it)return it}return null}
/* A desktop widget window. The widget card sits 12px in from the sides, 28px below the top (drag bar) and 12px above the bottom. */
function startFloat(wid,size,pid){const w=getW(wid);document.body.classList.add('floatmode');const st=document.createElement('style');
  st.textContent=`html,body{background:transparent!important;overflow:hidden}#app,#floats,.mbar,.sb{display:none!important}
  .fl-root{position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;padding:0 12px 12px;transition:opacity .25s var(--ease)}
  .fl-bar{height:28px;width:100%;display:flex;align-items:center;justify-content:center;gap:6px;opacity:0;transition:opacity .25s;cursor:grab;flex:none}
  .fl-root:hover .fl-bar,.fl-root.menu-open .fl-bar{opacity:1}.fl-root.locked .fl-bar{cursor:default}.fl-root.locked .fl-bar span{display:none}
  .fl-bar span{flex:1;height:6px;max-width:60px;border-radius:9px;background:rgba(14,17,22,.35)}
  .fl-bar button{all:unset;width:22px;height:22px;border-radius:7px;display:grid;place-items:center;background:rgba(255,255,255,.92);color:#0E1116;cursor:pointer;box-shadow:0 1px 3px rgba(0,0,0,.2)}
  .fl-bar button:hover{background:#fff;color:var(--ac)}
  #flh{position:relative;flex:none}
  .fl-grip{all:unset;position:fixed;right:2px;bottom:2px;width:18px;height:18px;border-radius:6px;cursor:nwse-resize;opacity:0;transition:opacity .25s;background:rgba(255,255,255,.92);box-shadow:0 1px 4px rgba(0,0,0,.25);z-index:20}
  .fl-grip::after{content:'';position:absolute;inset:5px;border-right:2px solid var(--ac);border-bottom:2px solid var(--ac);border-radius:0 0 2px 0}
  .fl-root:hover .fl-grip{opacity:1}.fl-root.locked .fl-grip{display:none}
  .fl-size{position:fixed;right:24px;bottom:4px;font:600 11px/1 Inter,system-ui;background:rgba(14,17,22,.8);color:#fff;padding:4px 7px;border-radius:6px;opacity:0;transition:opacity .2s;pointer-events:none;z-index:21}
  .fl-size.on{opacity:1}
  .fl-root.dock-l::after,.fl-root.dock-r::after{content:'';position:fixed;top:50%;width:5px;height:46px;margin-top:-23px;border-radius:9px;background:rgba(255,255,255,.9);box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:none}.fl-root.dock-l::after{right:8px}.fl-root.dock-r::after{left:8px}
  .fl-menu{position:fixed;z-index:30;min-width:160px;max-width:calc(100vw - 8px);max-height:calc(100vh - 8px);overflow:auto;background:#fff;border-radius:12px;box-shadow:0 10px 30px rgba(14,17,22,.22),0 0 0 1px rgba(14,17,22,.06);padding:5px;font:500 13px/1.2 Inter,system-ui;color:#0E1116;animation:flm .18s var(--ease)}
  @keyframes flm{from{opacity:0;transform:translateY(-4px) scale(.98)}}
  .fl-menu button{all:unset;display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;padding:6px 9px;white-space:nowrap;border-radius:8px;cursor:pointer}
  .fl-menu button:hover,.fl-menu button:focus-visible{background:#EEF3FF;color:#1E5EFF}
  .fl-menu .dng:hover{background:#FDECEC;color:#C72A30}
  .fl-menu hr{border:0;border-top:1px solid #EEF0F3;margin:4px 2px}
  .fl-menu .szr{display:flex;gap:4px;padding:3px 4px}.fl-menu .szr button{flex:1;justify-content:center;padding:6px 0;background:#F4F6FA;font-weight:600}
  .fl-menu .szr button[aria-pressed=true]{background:#1E5EFF;color:#fff}
  #toasts{right:6px;bottom:6px;width:calc(100vw - 12px)}`;
  document.head.appendChild(st);
  const root=document.createElement('div');root.className='fl-root';
  root.innerHTML=`<div class="fl-bar"><span></span><button data-fl="menu" aria-label="Widget options" title="Options">${ic('more',12)}</button><button data-fl="edit" aria-label="Edit in widggy" title="Edit">${ic('pen',12)}</button><button data-fl="close" aria-label="Hide from desktop" title="Hide from desktop">${ic('x',12)}</button></div><div id="flh"></div><button class="fl-grip" aria-label="Resize" title="Drag to resize"></button><div class="fl-size"></div>`;
  document.body.appendChild(root);
  if(!w){root.querySelector('#flh').innerHTML='<p style="color:#fff">This widget no longer exists.</p>';return}document.title=w.name+' · widggy';
  const T=window.__TAURI__;const cw=()=>T&&T.window&&T.window.getCurrentWindow();const bar=root.querySelector('.fl-bar'),grip=bar.querySelector('span'),flh=root.querySelector('#flh'),sz=root.querySelector('.fl-size');
  const dimsNow=()=>({w:Math.max(60,Math.round(innerWidth-24)),h:Math.max(60,Math.round(innerHeight-44))});
  const it0=pid&&floatItem(pid);const host=mount(flh,wid,(it0&&it0.size)||size,'live',{dims:dimsNow()});
  /* placement prefs: opacity, lock, layer (wallpaper mode cannot be dragged) */
  window.__flPrefs=()=>{const it=pid&&floatItem(pid);const op=it&&it.op!=null?Math.max(20,Math.min(100,+it.op)):100;root.style.opacity=op/100;
    const locked=!!(it&&(it.lock||it.layer==='wallpaper'));root.classList.toggle('locked',locked);
    for(const el of [bar,grip]){if(locked)el.removeAttribute('data-tauri-drag-region');else el.setAttribute('data-tauri-drag-region','')}
    if(it&&it.size&&host.base!==it.size&&!it.w&&!it.h){host.base=it.size;paint(host)}};
  window.__flPrefs();
  /* ---- 0.9: edge docking and the walking desk pet (both move this window; no extra permissions) ---- */
  const workArea=async W=>{const m=await T.window.currentMonitor();if(!m)return null;const wa=m.workArea||{position:m.position,size:{width:m.size.width,height:m.size.height-Math.round(48*m.scaleFactor)}};return {x:wa.position.x,y:wa.position.y,w:wa.size.width,h:wa.size.height,sf:m.scaleFactor}};
  let slideA=0;const slideTo=async(W,x,y,ms=260)=>{cancelAnimationFrame(slideA);const p0=await W.outerPosition();const t0=performance.now();const step=t=>{const k=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-k,3);W.setPosition(new T.dpi.PhysicalPosition(Math.round(p0.x+(x-p0.x)*e),Math.round(y==null?p0.y:p0.y+(y-p0.y)*e))).catch(()=>{});if(k<1)slideA=requestAnimationFrame(step)};slideA=requestAnimationFrame(step)};
  const dock={side:'',shown:0,hidden:0,t:0};
  window.__flDock=async()=>{const it=pid&&floatItem(pid);const W=cw();dock.side=(it&&it.dock)||'';root.classList.toggle('dock-l',dock.side==='left');root.classList.toggle('dock-r',dock.side==='right');if(!W||!dock.side)return;
    const wa=await workArea(W);if(!wa)return;const sz=await W.outerSize();const pos=await W.outerPosition();const peek=Math.round(22*wa.sf),gap=Math.round(8*wa.sf);
    dock.hidden=dock.side==='left'?wa.x-sz.width+peek:wa.x+wa.w-peek;dock.shown=dock.side==='left'?wa.x+gap:wa.x+wa.w-sz.width-gap;
    const y=Math.max(wa.y,Math.min(pos.y,wa.y+wa.h-sz.height));slideTo(W,dock.hidden,y)};
  root.addEventListener('mouseenter',()=>{const W=cw();if(!W||!dock.side)return;clearTimeout(dock.t);slideTo(W,dock.shown,null,220)});
  root.addEventListener('mouseleave',()=>{const W=cw();if(!W||!dock.side)return;clearTimeout(dock.t);dock.t=setTimeout(()=>{if(!root.classList.contains('menu-open'))slideTo(W,dock.hidden,null,320)},650)});
  if(T)setTimeout(()=>window.__flDock(),400);
  if(T&&w.elements.some(e=>e.type==='pet')){const W=cw();let x=null,target=null,pause=0,last=performance.now(),hover=false;
    root.addEventListener('mouseenter',()=>hover=true);root.addEventListener('mouseleave',()=>hover=false);
    const tick=async()=>{const pets=document.querySelectorAll('.pet');pets.forEach(p=>p.classList.add('roam'));const now=performance.now(),dt=Math.min(.1,(now-last)/1000);last=now;
      const h=new Date().getHours(),sleep=h<6||h>=23;
      try{const wa=await workArea(W);const sz=await W.outerSize();if(!wa)return;const y=wa.y+wa.h-sz.height+Math.round(12*wa.sf);
        if(x==null){const p=await W.outerPosition();x=p.x}const minX=wa.x,maxX=wa.x+wa.w-sz.width;
        let walking=false;
        if(!sleep&&!hover&&!document.hidden&&!(pid&&floatItem(pid)&&floatItem(pid).lock)){if(pause>0)pause-=dt;else{if(target==null)target=minX+Math.random()*(maxX-minX);const d=target-x,sp=55*wa.sf*dt;if(Math.abs(d)<=sp){x=target;target=null;pause=2+Math.random()*7}else{x+=Math.sign(d)*sp;walking=true;pets.forEach(p=>p.classList.toggle('left',d<0))}}}
        x=Math.max(minX,Math.min(maxX,x));pets.forEach(p=>{p.classList.toggle('walk',walking);p.classList.toggle('sleep',sleep)});
        await W.setPosition(new T.dpi.PhysicalPosition(Math.round(x),Math.round(y)))}catch(_){}
      setTimeout(tick,walking_ms())};
    const walking_ms=()=>document.hidden?1000:40;setTimeout(tick,600)}
  /* live resizing: the window is the source of truth; we remember the size once you let go */
  let rzT=0,szT=0;
  addEventListener('resize',()=>{const d=dimsNow();setHostDims(host,d);sz.textContent=d.w+' × '+d.h;sz.classList.add('on');clearTimeout(szT);szT=setTimeout(()=>sz.classList.remove('on'),900);
    clearTimeout(rzT);rzT=setTimeout(()=>{const it=pid&&floatItem(pid);if(!it)return;const z=SIZES[it.size]||SIZES.m;const cur={w:it.w||z.w,h:it.h||z.h};if(Math.abs(cur.w-d.w)<2&&Math.abs(cur.h-d.h)<2)return;
      if(S.settings.snapSize){const k=nearestStd(d);it.size=k;delete it.w;delete it.h;host.base=k;const ws=winSize(k);try{cw().setSize(new T.dpi.LogicalSize(ws.w,ws.h))}catch(e){}}else{it.w=d.w;it.h=d.h}persist()},450)});
  root.querySelector('.fl-grip').addEventListener('pointerdown',e=>{e.preventDefault();const W=cw();if(W&&W.startResizeDragging)W.startResizeDragging('SouthEast').catch(err=>console.warn(err))});
  /* remember where the user drags it (logical px, relative to the monitor it ends up on) */
  if(pid&&T&&T.window){let tm=0;const W=cw();W.onMoved(({payload:p})=>{clearTimeout(tm);tm=setTimeout(async()=>{try{const it=floatItem(pid);if(!it||it.lock)return;
      const ms=await T.window.availableMonitors();const cx=p.x+40,cy=p.y+40;const m=ms.find(m=>cx>=m.position.x&&cy>=m.position.y&&cx<m.position.x+m.size.width&&cy<m.position.y+m.size.height)||ms[0];if(!m)return;
      const k=m.scaleFactor||1;const x=Math.round((p.x-m.position.x)/k+12),y=Math.round((p.y-m.position.y)/k+28);
      if(Math.abs((it.x||0)-x)<1&&Math.abs((it.y||0)-y)<1&&it.mon===m.name)return;it.x=x;it.y=y;it.mon=m.name||it.mon;persist()}catch(e){console.warn(e)}},350)})}
  /* hide = mark hidden and get out of the way at once; the main window then closes this window for good */
  const hide=()=>{const it=pid&&floatItem(pid);if(it){it.vis=false;persist()}const W=cw();if(W){W.hide().catch(()=>{});setTimeout(()=>W.close().catch(()=>{}),2500)}else window.close()};
  const edit=()=>{S.openReq={wid,t:Date.now()};persist();try{T.core.invoke('show_main_window').catch(()=>{})}catch(_){}};
  const closeMenu=()=>{const m=document.querySelector('.fl-menu');if(m)m.remove();root.classList.remove('menu-open')};
  const openMenu=(x,y)=>{closeMenu();const it=pid&&floatItem(pid);const m=document.createElement('div');m.className='fl-menu';m.setAttribute('role','menu');
    const cur=it&&!it.w&&!it.h?it.size:'';
    m.innerHTML=`<button data-m="hide" role="menuitem">${ic('eyeOff',15)}Hide from desktop</button><button data-m="edit" role="menuitem">${ic('pen',15)}Edit in Studio</button>
      ${it?`<button data-m="lock" role="menuitem">${ic(it.lock?'unlock':'lock',15)}${it.lock?'Unlock position':'Lock position'}</button><button data-m="dock" role="menuitem">${ic('sideOpen',15)}${it.dock==='left'?'Dock to right edge':it.dock==='right'?'Undock':'Dock to left edge'}</button><hr><div class="szr" role="group" aria-label="Size">${['s','m','l'].map(k=>`<button data-sz="${k}" aria-pressed="${cur===k}">${k.toUpperCase()}</button>`).join('')}</div>
      <button data-m="studio" role="menuitem">${ic('monitor',15)}Desktop Studio</button><hr><button data-m="rm" class="dng" role="menuitem">${ic('trash',15)}Remove from desktop</button>`:''}`;
    document.body.appendChild(m);root.classList.add('menu-open');const r=m.getBoundingClientRect();m.style.left=Math.max(4,Math.min(x,innerWidth-r.width-4))+'px';m.style.top=Math.max(4,Math.min(y,innerHeight-r.height-4))+'px';
    m.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.m,k=b.dataset.sz;const it=pid&&floatItem(pid);closeMenu();
      if(a==='hide')hide();else if(a==='edit')edit();
      else if(a==='lock'&&it){it.lock=!it.lock;persist();window.__flPrefs()}
      else if(a==='dock'&&it){it.dock=it.dock==='left'?'right':it.dock==='right'?'':'left';persist();if(!it.dock){root.classList.remove('dock-l','dock-r')}window.__flDock()}
      else if(a==='studio'){S.openReq={view:'desktop',t:Date.now()};persist();try{T.core.invoke('show_main_window').catch(()=>{})}catch(_){}}
      else if(a==='rm'&&it){for(const L of S.layouts)L.items=L.items.filter(i=>i.id!==pid);persist();const W=cw();if(W){W.hide().catch(()=>{});setTimeout(()=>W.close().catch(()=>{}),2500)}}
      else if(k&&it){it.size=k;delete it.w;delete it.h;host.base=k;persist();const ws=winSize(k);const W=cw();if(W)W.setSize(new T.dpi.LogicalSize(ws.w,ws.h)).catch(()=>{});else setHostDims(host,{w:SIZES[k].w,h:SIZES[k].h})}});
    const f=m.querySelector('button');if(f)f.focus()};
  root.addEventListener('contextmenu',e=>{if(e.target.closest('input,textarea,[contenteditable]'))return;e.preventDefault();openMenu(e.clientX,e.clientY)});
  addEventListener('pointerdown',e=>{if(!e.target.closest('.fl-menu')&&!e.target.closest('[data-fl=menu]'))closeMenu()},true);
  addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
  root.addEventListener('click',e=>{const b=e.target.closest('[data-fl]');if(!b)return;const a=b.dataset.fl;
    if(a==='close')hide();else if(a==='edit')edit();else if(a==='menu'){const r=b.getBoundingClientRect();if(document.querySelector('.fl-menu'))closeMenu();else openMenu(r.left-120,r.bottom+4)}});
  /* the content can also ask for the menu from a widget frame: right-click inside an iframe never reaches us, so the ⋯ button stays */
}
addEventListener('storage',e=>{if(e.key!==KEY||!e.newValue)return;if(saveState!=='saved')return;let n;try{n=JSON.parse(e.newValue)}catch(_){return}if(!n||!n.widgets)return;
  const prevReq=S.openReq&&S.openReq.t;S=n;gcHosts();for(const h of HOSTS)paint(h);
  if(document.body.classList.contains('floatmode')){if(window.__flPrefs)window.__flPrefs();return}
  renderFloats();renderSidebar();if(ED)renderRight();
  if(typeof queueDeskSync==='function')queueDeskSync();
  if(S.openReq&&S.openReq.t!==prevReq&&Date.now()-S.openReq.t<8000&&(S.openReq.view||getW(S.openReq.wid))){const r=S.openReq;showMainWindow();if(r.view)go(r.view);else go('studio',r.wid)}
  else if(VIEW==='desktop'&&!(DS&&DS.drag))go('desktop')});
(function start(){const fm=/^#float-([A-Za-z0-9_:]+)-([sml])(?:-([A-Za-z0-9_]+))?$/.exec(location.hash||'');if(fm){startFloat(fm[1],fm[2],fm[3]);return}const h=(location.hash||'').slice(1);const v=NAV.some(n=>n[0]===h)?h:'home';
  if(v==='studio'&&S.session&&getW(S.session.wid))go('studio',S.session.wid);else go(v);
  if(!S.settings.onboarded&&v==='home')setTimeout(()=>{if(!S.settings.onboarded&&!modalStack.length)onboarding()},600);
  if(NATIVE){if(S.settings.restore===false)DT.hold=true;loadMonitors().then(()=>syncDesktop()).catch(()=>{});
    try{TAU.event.listen('shell-restarted',()=>{for(const [pid,r] of [...DT.open])if(r.layer==='wallpaper')closeWin(pid);setTimeout(syncDesktop,1500)});
      TAU.event.listen('toggle-widgets',()=>{const on=S.settings.deskOn===false||DT.hold;DT.hold=false;S.settings.deskOn=on;persist();if(VIEW==='desktop')go('desktop')})}catch(e){console.warn(e)}}
  if(!storageOK)setTimeout(()=>toast('This browser frame does not allow local storage, so your work lasts until you close the page. Use Settings → Storage to back up.','err','Storage unavailable'),900);
})();
