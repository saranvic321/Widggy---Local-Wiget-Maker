/* ================= 0.9 homepage: Bloop as a guide, your dashboard, and a showcase ================= */
const BLOOP_POSES = { idle: [14, -14], wave: [18, -135], cheer: [140, -140], hug: [78, -78], shrug: [108, -108], point: [14, -92], hold: [52, -52], up: [165, -165], out: [90, -90] };
const BC = { hi: '#C9D6FF', base: '#86A2FF', mid: '#6E8CFA', low: '#4F6BE0', deep: '#3A52C2', face: '#1B3BB8', tile: '#FFFFFF', tile2: '#E9EDFA', blush: '#FF8FB1' };
function bloop(mood = 'happy', o = {}) {
  const s = o.size || 120, id = 'b' + Math.random().toString(36).slice(2, 7), F = BC.face;
  const big = o.big ? 1.22 : 1, lx = o.look ? clamp(o.look[0], -1, 1) * 3 : 0, ly = o.look ? clamp(o.look[1], -1, 1) * 2.4 : 0;
  const arms = o.arms || BLOOP_POSES[o.pose || 'idle'] || BLOOP_POSES.idle, L = o.armLen || 17;
  const red = clamp(o.red || 0, 0, 1);
  const BODY = 'M19 66C19 34 37 15 60 15S101 34 101 66V99Q101 110 90 110H77Q68 110 68 101V99Q68 93 60 93T52 99V101Q52 110 43 110H30Q19 110 19 99Z';
  const armShadow = (side, deg) => { const sx = side < 0 ? 26 : 94, sy = 71; return `<g style="transform-origin:${sx}px ${sy}px;transform:rotate(${deg}deg)"><rect x="${sx - 6 + side * 2}" y="${sy + 1}" width="12" height="${L + 6}" rx="6" fill="${BC.deep}" opacity=".38" filter="url(#${id}b2)"/></g>` };
  const arm = (side, deg) => { const sx = side < 0 ? 26 : 94, sy = 71;
    return `<g class="bl-arm ${side < 0 ? 'bl-al' : 'bl-ar'}${o.pose === 'wave' && side > 0 ? ' bl-wave' : ''}" style="transform-origin:${sx}px ${sy}px;transform:rotate(${deg}deg)">
      <rect x="${sx - 8.5}" y="${sy - 6}" width="17" height="${L + 8}" rx="8.5" fill="url(#${id}arm)"/>
      <ellipse cx="${sx - 2.5}" cy="${sy + 1}" rx="3" ry="${Math.max(3, L * .28)}" fill="#fff" opacity=".35" filter="url(#${id}b1)"/></g>` };
  // eyes: tall glossy pills from the logo; other moods change the pill, never add whites
  const ex = [48.5, 66.5], ey = 54 + ly, eh = 11.5 * big, ew = 6.8;
  const glint = (x, h) => `<ellipse cx="${(x + lx + 1).toFixed(1)}" cy="${(ey - h / 2 + 2.8).toFixed(1)}" rx="1.3" ry="1.9" fill="#fff" opacity=".9"/>`;
  const pill = (x, h = eh, w = ew) => `<g class="eye"><rect x="${(x + lx - w / 2).toFixed(1)}" y="${(ey - h / 2).toFixed(1)}" width="${w}" height="${h.toFixed(1)}" rx="${w / 2}" fill="url(#${id}eye)"/>${h > 7 ? glint(x, h) : ''}</g>`;
  const arcEye = (x, up = true) => `<path d="M${x - 4.6} ${ey + (up ? 2 : -1)} Q${x} ${ey + (up ? -4 : 4)} ${x + 4.6} ${ey + (up ? 2 : -1)}" stroke="${F}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const heart = x => `<path transform="translate(${x + lx} ${ey}) scale(.64)" d="M0 8C-9 1-10-6-5-8.5-2.4-10 0-7.8 0-6 0-7.8 2.4-10 5-8.5 10-6 9 1 0 8Z" fill="#FF4D7D"/><ellipse cx="${x + lx - 2.2}" cy="${ey - 2.6}" rx="1.2" ry=".9" fill="#fff" opacity=".85"/>`;
  const dot = (x, r) => `<g class="eye"><circle cx="${x + lx}" cy="${ey}" r="${r}" fill="url(#${id}eye)"/>${r > 3 ? `<circle cx="${x + lx + 1.2}" cy="${ey - 1.6}" r="1.2" fill="#fff" opacity=".9"/>` : ''}</g>`;
  const E = {
    happy: pill(ex[0]) + pill(ex[1]), love: heart(ex[0]) + heart(ex[1]), wink: pill(ex[0]) + arcEye(ex[1]),
    smug: pill(ex[0], 6.4) + pill(ex[1], 6.4), focus: pill(ex[0], 7.2) + pill(ex[1], 7.2), sleepy: arcEye(ex[0], false) + arcEye(ex[1], false),
    wow: dot(ex[0], 4.8 * big) + dot(ex[1], 4.8 * big), shock: dot(ex[0], 2.7) + dot(ex[1], 2.7),
    sad: pill(ex[0], 9.5) + pill(ex[1], 9.5), cry: pill(ex[0], 9.5) + pill(ex[1], 9.5), thirsty: pill(ex[0], 9.5) + pill(ex[1], 9.5), angry: pill(ex[0], 8) + pill(ex[1], 8)
  };
  const brow = (a, b) => `<path d="${a}" stroke="${F}" stroke-width="2.7" stroke-linecap="round"/><path d="${b}" stroke="${F}" stroke-width="2.7" stroke-linecap="round"/>`;
  const B = { angry: brow(`M43.5 44L52.5 47`, `M71.5 44L62.5 47`), sad: brow(`M44 46.5L52 44`, `M71 46.5L63 44`), cry: brow(`M44 46.5L52 44`, `M71 46.5L63 44`), thirsty: brow(`M44 46.5L52 44.5`, `M71 46.5L63 44.5`) };
  const M = {
    happy: `<path d="M51.5 65.5Q57.5 71 63.5 65.5" stroke="${F}" stroke-width="2.9" fill="none" stroke-linecap="round"/>`,
    wink: `<path d="M51.5 65.5Q57.5 71 63.5 65.5" stroke="${F}" stroke-width="2.9" fill="none" stroke-linecap="round"/>`,
    love: `<path d="M50.8 65Q57.5 72.5 64.2 65Z" fill="${F}"/><path d="M54.2 68.6Q57.5 70.6 60.8 68.6Q57.5 67.6 54.2 68.6Z" fill="#FF7A95"/>`,
    smug: `<path d="M52 67Q59 69 64 63.5" stroke="${F}" stroke-width="2.9" fill="none" stroke-linecap="round"/>`,
    focus: `<path d="M53.5 66.5H61.5" stroke="${F}" stroke-width="2.9" stroke-linecap="round"/>`,
    sleepy: `<ellipse cx="57.5" cy="66.5" rx="2.2" ry="1.8" fill="${F}"/>`,
    wow: `<ellipse cx="57.5" cy="67" rx="3.4" ry="4.2" fill="${F}"/>`, shock: `<ellipse cx="57.5" cy="67" rx="2.6" ry="3.2" fill="${F}"/>`,
    sad: `<path d="M52 69Q57.5 64 63 69" stroke="${F}" stroke-width="2.9" fill="none" stroke-linecap="round"/>`,
    cry: `<path d="M51.5 69.5Q54.5 65 57.5 67.5Q60.5 65 63.5 69.5" stroke="${F}" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
    angry: `<path d="M52.5 68.5Q57.5 65.5 62.5 68.5" stroke="${F}" stroke-width="2.9" fill="none" stroke-linecap="round"/>`,
    thirsty: `<path d="M52 66Q57.5 69 63 66" stroke="${F}" stroke-width="2.7" fill="none" stroke-linecap="round"/><path d="M55.3 67.4q2.2 7 4.4 0z" fill="#FF6B8A"/>`
  };
  const blushOn = ['happy', 'love', 'wink', 'smug'].includes(mood);
  const veins = red > 0 ? `<g stroke="#FF453A" stroke-width="1.3" stroke-linecap="round" opacity="${red}"><path d="M41.5 50l3 2M41.5 57l3-1M73.5 50l-3 2M73.5 57l-3-1"/></g>` : '';
  const tears = mood === 'cry' || o.tears ? `<g fill="#6FCBFF"><path d="M45.5 62q-3 6 0 9q3-3 0-9Z"><animateTransform attributeName="transform" type="translate" values="0 0;0 8;0 0" dur="1.3s" repeatCount="indefinite"/></path><path d="M69.5 62q-3 6 0 9q3-3 0-9Z"><animateTransform attributeName="transform" type="translate" values="0 2;0 10;0 2" dur="1.3s" repeatCount="indefinite"/></path></g>` : '';
  const zz = mood === 'sleepy' ? `<g class="bl-z" fill="none" stroke="${BC.base}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M92 20h8l-8 9h8"/><path d="M104 7h5l-5 6h5" opacity=".7"/></g>` : '';
  const defs = `<defs>
    <filter id="${id}b1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>
    <filter id="${id}b2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.4"/></filter>
    <filter id="${id}b4" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="4.5"/></filter>
    <clipPath id="${id}c"><path d="${BODY}"/></clipPath>
    <clipPath id="${id}t"><rect x="31" y="37" width="52" height="41" rx="15"/></clipPath>
    <radialGradient id="${id}g" cx=".36" cy=".26" r=".95"><stop offset="0" stop-color="${BC.hi}"/><stop offset=".34" stop-color="${BC.base}"/><stop offset=".72" stop-color="${BC.mid}"/><stop offset="1" stop-color="${BC.low}"/></radialGradient>
    <linearGradient id="${id}arm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9BCFF"/><stop offset=".5" stop-color="${BC.base}"/><stop offset="1" stop-color="${BC.low}"/></linearGradient>
    <linearGradient id="${id}tile" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${BC.tile}"/><stop offset="1" stop-color="${BC.tile2}"/></linearGradient>
    <linearGradient id="${id}eye" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E52D6"/><stop offset="1" stop-color="#132C94"/></linearGradient>
    <radialGradient id="${id}drop" cx=".38" cy=".35" r=".8"><stop offset="0" stop-color="#C4D3FF"/><stop offset=".55" stop-color="${BC.base}"/><stop offset="1" stop-color="${BC.low}"/></radialGradient></defs>`;
  const inner = `${defs}
    <ellipse cx="60" cy="112" rx="34" ry="5.5" fill="#1A2560" opacity=".22" filter="url(#${id}b2)"/>
    <g class="bl-all" style="transform-origin:60px 110px;transform:rotate(${o.lean || 0}deg)">
    <g class="bl-body">
      <g class="bl-ant" style="transform-origin:60px 17px">
        <path d="M60 18Q59 10 64.5 6.5" stroke="${BC.mid}" stroke-width="3.6" fill="none" stroke-linecap="round"/>
        <path d="M66 -3C66 -3 72 3.2 72 6.6A6 6 0 0 1 60 6.6C60 3.2 66 -3 66 -3Z" fill="url(#${id}drop)"/><ellipse cx="63.6" cy="4.6" rx="1.5" ry="2.2" fill="#fff" opacity=".8"/></g>
      <path d="${BODY}" fill="url(#${id}g)"/>
      <g clip-path="url(#${id}c)">
        <ellipse cx="104" cy="82" rx="22" ry="44" fill="${BC.deep}" opacity=".32" filter="url(#${id}b4)"/>
        <ellipse cx="60" cy="118" rx="52" ry="12" fill="${BC.deep}" opacity=".28" filter="url(#${id}b4)"/>
        <ellipse cx="60" cy="96" rx="7" ry="5" fill="${BC.deep}" opacity=".35" filter="url(#${id}b2)"/>
        ${armShadow(-1, arms[0])}${armShadow(1, arms[1])}
        <ellipse cx="40" cy="31" rx="15" ry="8" transform="rotate(-28 40 31)" fill="#fff" opacity=".42" filter="url(#${id}b4)"/>
        <path d="${BODY}" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="2" transform="translate(1.2 1.2)"/>
      </g>
      <g transform="rotate(-8 57 57)">
        <rect x="31" y="39.5" width="52" height="41" rx="15" fill="${BC.deep}" opacity=".35" filter="url(#${id}b2)"/>
        <rect x="31" y="37" width="52" height="41" rx="15" fill="url(#${id}tile)"/>
        <g clip-path="url(#${id}t)"><rect x="31" y="37" width="52" height="41" rx="15" fill="none" stroke="#5A6FB8" stroke-opacity=".38" stroke-width="5" filter="url(#${id}b1)" transform="translate(0 1.6)"/></g>
        <rect x="35" y="61.5" width="8.5" height="4.6" rx="2.3" fill="${BC.blush}" opacity="${blushOn ? .6 : 0}" filter="url(#${id}b1)"/><rect x="71.5" y="61.5" width="8.5" height="4.6" rx="2.3" fill="${BC.blush}" opacity="${blushOn ? .6 : 0}" filter="url(#${id}b1)"/>
        <g class="eyes">${E[mood] || E.happy}</g>${B[mood] || ''}${M[mood] || M.happy}${veins}${tears}</g>
    </g>${arm(-1, arms[0])}${arm(1, arms[1])}</g>${zz}`;
  if (o.raw) return inner;
  return `<svg class="bloop m-${mood}" width="${s}" height="${s}" viewBox="0 -4 120 124" aria-hidden="true">${inner}</svg>`;
}

