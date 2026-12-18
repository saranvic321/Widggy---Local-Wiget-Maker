/* ================= 0.9 Discover catalogue: useful and playful widgets, a desk pet, and more ================= */
CATS.push(['Health', 'heart', '#30D158'], ['Playful', 'sparkles', '#FF5A1F']);

/* ---------- World clocks ---------- */
function wcRows(w, el) {
  const now = new Date(), here = now.getTimezoneOffset();
  return String(el.p.cities || '').split(',').map(x => x.trim()).filter(Boolean).slice(0, 6).map(x => {
    const [name, tz] = x.split('|').map(s => s.trim()); let t = '—', d = '', day = true;
    try {
      const f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: !el.p.h24 }); t = f.format(now).replace(/\s?(AM|PM)/, m => `<small>${m.trim()}</small>`);
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', hourCycle: 'h23', day: 'numeric', month: 'numeric', year: 'numeric', minute: 'numeric' }).formatToParts(now).reduce((o, p) => (o[p.type] = p.value, o), {});
      const there = Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute), diff = Math.round((there - (now.getTime() - here * 60e3)) / 36e5);
      d = diff === 0 ? 'Same time' : (diff > 0 ? '+' : '') + diff + ' h'; const hh = +parts.hour; day = hh >= 7 && hh < 19;
    } catch (e) { d = 'Unknown zone' }
    return `<div class="wc-r"><span class="wc-d ${day ? 'day' : 'night'}"></span><span class="wc-n"><b>${esc(name || tz)}</b><small>${esc(d)}</small></span><span class="wc-t">${t}</span></div>`;
  }).join('');
}
COMP.worldclock = { name: 'World clocks', icon: 'clock', cat: 'Time', d: [320, 140], fs: 22, p: { cities: 'London|Europe/London, Tokyo|Asia/Tokyo, New York|America/New_York', h24: false },
  props: [['cities', 'Cities (Name|Time zone, comma separated)', 'textarea'], ['h24', '24-hour clock', 'bool']], about: 'Several cities at once, with day or night and the time difference',
  r: (w, el) => `<div class="wc" data-dyn="1">${wcRows(w, el)}</div>`, dyn: (w, el, n) => { const h = wcRows(w, el); if (n.dataset.h !== h) { n.innerHTML = h; n.dataset.h = h } } };

/* ---------- Crypto prices (CoinGecko, only with online data on) ---------- */
const CG = { at: 0, data: null, busy: 0 };
try { const c = JSON.parse(localStorage.getItem('widggy.cg') || 'null'); if (c) Object.assign(CG, c) } catch (e) { }
async function cgFetch(ids) {
  if (CG.busy || !S.settings.online) return; CG.busy = 1;
  try { const r = await fetch('https://api.coingecko.com/api/v3/simple/price?vs_currencies=usd&include_24hr_change=true&ids=' + encodeURIComponent(ids)); const j = await r.json(); CG.data = { ...(CG.data || {}), ...j }; CG.at = Date.now(); localStorage.setItem('widggy.cg', JSON.stringify({ at: CG.at, data: CG.data })) } catch (e) { CG.err = String(e.message || e) }
  CG.busy = 0; repaintUsing(/"type":"crypto"/);
}
const CG_SAMPLE = { bitcoin: { usd: 97250, usd_24h_change: 1.8 }, ethereum: { usd: 3620, usd_24h_change: -0.9 }, solana: { usd: 212.4, usd_24h_change: 3.2 } };
const CG_SYM = { bitcoin: 'BTC', ethereum: 'ETH', solana: 'SOL', dogecoin: 'DOGE', cardano: 'ADA', ripple: 'XRP' };
COMP.crypto = { name: 'Crypto prices', icon: 'chart', cat: 'Data', d: [320, 130], fs: 15, p: { coins: 'bitcoin,ethereum,solana' }, net: 1,
  props: [['coins', 'Coins (CoinGecko ids, comma separated)', 'text']], about: 'Live prices from CoinGecko once online data is on in Settings. Not financial advice.',
  r: (w, el) => {
    const ids = String(el.p.coins || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean).slice(0, 5); if (S.settings.online && Date.now() - CG.at > 5 * 60e3) cgFetch(ids.join(','));
    const live = CG.data && ids.some(i => CG.data[i]), src = live ? CG.data : CG_SAMPLE;
    return `<div class="cg">${ids.map(i => { const d = src[i]; if (!d) return `<div class="cg-r"><b>${esc(CG_SYM[i] || i.toUpperCase())}</b><span class="mut">—</span></div>`; const ch = d.usd_24h_change || 0; return `<div class="cg-r"><b>${esc(CG_SYM[i] || i.slice(0, 4).toUpperCase())}</b><span class="cg-p">$${d.usd >= 1000 ? Math.round(d.usd).toLocaleString('en-US') : d.usd.toLocaleString('en-US', { maximumFractionDigits: 2 })}</span><span class="cg-c ${ch >= 0 ? 'up' : 'dn'}">${ch >= 0 ? '▲' : '▼'} ${Math.abs(ch).toFixed(1)}%</span></div>` }).join('')}
      <div class="cg-n">${live ? 'CoinGecko · updated ' + ago(CG.at) : 'Sample prices · turn on online data in Settings'}</div></div>`;
  } };

