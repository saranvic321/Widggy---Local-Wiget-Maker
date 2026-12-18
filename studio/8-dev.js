/* ---------- DEVELOPER MODE ---------- */
const DEV={tab:'build',editing:null,manifest:`{
  "id": "dev.mood-checkin",
  "name": "Mood check-in",
  "version": "0.1.0",
  "category": "Personal",
  "baseSize": "m",
  "permissions": ["notifications"],
  "data": { "defaults": { "mood": "" } }
}`,html:`<div class="wrap">
  <h3>How is your energy today?</h3>
  <div class="row" id="moods"></div>
  <p id="out"></p>
</div>`,css:`.wrap{padding:16px 18px;height:100%;display:flex;flex-direction:column;gap:12px}
h3{margin:0;font-size:16px;font-weight:650}
.row{display:flex;gap:8px}
.row button{flex:1;height:46px;border-radius:12px;border:0;cursor:pointer;
  background:var(--surface);color:var(--ink);font-family:inherit;font-weight:600;font-size:13px;transition:transform .12s}
.row button:active{transform:scale(.95)}
.row button.on{background:var(--accent);color:#fff}
p{margin:0;color:var(--muted);font-size:12.5px}`,js:`const moods = ['Low', 'Okay', 'Good', 'Great'];
const box = document.getElementById('moods');
const out = document.getElementById('out');

function draw() {
  box.innerHTML = '';
  moods.forEach(m => {
    const b = document.createElement('button');
    b.textContent = m;
    if (widget.get('mood') === m) b.className = 'on';
    b.onclick = () => {
      widget.set('mood', m);            // saved to widggy’s local store
      if (m === 'Low') widget.notify('Go easy today', 'A short walk might help.');
    };
    box.appendChild(b);
  });
  out.textContent = widget.get('mood') ? 'Logged: ' + widget.get('mood') : 'Tap one to log it for today.';
}
widget.onChange(draw);
draw();`};
const ALLOWED_PERMS=Object.keys(PERM_DESC);
function devValidate(){const out=[];let man=null;
  try{man=JSON.parse(DEV.manifest)}catch(e){out.push(['err','Manifest is not valid JSON: '+e.message]);return {out,man:null}}
  if(!man.id||!/^[a-z0-9]+(\.[a-z0-9-]+)+$/.test(man.id))out.push(['err','“id” must be reverse-dotted lowercase, like dev.my-widget.']);else out.push(['ok','id “'+man.id+'”']);
  if(!man.name)out.push(['err','“name” is required.']);
  if(!/^\d+\.\d+\.\d+$/.test(man.version||''))out.push(['err','“version” must be semantic, like 1.0.0.']);else out.push(['ok','version '+man.version]);
  if(!['s','m','l'].includes(man.baseSize||''))out.push(['err','“baseSize” must be "s", "m" or "l".']);
  const perms=Array.isArray(man.permissions)?man.permissions:[];perms.forEach(p=>{if(!ALLOWED_PERMS.includes(p))out.push(['err',`Unknown permission “${p}”. Allowed: ${ALLOWED_PERMS.join(', ')}.`])});
  if(perms.length)out.push(['ok','Declares: '+perms.join(', ')]);else out.push(['ok','Declares no permissions']);
  const js=DEV.js;[[/\bfetch\s*\(|XMLHttpRequest|WebSocket|EventSource/,'Network calls are blocked in the sandbox; declare an online data source instead (planned).'],[/\beval\s*\(|new\s+Function/,'eval and new Function are not allowed.'],[/localStorage|indexedDB|document\.cookie/,'Browser storage is unavailable in the sandbox; use widget.set().'],[/parent\.document|top\.document|window\.top|opener/,'Widgets cannot reach the host window.']].forEach(([re,msg])=>{if(re.test(js))out.push(['warn',msg])});
  if(/widget\.notify/.test(js)&&!perms.includes('notifications'))out.push(['warn','Code calls widget.notify() but the manifest does not declare "notifications"; calls will be refused.']);
  if(/widget\.openUrl/.test(js)&&!perms.includes('open-url'))out.push(['warn','Code calls widget.openUrl() without the "open-url" permission.']);
  if(DEV.html.length+DEV.css.length+DEV.js.length>200000)out.push(['err','Code is over 200 KB.']);
  return {out,man}}
function devWidget(man,id){const base=['s','m','l'].includes(man&&man.baseSize)?man.baseSize:'m';const s=SIZES[base];const w=blankWidget(base);w.id=id||w.id;w.name=(man&&man.name)||'Custom widget';w.cat=(man&&CATS.some(c=>c[0]===man.category))?man.category:'Personal';w.ver=(man&&man.version)||'0.1.0';w.manifest={id:man&&man.id,permissions:((man&&man.permissions)||[]).filter(p=>ALLOWED_PERMS.includes(p))};w.elements=[{id:uid('e'),name:'Custom code',type:'code',f:{[base]:{x:0,y:0,w:s.w,h:s.h}},p:{html:DEV.html,css:DEV.css,js:DEV.js},s:{},hideOn:[],view:'',ix:[]}];const dv=(man&&man.data&&man.data.defaults)||{};Object.keys(dv).forEach(k=>{if(/^\w{1,40}$/.test(k))w.data.vars[k]=dv[k]});return w}
VIEWS.developer=main=>{
  const T=[['build','Build'],['api','Component API'],['pkg','Package format'],['arch','Architecture']];
  main.innerHTML=`<div class="page" style="max-width:1440px"><div class="ph"><div><h1>Developer mode</h1><p>Write widgets in HTML, CSS and JavaScript. They run in a sandboxed frame: no file system, no processes, no network, and no access to other widgets.</p></div><div class="seg" role="tablist">${T.map(([k,l])=>`<button role="tab" data-dt="${k}" aria-pressed="${DEV.tab===k}">${l}</button>`).join('')}</div></div><div id="dbody"></div></div>`;
  main.querySelectorAll('[data-dt]').forEach(b=>b.onclick=()=>{DEV.tab=b.dataset.dt;go('developer')});
  const B=main.querySelector('#dbody');
  if(DEV.tab==='build'){B.innerHTML=`<div style="display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px;align-items:start" id="dgrid2">
    <div class="col" style="gap:12px">${[['manifest','manifest.json',9],['html','widget.html',7],['css','widget.css',8],['js','widget.js',14]].map(([k,l,r])=>`<div><div class="row" style="justify-content:space-between;margin-bottom:5px"><span class="lbl" style="margin:0">${l}</span>${k==='manifest'?'<span class="mut" style="font-size:12px">Declares identity, size and permissions</span>':''}</div><textarea class="code" data-dv="${k}" rows="${r}" spellcheck="false" aria-label="${l}">${esc(DEV[k])}</textarea></div>`).join('')}</div>
    <div class="col" style="gap:12px;position:sticky;top:0"><div class="card" style="padding:14px"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3>Live preview</h3><div class="row"><button class="btn sm" data-run>${ic('play',14)}Run</button></div></div><div class="stage" id="dprev" style="min-height:230px;display:grid;place-items:center"></div></div>
    <div class="card" style="padding:14px"><h3 style="margin-bottom:10px">Validation</h3><div class="vlist" id="dval"></div></div>
    <div class="card" style="padding:14px"><h3 style="margin-bottom:6px">Ship it</h3><p class="hint" style="margin-bottom:10px">Saving adds it to My Widgets so you can place, float and export it like any other widget.</p><div class="row"><button class="btn pri" data-save>${ic('save',15)}${DEV.editing&&getW(DEV.editing)?'Update widget':'Save as widget'}</button><button class="btn" data-exp>${ic('download',15)}Export package</button><button class="btn gh" data-reset>Reset sample</button></div></div></div></div>`;
    if(innerWidth<1000)B.querySelector('#dgrid2').style.gridTemplateColumns='minmax(0,1fr)';
    const run=()=>{const {out,man}=devValidate();$('#dval').innerHTML=out.map(([k,t])=>`<div class="c-${k}">${ic(k==='ok'?'check':'alert',15)}<span>${esc(t)}</span></div>`).join('');const bad=out.some(o=>o[0]==='err');const pv=$('#dprev');if(bad){pv.innerHTML=`<div class="mut" style="text-align:center;padding:20px">${ic('alert',22)}<p style="margin-top:6px">Fix the errors to preview.</p></div>`;return}const w=devWidget(man,'dev:preview');const old=TEMP.get('dev:preview');if(old&&old.data)w.data.vars={...w.data.vars,...old.data.vars};TEMP.set('dev:preview',w);pv.innerHTML=`<div style="display:flex;align-items:center;gap:8px"><span class="spin"></span><span class="mut">Starting sandbox…</span></div>`;setTimeout(()=>{pv.innerHTML=thumbBox(w,w.base,440,260,'live');hydrate(pv)},180)};
    let t0;B.querySelectorAll('[data-dv]').forEach(ta=>{ta.oninput=()=>{DEV[ta.dataset.dv]=ta.value;clearTimeout(t0);t0=setTimeout(run,700)};ta.onkeydown=e=>{if(e.key==='Tab'){e.preventDefault();const s=ta.selectionStart;ta.setRangeText('  ',s,ta.selectionEnd,'end');ta.dispatchEvent(new Event('input'))}}});
    B.querySelector('[data-run]').onclick=run;
    B.querySelector('[data-save]').onclick=()=>{const {out,man}=devValidate();if(out.some(o=>o[0]==='err')){toast('Fix the validation errors first.','err');return}const ex=DEV.editing&&getW(DEV.editing);if(ex){const n=devWidget(man,ex.id);ex.name=n.name;ex.manifest=n.manifest;ex.ver=n.ver;ex.base=n.base;ex.elements=n.elements;Object.keys(n.data.vars).forEach(k=>{if(!(k in ex.data.vars))ex.data.vars[k]=n.data.vars[k]});touch(ex);refresh(ex.id);toast(`Updated “${ex.name}”.`,'ok')}else{const w=devWidget(man);w.data.vars={...w.data.vars,...((TEMP.get('dev:preview')||{}).data||{vars:{}}).vars};S.widgets.unshift(w);DEV.editing=w.id;persist();toast(`“${w.name}” is in My Widgets.`,'ok','Saved',['Add to desktop',()=>installWidget(w.id)]);go('developer')}};
    B.querySelector('[data-exp]').onclick=()=>{const {out,man}=devValidate();if(out.some(o=>o[0]==='err')){toast('Fix the validation errors first.','err');return}const w=devWidget(man);const p=packageOf(w);p.code={html:DEV.html,css:DEV.css,js:DEV.js,runtime:'sandboxed-iframe/1'};exportDialog(w)};
    B.querySelector('[data-reset]').onclick=async()=>{if(!await confirmBox({title:'Reset to the sample?',body:'Your manifest and code in this editor will be replaced. Saved widgets are not affected.',ok:'Reset'}))return;localDevReset();go('developer')};
    run();}
  if(DEV.tab==='api')B.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:16px"><div class="card sblock"><h2>Sandbox bridge</h2><p class="mut">Available as <span class="kbd">widget</span> inside custom code.</p><pre class="code">widget.get(key)            // read a value
widget.set(key, value)     // write; strings, numbers, booleans
widget.onChange(fn)        // runs when any value changes
widget.data                // all values (read-only snapshot)
widget.notify(title, body) // needs "notifications"
widget.openUrl(url)        // needs "open-url", http(s) only

/* Theme variables, from the widget's style */
var(--accent) var(--ink) var(--muted) var(--surface)</pre></div>
  <div class="card sblock"><h2>Permissions</h2><p class="mut">Declare them in the manifest. Anything not declared is refused at runtime.</p><table class="tb"><tbody>${ALLOWED_PERMS.map(p=>`<tr><td><span class="kbd">${p}</span></td><td>${esc(PERM_DESC[p])}</td></tr>`).join('')}<tr><td><span class="kbd">fs / process / net</span></td><td class="mut">Never granted to third-party code.</td></tr></tbody></table></div>
  <div class="card sblock" style="grid-column:1/-1"><h2>Visual components</h2><p class="mut">Every component in the Studio library, with the properties a package can set.</p><div style="overflow-x:auto"><table class="tb"><thead><tr><th>Type</th><th>Name</th><th>Properties</th><th>Triggers</th></tr></thead><tbody>${Object.entries(COMP).filter(([k,c])=>!c.hidden).map(([k,c])=>`<tr><td><span class="kbd">${k}</span></td><td>${c.name}</td><td class="mut">${c.props.map(p=>p[0]).join(', ')||'—'}</td><td class="mut">${(TRIG_BY_TYPE[k]||[]).map(t=>t).join(', ')||'—'}</td></tr>`).join('')}</tbody></table></div></div></div>`;
  if(DEV.tab==='pkg')B.innerHTML=`<div class="card sblock"><h2>The .widggy package</h2><p class="mut">One self-describing file. The prototype writes it as JSON; the desktop build zips the same structure with image assets beside it. Community sharing can sit on top later without a server: packages are content-addressed and signed locally.</p><pre class="code">{
  "format": "widggy/1",
  "manifest": {
    "id": "local.focus-timer", "name": "Focus timer", "version": "1.0.0",
    "category": "Productivity", "sizes": ["s","m","l"], "baseSize": "m",
    "permissions": [], "permissionSummary": ["Show a notification"],
    "dataRequirements": { "variables": ["sessions"], "tasks": false, "online": false },
    "app": "${APP_VER}"
  },
  "layout":  { "elements": [ { "id", "type", "frames": { "m": {x,y,w,h} }, "props", "style", "hideOn", "view" } ] },
  "styling": { "preset": "soft", "dark": false, "custom": { "accent": "#1E5EFF" } },
  "interactions": [ { "element", "trigger": "timerDone", "condition": null,
                      "action": "notify", "params": { "title", "body" } } ],
  "data":     { "defaults": { "vars": {}, "tasks": [], "collections": {} } },
  "previews": { "m": "data:image/svg+xml,…" },
  "code":     { "html", "css", "js", "runtime": "sandboxed-iframe/1" }   // developer widgets only
}</pre><p class="hint" style="margin-top:10px">On import, every field is type-checked, unknown components and actions are dropped, strings are length-limited, colors are validated and images must be data URIs.</p></div>`;
  if(DEV.tab==='arch')B.innerHTML=`<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:16px">
   <div class="card sblock"><h2>Project structure</h2><p class="mut">Tauri 2 · React · TypeScript · Vite · Tailwind · shadcn/ui · Zustand · Motion · Rust · SQLite</p><pre class="code">widggy/
├─ src/                        React app (main window)
│  ├─ app/                     routes: home, discover, widgets,
│  │                           create, studio, desktop, settings, dev
│  ├─ studio/                  canvas, selection, guides, history
│  ├─ runtime/                 ★ shared renderer + component registry
│  │  ├─ registry.ts           component defs, props schema, triggers
│  │  ├─ render.tsx            WidgetView (used by app AND windows)
│  │  ├─ expr.ts               safe expression engine (no eval)
│  │  └─ actions.ts            trigger → condition → action
│  ├─ store/                   Zustand slices, synced via Tauri events
│  └─ ui/                      shadcn/ui primitives, tokens
├─ widget-window/              entry for each floating widget window
├─ src-tauri/
│  ├─ src/commands/            widgets.rs layouts.rs actions.rs
│  ├─ src/windows.rs           create / position / on-top / click-through
│  ├─ src/db.rs                SQLite (rusqlite) + migrations
│  └─ capabilities/            per-window permission sets
└─ packages/format/            .widggy schema + validator (zod)</pre></div>
   <div class="card sblock"><h2>Local data (SQLite)</h2><pre class="code">widgets(id, name, category, version, base_size,
        style_json, elements_json, created, updated,
        pinned, archived)
widget_data(widget_id, key, value_json)
tasks(id, widget_id, text, done, position)
timers(widget_id, element_id, duration, left, ends_at)
layouts(id, name, wallpaper, is_active)
placements(id, layout_id, widget_id, size, x, y,
           on_top, visible, click_through)
styles(id, name, tokens_json)
grants(widget_id, capability, target, granted_at)</pre><p class="hint" style="margin-top:10px">Undo history and editor sessions live in memory and in a small session table so a crash restores where you were.</p></div>
   <div class="card sblock"><h2>Windows & shared state</h2><div class="vlist">${['Main app and every floating widget are separate Tauri webview windows loading the same renderer bundle.','Rust owns the source of truth. A data change goes through a command, is written to SQLite, then broadcast as a Tauri event; every window re-renders from it.','Always-on-top and click-through use native window flags. Click-through is refused for interactive widgets.','Window positions are stored per layout in physical pixels and clamped to the monitor work area on restore.'].map(t=>`<div>${ic('chev',15,'mut')}<span>${t}</span></div>`).join('')}</div></div>
   <div class="card sblock"><h2>Security model</h2><div class="vlist">${['Third-party code runs in a sandboxed iframe with an opaque origin and a strict CSP: no network, no storage, no parent DOM.','The only channel out is a postMessage bridge that checks every call against the manifest’s declared permissions.','OS actions (launch app, open path, media) are Rust commands gated by Tauri capabilities and a per-item grant the user approves once.','Imported packages are schema-validated and sanitized before they touch the store.'].map(t=>`<div>${ic('shield',15,'c-ok')}<span>${t}</span></div>`).join('')}</div></div>
   <div class="card sblock" style="grid-column:1/-1"><h2>Design system</h2><p class="mut">Tokens used across the app (independent from widget themes).</p><div class="row" style="gap:10px">${[['Cloud','#FAFAF8'],['Surface','#FFFFFF'],['Ink','#1D1D1F'],['Secondary','#86868B'],['Fill','#F1F1F3'],['Sky','#4C9BFF'],['Sky soft','#EAF3FF'],['Success','#2FAE78']].map(([n,c])=>`<div style="width:120px"><div style="height:48px;border-radius:10px;background:${c};border:1px solid var(--line)"></div><div style="font-size:12.5px;margin-top:6px"><b style="font-weight:600">${n}</b><br><span class="mut">${c}</span></div></div>`).join('')}</div><p class="hint" style="margin-top:14px">Type: Nunito (rounded) 15/1.5 for UI, 22 for section titles, 32–52 heavy for page titles. Shape: pill buttons, 14px inputs, 24–32px cards, borderless with soft diffused shadows. Motion: spring easing (cubic-bezier .34,1.56,.64,1) for lifts, squishes and the dock; off with reduced motion.</p></div></div>`;
};
const DEV0={manifest:DEV.manifest,html:DEV.html,css:DEV.css,js:DEV.js};
function localDevReset(){Object.assign(DEV,DEV0);DEV.editing=null;TEMP.delete('dev:preview')}