const HOME_COLS = [
  { id: 'focus', name: 'Deep focus', blurb: 'A timer, your day and progress, side by side.', ids: ['focus', 'agenda', 'progress', 'tasks'], bg: 'linear-gradient(150deg,#FFE6D9,#FFD2BD)', ink: '#7A2E10' },
  { id: 'calm', name: 'Calm desk', blurb: 'Slow, quiet things to glance at.', ids: ['sky', 'plant', 'orb', 'candle'], bg: 'linear-gradient(150deg,#E3EAFF,#CFDBFF)', ink: '#1E3A8A' },
  { id: 'delight', name: 'Little delights', blurb: 'Small surprises that make you smile.', ids: ['duck', 'mood', 'capsule', 'quote'], bg: 'linear-gradient(150deg,#FFF3C9,#FFE48F)', ink: '#6B4E00' },
  { id: 'life', name: 'Life admin', blurb: 'Money, habits and the list that never ends.', ids: ['expenses', 'habits', 'reading', 'countdown'], bg: 'linear-gradient(150deg,#DDF7E6,#C2F0D3)', ink: '#14532D' }
];
const HOME_PICKS = ['sky', 'focus', 'candle', 'habits', 'mood', 'clock', 'plant'];
let HOME_COL = null;
function homeGuide() {
  const h = new Date().getHours(), L = layoutOf(), ses = S.session && getW(S.session.wid) && !TEMP.has(S.session.wid) ? getW(S.session.wid) : null;
  const mine = S.widgets.filter(w => !w.archived), onDesk = L.items.length;
  const steps = [['Make a widget', mine.length > 0], ['Make it yours in the Studio', mine.some(w => (w.updated || 0) - (w.created || 0) > 2000)], ['Put it on your desktop', onDesk > 0]];
  const done = steps.filter(s => s[1]).length;
  let mood = 'happy', pose = 'wave', line, acts;
  if (h < 5 || h >= 23) { mood = 'sleepy'; pose = 'idle' }
  if (!S.settings.onboarded && !mine.length) { line = 'Hi, I’m Bloop. I’ll help you make your desktop yours. Want the one-minute tour?'; acts = `<button class="btn pri" data-ob>${ic('sparkles', 16)}Take the tour</button><button class="btn" data-nav="discover">${ic('compass', 16)}Browse widgets</button>` }
  else if (ses) { pose = 'point'; line = `Want to keep going on “${esc(ses.name)}”? You left it ${ago(ses.updated)}.`; acts = `<button class="btn pri" data-nav="studio:${esc(ses.id)}">${ic('pen', 16)}Continue editing</button><button class="btn" data-new>${ic('plus', 16)}New widget</button>` }
  else if (!mine.length) { line = 'Your shelf is empty. Start from a template, or draw one from scratch. Your first one takes about a minute.'; acts = `<button class="btn pri" data-nav="discover">${ic('compass', 16)}Pick a template</button><button class="btn" data-new>${ic('plus', 16)}Start from scratch</button>` }
  else if (!onDesk) { pose = 'hold'; line = `You have ${mine.length} widget${mine.length > 1 ? 's' : ''}, but your desktop is still empty. Shall we place them?`; acts = `<button class="btn pri" data-nav="desktop">${ic('monitor', 16)}Open Desktop Studio</button><button class="btn" data-nav="widgets">${ic('widgets', 16)}My widgets</button>` }
  else { pose = 'cheer'; line = h < 12 ? 'Good morning! Your desk is set. Today’s pick is below if you want something new.' : h < 18 ? 'Afternoon! Everything’s running. Need a timer, or something fun?' : 'Evening. Your widgets will keep the lights on. Try something calm?'; acts = `<button class="btn pri" data-new>${ic('plus', 16)}New widget</button><button class="btn" data-nav="discover">${ic('compass', 16)}Discover</button>` }
  const g = sysVal('greeting', { data: {}, elements: [] });
  return `<section class="hg">
    <div class="hg-b"><div class="hg-bloop">${bloop(mood, { size: 170, pose })}</div></div>
    <div class="hg-t"><span class="eyebrow">${esc(g)}</span><div class="hg-say"><p>${line}</p></div><div class="row" style="gap:8px;flex-wrap:wrap">${acts}</div></div>
    <div class="hg-steps" aria-label="Getting started, ${done} of 3 done"><div class="hg-ring" style="--p:${done / 3 * 100}"><b>${done}/3</b></div><div><b class="hg-st">Getting started</b>${steps.map(([l, ok]) => `<div class="hg-s ${ok ? 'ok' : ''}"><i>${ok ? ic('check', 12) : ''}</i>${l}</div>`).join('')}</div></div>
  </section>`;
}
function homeDash() {
  const L = layoutOf(), d = deskSize(), recent = S.widgets.filter(w => !w.archived).sort((a, b) => (b.pinned - a.pinned) || (b.updated - a.updated)).slice(0, 4);
  const mon = `<div class="mon ${wallClass(L)}" style="aspect-ratio:${d.w}/${d.h};${wallCss(L)}">${L.items.filter(i => i.vis && monOf(i) === primaryMon()).map(i => { const s = SIZES[i.size]; return `<div style="position:absolute;left:${i.x / d.w * 100}%;top:${i.y / d.h * 100}%;width:${s.w / d.w * 100}%;height:${s.h / d.h * 100}%;border-radius:10%;background:rgba(255,255,255,.85);box-shadow:0 3px 8px rgba(0,0,0,.2)"></div>` }).join('')}${L.items.length ? '' : `<div class="hd-me"><span>${ic('monitor', 14)}Nothing on your desktop yet</span></div>`}<div class="tb"><i></i><i></i><i></i><i></i></div></div>`;
  return `<section class="sec"><div class="sech"><h2>Your space</h2></div><div class="hdash">
    <div class="card hd-c"><div class="hd-h"><div><b>On your desktop</b><small>${esc(L.name)} · ${L.items.length} widget${L.items.length === 1 ? '' : 's'}</small></div><button class="btn sm" data-nav="desktop">${ic('monitor', 15)}Arrange</button></div>${mon}
      ${S.layouts.length > 1 ? `<div class="seg hd-l" role="group" aria-label="Desktop layouts">${S.layouts.slice(0, 4).map(l => `<button data-hl="${l.id}" aria-pressed="${l.id === L.id}">${esc(l.name)}</button>`).join('')}</div>` : ''}</div>
    <div class="card hd-c"><div class="hd-h"><div><b>Recently edited</b><small>${S.widgets.filter(w => !w.archived).length} widgets on this device</small></div><button class="btn sm gh" data-nav="widgets">All ${ic('chev', 14)}</button></div>
      ${recent.length ? `<div class="hd-r">${recent.map(w => `<button class="hd-ri" data-nav="studio:${esc(w.id)}"><span class="hd-th">${thumbBox(w, w.base || 'm', 56, 40)}</span><span class="hd-rt"><b>${esc(w.name)}</b><small>${ago(w.updated)}</small></span>${ic('chev', 14)}</button>`).join('')}</div>` : `<div class="hd-e">${ic('widgets', 22)}<span>Widgets you make or add show up here.</span></div>`}</div>
    <div class="card hd-c hd-q"><div class="hd-h"><div><b>Quick start</b><small>Pick up where you want</small></div></div>
      <div class="hd-qg"><button data-new>${ic('plus', 20)}<span>New widget</span></button><button data-nav="discover">${ic('compass', 20)}<span>Templates</span></button><button data-nav="studio">${ic('pen', 20)}<span>Studio</span></button><button data-nav="desktop">${ic('monitor', 20)}<span>Desktop</span></button></div></div>
  </div></section>`;
}
function homePick() {
  const day = Math.floor(Date.now() / 864e5), id = HOME_PICKS[day % HOME_PICKS.length], t = TPL.find(x => x.id === id) || TPL[0], w = tplWidget(t.id);
  const acc = (t.custom && t.custom.accent) || '#2F6BFF';
  return `<section class="sec"><div class="sech"><div><h2>Today’s pick</h2><p class="mut" style="margin-top:3px">One widget, chosen fresh every day.</p></div><button class="btn sm gh" data-nav="discover">Discover ${ic('chev', 14)}</button></div>
    <div class="hp" style="--pa:${acc}"><div class="hp-t"><span class="bdg">${ic(t.sig ? 'sparkles' : 'star', 12)}${t.sig ? 'Signature' : esc(t.cat)}</span><h3>${esc(t.name)}</h3><p>${esc(t.desc || '')}</p><div class="row" style="gap:8px"><button class="btn pri" data-tpl="${t.id}">${ic('plus', 16)}Get this widget</button></div></div>
    <div class="hp-w" aria-label="Live preview. Try it.">${thumbBox(w, t.base, 380, 300, 'live')}</div></div></section>`;
}
function homeCols() {
  return `<section class="sec"><div class="sech"><div><h2>Collections</h2><p class="mut" style="margin-top:3px">Widgets that look and work well together.</p></div></div>
    <div class="hc">${HOME_COLS.map(c => `<button class="hc-c ${HOME_COL === c.id ? 'on' : ''}" data-hcol="${c.id}" style="background:${c.bg};color:${c.ink}" aria-expanded="${HOME_COL === c.id}"><span class="hc-n">${esc(c.name)}</span><span class="hc-b">${esc(c.blurb)}</span><span class="hc-th">${c.ids.slice(0, 3).map((id, i) => { const t = TPL.find(x => x.id === id); return t ? `<span class="hc-ti" style="--i:${i}">${thumbBox(tplWidget(id), 's', 64, 64)}</span>` : '' }).join('')}</span><span class="hc-k">${c.ids.length} widgets ${ic('chevDown', 13)}</span></button>`).join('')}</div>
    <div id="hcolbox">${HOME_COL ? (() => { const c = HOME_COLS.find(x => x.id === HOME_COL); return `<div class="grid-cards" style="margin-top:14px">${c.ids.map(id => TPL.find(t => t.id === id)).filter(Boolean).map(t => tCard(t)).join('')}</div>` })() : ''}</div></section>`;
}
VIEWS.home = main => {
  main.innerHTML = `<div class="page home2">${homeGuide()}${homeDash()}${homePick()}${homeCols()}
  <section class="sec"><div class="sech"><div><h2>Signature widgets</h2><p class="mut" style="margin-top:3px">Twelve originals you won’t find anywhere else. All of them are live; try them.</p></div><button class="btn sm gh" data-sigall>See all 12 ${ic('chev', 14)}</button></div>
    <div class="grid-cards">${['candle', 'fossil', 'battery', 'sky'].map(id => tCard(TPL.find(t => t.id === id))).join('')}</div></section>
  <section class="sec"><div class="sech"><h2>Browse by category</h2></div><div class="cats">${CATS.map(([c, i, col]) => `<button class="cat" data-cat="${c}"><span class="ci" style="background:${col}1f;color:${col}">${ic(i, 18)}</span><span><b>${c}</b><br><small>${TPL.filter(t => t.cat === c).length} templates</small></span></button>`).join('')}</div></section></div>`;
  main.querySelectorAll('[data-cat]').forEach(b => b.onclick = () => { DISC.cat = b.dataset.cat; go('discover') });
  const sa = main.querySelector('[data-sigall]'); if (sa) sa.onclick = () => { DISC.filter = 'sig'; DISC.cat = 'All'; go('discover') };
  const ob = main.querySelector('[data-ob]'); if (ob) ob.onclick = () => onboarding();
  main.querySelectorAll('[data-hl]').forEach(b => b.onclick = () => { S.activeLayout = b.dataset.hl; persist(); try { queueDeskSync() } catch (e) { } go('home') });
  main.querySelectorAll('[data-hcol]').forEach(b => b.onclick = () => { HOME_COL = HOME_COL === b.dataset.hcol ? null : b.dataset.hcol; const y = main.scrollTop; go('home'); $('#view').scrollTop = y });
  const bl = main.querySelector('.hg-bloop'); if (bl) { bl.onclick = () => { bl.classList.remove('hop'); void bl.offsetWidth; bl.classList.add('hop') };
    const svg = bl.querySelector('svg'); const blink = () => { if (!document.contains(svg)) return; svg.classList.add('blink'); setTimeout(() => svg.classList.remove('blink'), 140); setTimeout(blink, 2600 + Math.random() * 3200) }; setTimeout(blink, 1800) }
};