/* ---------- Photo frame (your own images, stored on this device) ---------- */
COMP.frame = { name: 'Photo frame', icon: 'image', cat: 'Decor', d: [170, 170], fs: 13, p: { every: 12 },
  props: [['every', 'Seconds per photo', 'number']], about: 'Cycles through images you add in Studio → Assets, with a slow zoom',
  r: (w, el) => {
    const imgs = (S.assets || []).filter(a => a.src); if (!imgs.length) return `<div class="pf3 empty">${ic('image', 26)}<b>Your photos here</b><span>Add images in Studio → Assets</span></div>`;
    const i = Math.floor(Date.now() / 1000 / Math.max(4, +el.p.every || 12)) % imgs.length;
    return `<div class="pf3" data-dyn="1" data-i="${i}"><img src="${esc(imgs[i].src)}" alt="${esc(imgs[i].name || 'Photo')}"></div>`;
  },
  dyn: (w, el, n) => { const imgs = (S.assets || []).filter(a => a.src); if (!imgs.length) return; const i = Math.floor(Date.now() / 1000 / Math.max(4, +el.p.every || 12)) % imgs.length; if (+n.dataset.i !== i) { n.dataset.i = i; const im = n.querySelector('img'); im.style.opacity = 0; setTimeout(() => { im.src = imgs[i].src; im.style.opacity = 1; im.style.animation = 'none'; void im.offsetWidth; im.style.animation = '' }, 400) } } };

/* ---------- Aquarium ---------- */
const FISH = (c1, c2) => `<svg viewBox="0 0 60 34"><path d="M8 17C14 5 34 3 46 17 34 31 14 29 8 17Z" fill="${c1}"/><path d="M46 17 58 6V28Z" fill="${c2}"/><path d="M22 9Q27 17 22 25" stroke="${c2}" stroke-width="2" fill="none" opacity=".6"/><circle cx="15" cy="14.5" r="2.6" fill="#0B1330"/><circle cx="14.2" cy="13.7" r=".9" fill="#fff"/></svg>`;
COMP.aquarium = { name: 'Aquarium', icon: 'droplet', cat: 'Decor', d: [360, 170], fs: 12, p: {}, props: [], about: 'Fish drift by. Tap the water to drop in some food',
  r: (w, el) => `<div class="aq" data-aq="1"><div class="aq-l"></div>
    <i class="aq-f f1">${FISH('#FF9F0A', '#FF6B2C')}</i><i class="aq-f f2">${FISH('#5AC8FA', '#2F8CFF')}</i><i class="aq-f f3">${FISH('#FF6B9A', '#E8457A')}</i><i class="aq-f f4">${FISH('#FFD60A', '#F0A500')}</i>
    ${Array.from({ length: 7 }, (_, i) => `<i class="aq-b" style="left:${8 + i * 13}%;animation-delay:${(i * 1.7) % 6}s;animation-duration:${5 + (i % 3)}s"></i>`).join('')}
    <svg class="aq-p" viewBox="0 0 360 60" preserveAspectRatio="none"><path d="M0 60V44Q40 36 80 46T170 42T260 47T360 40V60Z" fill="#E9D7A8"/><path d="M40 46Q30 20 44 4M44 46Q56 22 50 10M300 44Q288 18 304 2M306 44Q318 26 312 12" stroke="#34C759" stroke-width="5" fill="none" stroke-linecap="round"/></svg></div>` };
document.addEventListener('pointerdown', e => { const a = e.target.closest && e.target.closest('[data-aq]'); if (!a || !a.closest('[data-live]')) return; const r = a.getBoundingClientRect(); for (let i = 0; i < 6; i++) { const f = document.createElement('i'); f.className = 'aq-food'; f.style.left = (e.clientX - r.left + (Math.random() - .5) * 30) + 'px'; f.style.animationDelay = i * 60 + 'ms'; a.appendChild(f); setTimeout(() => f.remove(), 3200) } a.classList.add('feed'); clearTimeout(a._t); a._t = setTimeout(() => a.classList.remove('feed'), 3000) });

/* ---------- Weather scene: rain or snow over hills, tap to switch ---------- */
COMP.scene = { name: 'Rain or snow', icon: 'cloud', cat: 'Decor', d: [360, 170], fs: 12, p: { kind: 'rain' }, props: [['kind', 'Weather', 'select:rain,snow']], about: 'A quiet window of rain or snow. Tap it to switch',
  r: (w, el) => { const k = el.p.kind === 'snow' ? 'snow' : 'rain'; return `<div class="sc sc-${k}" data-scene="1">${Array.from({ length: k === 'snow' ? 34 : 46 }, (_, i) => `<i style="left:${(i * 37) % 100}%;top:${k === 'snow' ? -10 : ((i * 53) % 95) - 12}%;--o:${.55 + (i % 5) * .09};animation-delay:-${((i * 0.37) % (k === 'snow' ? 6 : 1.1)).toFixed(2)}s;animation-duration:${k === 'snow' ? 5 + (i % 4) : .7 + (i % 3) * .15}s;opacity:${.55 + (i % 5) * .09}"></i>`).join('')}
    <svg class="sc-h" viewBox="0 0 360 70" preserveAspectRatio="none"><path d="M0 70V40Q60 14 130 34T250 26T360 30V70Z" fill="${k === 'snow' ? '#E7EEF8' : '#2B3A55'}"/><path d="M0 70V52Q80 36 170 50T360 44V70Z" fill="${k === 'snow' ? '#FFFFFF' : '#1E2A40'}"/><g fill="${k === 'snow' ? '#FFD27A' : '#FFD27A'}"><rect x="232" y="40" width="5" height="5" rx="1"/><rect x="242" y="40" width="5" height="5" rx="1"/></g></svg></div>` } };
document.addEventListener('click', e => { const sc = e.target.closest && e.target.closest('[data-scene]'); if (!sc || !sc.closest('[data-live]')) return; const host = sc.closest('[data-eid]'), wg = sc.closest('[data-wid]'); if (!host || !wg) return; const w = getW(wg.dataset.wid) || null; const el = w && w.elements.find(x => x.id === host.dataset.eid); if (!el) { sc.classList.toggle('sc-snow'); return } el.p.kind = el.p.kind === 'snow' ? 'rain' : 'snow'; persist(); repaintUsing(/"type":"scene"/) });

/* ---------- Daily fortune or dare: tap the card to flip it ---------- */
const FORTUNES = ['A small thing you finish today will matter more than a big thing you start.', 'Someone is about to be glad you replied.', 'The bug is in the line you were sure about.', 'Drink some water. The future is hydrated.', 'Your next idea arrives while you are doing the dishes.', 'Today rewards the person who asks one more question.', 'Close three tabs. Feel lighter.', 'A good walk will solve the thing a long meeting could not.', 'The draft is better than you think. Ship it.', 'Luck is a tidy desk with a door left open.', 'You will find the file on the first search today.', 'Be the calm in someone’s group chat.'];
const DARES = ['Send a thank-you to someone who helped you this month.', 'Stand up and stretch for one full minute.', 'Write down one thing you are proud of today.', 'Tidy one drawer. Just one.', 'Take a photo of something blue.', 'Learn one word in a language you don’t speak.', 'Compliment a stranger’s work online.', 'Drink a full glass of water, now.', 'Put your phone in another room for 30 minutes.', 'Sketch your desk in 60 seconds.', 'Unsubscribe from one email list.', 'Call someone instead of texting.'];
COMP.fortune = { name: 'Daily surprise', icon: 'gift', cat: 'Fun', d: [170, 170], fs: 14, p: { kind: 'fortune' }, props: [['kind', 'Surprise', 'select:fortune,dare']], about: 'A new fortune or tiny dare each day. Tap to flip the card',
  r: (w, el) => { const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60e3) / 864e5), dare = el.p.kind === 'dare', L = dare ? DARES : FORTUNES, t = L[(day * 7 + (dare ? 3 : 0)) % L.length];
    const flipped = wData(w).vars['flip_' + el.id] === day;
    return `<button class="ft ${flipped ? 'on' : ''}" data-ft="${el.id}" aria-label="${flipped ? esc(t) : 'Tap to reveal today’s ' + (dare ? 'dare' : 'fortune')}"><span class="ft-in"><span class="ft-f">${bloop(dare ? 'smug' : 'wink', { size: 70, pose: dare ? 'point' : 'wave' })}<b>Today’s ${dare ? 'dare' : 'fortune'}</b><small>Tap to reveal</small></span><span class="ft-b"><small>${dare ? 'Dare' : 'Fortune'} · ${new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</small><b>${esc(t)}</b></span></span></button>` } };
document.addEventListener('click', e => { const b = e.target.closest && e.target.closest('[data-ft]'); if (!b || !b.closest('[data-live]')) return; const wg = b.closest('[data-wid]'), w = wg && getW(wg.dataset.wid); const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60e3) / 864e5); b.classList.toggle('on'); if (w) { wData(w).vars['flip_' + b.dataset.ft] = b.classList.contains('on') ? day : 0; persist() } });

/* ---------- Reflex game: wait for green, then tap ---------- */
COMP.reflex = { name: 'Reflex', icon: 'zap', cat: 'Fun', d: [170, 170], fs: 14, p: {}, props: [], about: 'Tap when Bloop turns green. Beat your best time',
  r: (w, el) => { const best = +wData(w).vars['rx_' + el.id] || 0; return `<button class="rx" data-rx="${el.id}" data-st="idle"><span class="rx-b">${bloop('focus', { size: 76 })}</span><b class="rx-t">Tap to start</b><small class="rx-s">${best ? 'Best ' + best + ' ms' : 'How fast are you?'}</small></button>` } };
document.addEventListener('pointerdown', e => {
  const b = e.target.closest && e.target.closest('[data-rx]'); if (!b || !b.closest('[data-live]')) return; e.preventDefault();
  const T = b.querySelector('.rx-t'), Sx = b.querySelector('.rx-s'), wg = b.closest('[data-wid]'), w = wg && getW(wg.dataset.wid), key = 'rx_' + b.dataset.rx;
  const st = b.dataset.st;
  if (st === 'idle' || st === 'done' || st === 'early') { b.dataset.st = 'wait'; T.textContent = 'Wait for green…'; Sx.textContent = 'Don’t tap yet'; clearTimeout(b._t); b._t = setTimeout(() => { b.dataset.st = 'go'; b._go = performance.now(); T.textContent = 'Tap!'; Sx.textContent = '' }, 1200 + Math.random() * 2600); return }
  if (st === 'wait') { clearTimeout(b._t); b.dataset.st = 'early'; T.textContent = 'Too soon!'; Sx.textContent = 'Tap to try again'; return }
  if (st === 'go') { const ms = Math.round(performance.now() - b._go); b.dataset.st = 'done'; T.textContent = ms + ' ms'; let best = w ? +wData(w).vars[key] || 0 : 0; if (!best || ms < best) { best = ms; if (w) { wData(w).vars[key] = ms; persist() } Sx.textContent = 'New best!'; b.classList.remove('hopx'); void b.offsetWidth; b.classList.add('hopx') } else Sx.textContent = 'Best ' + best + ' ms · tap again' }
}, true);

/* ---------- Daily sliding puzzle ---------- */
function slideNew(seed) { let a = [1, 2, 3, 4, 5, 6, 7, 8, 0], z = 8, r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let i = 0; i < 60; i++) { const nb = [z - 3, z + 3, z % 3 ? z - 1 : -1, z % 3 < 2 ? z + 1 : -1].filter(x => x >= 0 && x < 9); const n = nb[Math.floor(rnd() * nb.length)]; [a[z], a[n]] = [a[n], a[z]]; z = n } return a }
COMP.slide = { name: 'Daily puzzle', icon: 'grid', cat: 'Fun', d: [170, 170], fs: 18, p: {}, props: [], about: 'A new 8-tile sliding puzzle every day. Put 1 to 8 in order',
  r: (w, el) => { const day = Math.floor(Date.now() / 864e5), d = wData(w).vars, key = 'sl_' + el.id; let st = d[key]; try { st = JSON.parse(st) } catch (e) { st = null } if (!st || st.day !== day) st = { day, a: slideNew(day % 1000 + 7), m: 0 };
    const won = st.a.join('') === '123456780';
    return `<div class="sl ${won ? 'won' : ''}" data-sl="${el.id}" data-st='${esc(JSON.stringify(st))}'><div class="sl-g">${st.a.map((v, i) => v ? `<button class="sl-t" data-i="${i}">${v}</button>` : '<i class="sl-e"></i>').join('')}</div><small class="sl-m">${won ? 'Solved in ' + st.m + ' moves' : st.m + ' moves'}</small></div>` } };
document.addEventListener('click', e => { const t = e.target.closest && e.target.closest('.sl-t'); if (!t || !t.closest('[data-live]')) return; const box = t.closest('[data-sl]'); let st; try { st = JSON.parse(box.dataset.st) } catch (_) { return } if (st.a.join('') === '123456780') return;
  const i = +t.dataset.i, z = st.a.indexOf(0); if (!((Math.abs(i - z) === 3) || (Math.abs(i - z) === 1 && Math.floor(i / 3) === Math.floor(z / 3)))) { t.classList.remove('no'); void t.offsetWidth; t.classList.add('no'); return }
  [st.a[i], st.a[z]] = [st.a[z], st.a[i]]; st.m++; const wg = box.closest('[data-wid]'), w = wg && getW(wg.dataset.wid); if (w) { wData(w).vars['sl_' + box.dataset.sl] = JSON.stringify(st); persist() }
  const won = st.a.join('') === '123456780'; box.dataset.st = JSON.stringify(st); box.classList.toggle('won', won);
  box.querySelector('.sl-g').innerHTML = st.a.map((v, k) => v ? `<button class="sl-t" data-i="${k}">${v}</button>` : '<i class="sl-e"></i>').join(''); box.querySelector('.sl-m').textContent = won ? 'Solved in ' + st.m + ' moves' : st.m + ' moves' });

/* ---------- Desk pet: Bloop. In a widget he wanders; on the desktop he walks along the taskbar ---------- */
const PET_LINES = ['Hi!', 'Hehe.', 'Boop!', 'Need a break?', 'Drink water!', 'You’re doing great.', 'Wheee!', 'I live here now.', '*happy wobble*'];
COMP.pet = { name: 'Desk pet', icon: 'smile', cat: 'Fun', d: [360, 120], fs: 12, p: { name: 'Bloop' }, props: [['name', 'Pet name', 'text']], about: 'Bloop wanders around. On your desktop he walks along the taskbar. Tap him',
  r: (w, el) => { const h = new Date().getHours(), night = h < 6 || h >= 23; return `<div class="pet ${night ? 'sleep' : ''}" data-pet="1"><div class="pet-m"><div class="pet-f"><div class="pet-b">${bloop(night ? 'sleepy' : 'happy', { size: 96 })}</div></div><span class="pet-say"></span></div></div>` } };
document.addEventListener('click', e => { const p = e.target.closest && e.target.closest('[data-pet] .pet-b'); if (!p || !p.closest('[data-live]')) return; const pet = p.closest('.pet'), say = pet.querySelector('.pet-say'); p.classList.remove('hop'); void p.offsetWidth; p.classList.add('hop');
  say.textContent = PET_LINES[Math.floor(Math.random() * PET_LINES.length)]; say.classList.add('on'); clearTimeout(say._t); say._t = setTimeout(() => say.classList.remove('on'), 1800);
  const svg = p.querySelector('svg'); if (svg) { svg.classList.add('blink'); setTimeout(() => svg.classList.remove('blink'), 140) } });
setInterval(() => document.querySelectorAll('.pet .pet-b svg, .ft .bloop, .rx .bloop').forEach(s => { if (Math.random() < .3) { s.classList.add('blink'); setTimeout(() => s.classList.remove('blink'), 140) } }), 1600);

Object.assign(TRIG_BY_TYPE, { worldclock: [], crypto: [], frame: [], aquarium: [], scene: [], fortune: [], reflex: [], slide: [], pet: [] });

/* ---------- the new templates ---------- */
const W4 = (id, o) => ({ id, preset: 'widggy', dark: 'auto', ...o });
const TIMER_LOOP = (mins, title, body) => [RX('timerDone', 'notify', { title, body }), RX('timerDone', 'timerReset', { target: '' }), RX('timerDone', 'timerStart', { target: '' })];
const CAT_TPL = [
  W4('nextmeet', { name: 'Next meeting', cat: 'Productivity', base: 'm', custom: { accent: '#FF3B30' }, desc: 'Your next event from Windows Calendar and how long until it starts.',
    els: [E('text', 20, 18, 200, 16, { text: 'Next up · {{cal.nextTime}}' }, { fs: 12.5, color: 'accent', fw: 650 }), E('heading', 20, 38, 320, 30, { text: '{{cal.nextTitle}}' }, { fs: 22 }),
      E('stat', 20, 84, 220, 66, { label: 'Starts in', value: '{{cal.nextIn}}', unit: '' }, { fs: 38 }), E('icon', 300, 108, 40, 40, { icon: 'calendar' }, { color: 'accent' })] }),
  W4('worldclocks', { name: 'World clocks', cat: 'Utilities', base: 'm', custom: { accent: '#0A84FF' }, desc: 'Three cities at a glance, with day or night and the time difference.',
    els: [E('worldclock', 16, 14, 328, 142, { cities: 'London|Europe/London, Tokyo|Asia/Tokyo, New York|America/New_York' }, { fs: 22 })] }),
  W4('crypto', { name: 'Crypto prices', cat: 'Utilities', base: 'm', custom: { accent: '#FF9F0A' }, desc: 'Bitcoin, Ethereum and Solana from CoinGecko, refreshed every 5 minutes. Not financial advice.', req: ['net'],
    els: [E('crypto', 16, 14, 328, 142, { coins: 'bitcoin,ethereum,solana' }, { fs: 15 })] }),
  W4('sysmini', { name: 'Battery & CPU', cat: 'Utilities', base: 's', custom: { accent: '#30D158' }, desc: 'Battery and CPU load in a small square.', req: ['perm'],
    els: [E('dial', 16, 14, 138, 98, { value: 'sys.bat', max: '100', ticks: 40, label: '{{sys.bat}}%', sub: 'battery' }, { fs: 24 }), E('stat', 18, 118, 134, 40, { label: '', value: 'sys.cpu', unit: '% CPU' }, { fs: 22 })] }),
  W4('nowplaying', { name: 'Now playing', cat: 'Entertainment', base: 's', custom: { accent: '#FF2D55' }, desc: 'The song playing on Windows, with play and pause.', req: ['perm'],
    els: [E('shape', 16, 16, 52, 52, { shape: 'rect' }, { bg: 'accent', r: 14, fillType: 'grad', bg2: '#FF9F0A', ga: 135 }), E('icon', 30, 30, 24, 24, { icon: 'music' }, { color: 'on' }),
      E('button', 108, 20, 46, 46, { label: '', icon: 'play', v: 'solid' }, { r: 23 }, { ix: [RX('click', 'media', { cmd: 'playpause' })] }),
      E('heading', 16, 84, 140, 20, { text: '{{media.title}}' }, { fs: 14 }), E('text', 16, 106, 140, 16, { text: '{{media.artist}}' }, { fs: 12, color: 'muted' }), E('progress', 16, 140, 138, 4, { value: 'media.pos', max: 'max(media.dur,1)' })] }),
  W4('photoframe', { name: 'Photo frame', cat: 'Personal', base: 's', custom: { accent: '#FF9F0A', radius: 24 }, desc: 'Your own photos, one after another with a slow zoom. Stored only on this device.',
    els: [E('frame', 0, 0, 170, 170, { every: 12 })] }),
  W4('standup', { name: 'Stand up', cat: 'Health', base: 'm', custom: { accent: '#30D158' }, desc: 'Every 45 minutes, a nudge to stand and stretch. Starts again on its own.',
    els: [E('dial', 12, 12, 146, 146, { value: 'timer.left/60', max: '45', ticks: 45, label: '{{timer.min}}', sub: 'min to stand' }, { fs: 32 }), E('text', 178, 20, 166, 16, { text: 'Stand-up reminder' }, { fs: 12.5, color: 'muted', fw: 600 }),
      E('timer', 176, 40, 170, 96, { min: 45, controls: true }, { fs: 40 }, { ix: TIMER_LOOP(45, 'Time to stand up', 'Stretch, walk, refill your water. Back in 2 minutes.') })] }),
  W4('eyebreak', { name: 'Eye break 20-20-20', cat: 'Health', base: 's', custom: { accent: '#5AC8FA' }, desc: 'Every 20 minutes, look at something 20 feet away for 20 seconds.',
    els: [E('dial', 25, 8, 120, 104, { value: 'timer.left/60', max: '20', ticks: 40, label: '{{timer.min}}', sub: 'min' }, { fs: 28 }),
      E('timer', 10, 116, 150, 44, { min: 20, controls: true, time: false }, { fs: 12 }, { ix: TIMER_LOOP(20, 'Eye break', 'Look at something far away for 20 seconds.') })] }),
  W4('desk-pet', { name: 'Bloop, desk pet', cat: 'Playful', base: 'm', custom: { accent: '#6E8CFA', bgType: 'transparent', bw: 0, shadow: 'none' }, desc: 'Bloop wanders around and says hi when you tap him. Put him on your desktop and he walks along the taskbar.',
    els: [E('pet', 0, 0, 360, 170, { name: 'Bloop' })] }),
  W4('aquarium', { name: 'Aquarium', cat: 'Playful', base: 'm', custom: { accent: '#0A84FF', bgType: 'transparent', bw: 0 }, desc: 'Fish drift by and bubbles rise. Tap the water to feed them.',
    els: [E('aquarium', 0, 0, 360, 170, {})] }),
  W4('rainsnow', { name: 'Rain or snow', cat: 'Playful', base: 'm', custom: { accent: '#5AC8FA', bgType: 'transparent', bw: 0 }, desc: 'A quiet window of rain or snow over the hills. Tap it to switch.',
    els: [E('scene', 0, 0, 360, 170, { kind: 'rain' })] }),
  W4('fortune', { name: 'Daily fortune', cat: 'Playful', base: 's', custom: { accent: '#AF52DE' }, desc: 'Tap the card for today’s fortune. A new one every day.',
    els: [E('fortune', 0, 0, 170, 170, { kind: 'fortune' })] }),
  W4('dare', { name: 'Tiny dare', cat: 'Playful', base: 's', custom: { accent: '#FF5A1F' }, desc: 'One small, kind challenge a day. Tap to reveal it.',
    els: [E('fortune', 0, 0, 170, 170, { kind: 'dare' })] }),
  W4('reflex', { name: 'Reflex', cat: 'Playful', base: 's', custom: { accent: '#30D158' }, desc: 'Wait for green, then tap. Your best time is saved.',
    els: [E('reflex', 0, 0, 170, 170, {})] }),
  W4('slide', { name: 'Daily puzzle', cat: 'Playful', base: 's', custom: { accent: '#5E5CE6' }, desc: 'A fresh 8-tile sliding puzzle every day. Put 1 to 8 in order.',
    els: [E('slide', 0, 0, 170, 170, {})] })
];
CAT_TPL.forEach(t => { const i = TPL.findIndex(x => x.id === t.id); if (i >= 0) TPL[i] = t; else TPL.push(t) });
