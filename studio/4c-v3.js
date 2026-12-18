/* ================= widggy 0.8 design system =================
   One quiet look ("widggy"), light/dark that follows Windows, and four new Studio elements:
   Stat (big number + small unit), Dots, Bars and Dial. Everything stays editable in the Studio. */

FONTS.display = "'Segoe UI Variable Display','SF Pro Display','Inter Display','Inter',system-ui,sans-serif";
FONT_NAMES.display = 'Display (Segoe / SF)';

/* the new default preset goes first in the picker */
(() => {
  const old = { ...PRESETS }; Object.keys(PRESETS).forEach(k => delete PRESETS[k]);
  PRESETS.widggy = {
    name: 'widggy',
    t: { bgType: 'solid', bg: '#FFFFFF', ink: '#0B0B0D', muted: '#8A8A8E', accent: '#FF5A1F', surface: 'rgba(0,0,0,.045)', radius: 24, bw: 0, bc: 'transparent', shadow: 'soft', font: 'display', er: 12 },
    dark: { bg: '#1C1C1E', ink: '#F5F5F7', muted: '#8E8E93', surface: 'rgba(255,255,255,.07)', bw: 1, bc: 'rgba(255,255,255,.08)' }
  };
  Object.assign(PRESETS, old);
})();

/* light / dark / auto. "auto" follows the Windows theme. */
const sysDarkQ = (() => { try { return matchMedia('(prefers-color-scheme: dark)') } catch (e) { return { matches: false } } })();
function isDarkStyle(st) { return st.dark === 'auto' ? !!sysDarkQ.matches : !!st.dark }
tokensOf = function (w) {
  const st = w.style || {}; const P = PRESETS[st.preset] || PRESETS.soft; const dk = isDarkStyle(st);
  let t = { ...BASE_T, ...P.t };
  if (dk && P.dark) t = { ...t, ...P.dark };
  if (!dk && st.preset === 'mono' && st.light) t = { ...t, ...P.light };
  // per-mode overrides: custom applies to both, customDark only in dark
  t = { ...t, ...(st.custom || {}) }; if (dk) t = { ...t, ...(st.customDark || {}) };
  return t;
};
try { sysDarkQ.addEventListener('change', () => { gcHosts(); for (const h of HOSTS) { const w = getW(h.wid); if (w && w.style && w.style.dark === 'auto') paint(h) } }) } catch (e) { }

/* ---------- number: the unit is small and grey ---------- */
function numCore(w, el) { const v = num(w, el.p.expr, NaN); const d = clamp(+el.p.dec || 0, 0, 4); return (el.p.prefix || '') + (isNaN(v) ? '—' : v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d })) }
COMP.number.r = (w, el) => `<div class="nm"><span data-dx="${el.id}">${esc(numCore(w, el))}</span>${el.p.suffix ? `<small class="nm-u">${esc(interp(w, el.p.suffix))}</small>` : ''}</div>`;

/* ---------- grid: square or dot cells ---------- */
(() => { const r0 = COMP.grid.r; COMP.grid.p.shape = 'square'; COMP.grid.props.push(['shape', 'Cell shape', 'select:square,dot']);
  COMP.grid.r = (w, el, c) => r0(w, el, c).replace('class="gd"', `class="gd ${el.p.shape === 'dot' ? 'dot' : ''}"`) })();

/* ---------- Stat: label, big value, small unit ---------- */
function statVal(w, el) {
  const raw = String(el.p.value ?? '').trim();
  if (/^[A-Za-z_][\w.]*$/.test(raw)) { const sv = sysVal(raw, w); if (typeof sv === 'string' && sv !== '' && isNaN(+sv)) return sv }
  const x = /\{\{/.test(raw) ? NaN : num(w, raw, NaN);
  if (isNaN(x)) return interp(w, raw);
  const d = clamp(+el.p.dec || 0, 0, 3); return x.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
COMP.stat = {
  name: 'Stat', icon: 'hash', cat: 'Data', d: [150, 70], fs: 44, p: { label: 'Steps', value: '7930', unit: '/8000', dec: 0 },
  props: [['label', 'Label', 'text'], ['value', 'Value (expression or text)', 'expr'], ['unit', 'Unit', 'text'], ['dec', 'Decimals', 'number']],
  about: 'A big number with a small grey unit and a quiet label above it',
  r: (w, el) => `<div class="sta" data-dyn="1"><div class="sta-l">${esc(interp(w, el.p.label))}</div><div class="sta-v"><span class="sta-n">${esc(statVal(w, el))}</span><span class="sta-u">${esc(interp(w, el.p.unit))}</span></div></div>`,
  dyn: (w, el, n) => { const a = n.querySelector('.sta-n'), b = n.querySelector('.sta-u'), l = n.querySelector('.sta-l'); const v = statVal(w, el); if (a.textContent !== v) a.textContent = v; const u = interp(w, el.p.unit); if (b.textContent !== u) b.textContent = u; const t = interp(w, el.p.label); if (l.textContent !== t) l.textContent = t }
};

/* ---------- Dots: one dot per step, filled up to the value ---------- */
COMP.dots = {
  name: 'Dots', icon: 'grid', cat: 'Data', d: [160, 24], fs: 12, p: { value: '3', max: '8', size: 10, gap: 6, bind: '' },
  props: [['value', 'Filled (expression)', 'expr'], ['max', 'Number of dots (expression)', 'expr'], ['size', 'Dot size', 'number'], ['gap', 'Gap', 'number'], ['bind', 'Tap a dot to set this variable (optional)', 'var']],
  about: 'A row of dots for streaks, sips, sessions or steps',
  r: (w, el, c) => {
    const n = clamp(Math.round(num(w, el.p.max, 8)), 1, 80), on = Math.round(num(w, el.p.value, 0)), live = c.live && el.p.bind;
    let h = ''; for (let i = 0; i < n; i++) h += live ? `<button class="dt ${i < on ? 'on' : ''}" data-a="dot" data-i="${i}" aria-label="Set to ${i + 1}"></button>` : `<i class="dt ${i < on ? 'on' : ''}"></i>`;
    return `<div class="dts" style="--d:${clamp(+el.p.size || 10, 4, 40)}px;--g:${clamp(+el.p.gap || 6, 0, 30)}px">${h}</div>`;
  }
};

/* ---------- Bars: a small week-style bar chart with an optional goal line ---------- */
COMP.bars = {
  name: 'Bars', icon: 'chart', cat: 'Data', d: [200, 80], fs: 11, p: { values: '5, 7, 4, 8, 6, 9, 3', labels: 'M,T,W,T,F,S,S', goal: '', hi: 'last' },
  props: [['values', 'Values (comma separated expressions)', 'text'], ['labels', 'Labels (comma separated)', 'text'], ['goal', 'Goal line (expression, optional)', 'expr'], ['hi', 'Highlight', 'select:last,max,goal,all,none']],
  about: 'Rounded bars with one highlighted, and a dashed goal line',
  r: (w, el) => {
    const vals = String(el.p.values || '').split(',').map(s => s.trim()).filter(Boolean).map(s => Math.max(0, num(w, s, 0)));
    const labs = String(el.p.labels || '').split(',').map(s => s.trim()); const goal = el.p.goal ? Math.max(0, num(w, el.p.goal, 0)) : 0;
    const mx = Math.max(1e-9, goal * 1.12, ...vals) || 1, hasL = labs.some(Boolean), lb = hasL ? 17 : 0, hi = el.p.hi || 'last', top = vals.indexOf(Math.max(...vals));
    const cols = vals.map((v, i) => { const on = hi === 'all' || (hi === 'last' && i === vals.length - 1) || (hi === 'max' && i === top) || (hi === 'goal' && goal && v >= goal);
      return `<div class="brs-c ${on ? 'hi' : ''}" title="${esc(labs[i] || '')} ${esc(String(Math.round(v * 100) / 100))}"><div class="brs-a"><i class="brs-b" style="height:${(v / mx * 100).toFixed(1)}%"></i></div>${hasL ? `<span class="brs-l">${esc(labs[i] || '')}</span>` : ''}</div>` }).join('');
    return `<div class="brs">${goal ? `<i class="brs-g" style="bottom:calc(${lb}px + (100% - ${lb}px) * ${(goal / mx).toFixed(4)})"></i>` : ''}${cols}</div>`;
  }
};

/* ---------- Dial: a ring of ticks, lit up to the value ---------- */
function dialSvg(w, el) {
  const T = clamp(Math.round(+el.p.ticks || 60), 12, 120), mx = num(w, el.p.max, 60) || 60, lit = Math.round(clamp(num(w, el.p.value, 0) / mx, 0, 1) * T);
  let s = ''; for (let i = 0; i < T; i++) { const a = i / T * Math.PI * 2 - Math.PI / 2, r1 = 80, r2 = i % 5 ? 91 : 93; s += `<line class="dia-t${i < lit ? ' on' : ''}${i === lit - 1 ? ' hk' : ''}" x1="${(Math.cos(a) * r1).toFixed(1)}" y1="${(Math.sin(a) * r1).toFixed(1)}" x2="${(Math.cos(a) * r2).toFixed(1)}" y2="${(Math.sin(a) * r2).toFixed(1)}"/>` }
  return s;
}
COMP.dial = {
  name: 'Dial', icon: 'ring', cat: 'Data', d: [140, 140], fs: 34, p: { value: '25', max: '60', ticks: 60, label: '{{round(25)}}', sub: 'min' },
  props: [['value', 'Lit ticks (expression)', 'expr'], ['max', 'Full ring (expression)', 'expr'], ['ticks', 'Number of ticks', 'number'], ['label', 'Centre text', 'text'], ['sub', 'Small text under it', 'text']],
  about: 'A watch-style ring of ticks for timers, goals and countdowns',
  r: (w, el) => `<div class="dia" data-dyn="1"><svg viewBox="-100 -100 200 200" aria-hidden="true">${dialSvg(w, el)}</svg><div class="dia-c"><div class="dia-v">${esc(interp(w, el.p.label))}</div>${el.p.sub ? `<div class="dia-s">${esc(interp(w, el.p.sub))}</div>` : ''}</div></div>`,
  dyn: (w, el, n) => { const sv = n.querySelector('svg'), h = dialSvg(w, el); if (sv.dataset.h !== h) { sv.innerHTML = h; sv.dataset.h = h } const v = n.querySelector('.dia-v'), t = interp(w, el.p.label); if (v.textContent !== t) v.textContent = t }
};
Object.assign(TRIG_BY_TYPE, { stat: [], dots: ['change'], bars: [], dial: [] });

/* ---------- editor: Light / Dark / Auto ---------- */
const STYLE_MODES = [['0', 'sun', 'Light'], ['1', 'moon', 'Dark'], ['auto', 'monitor', 'Auto']];

/* ================= the 15 templates, redesigned =================
   Same ids, same data and interactions. New layout on the new elements, one accent each,
   light/dark follows Windows. Base sizes: s 170×170, m 360×170, l 360×360. */
const W3 = (id, o) => ({ id, preset: 'widggy', dark: 'auto', ...o });
const NEW_TPL = [
 W3('tasks', { name: 'Minimal task board', cat: 'Productivity', base: 'l', custom: { accent: '#FF5A1F' }, desc: 'Today’s list. Check things off, add new ones, and watch the dial fill.',
  els: [E('stat', 20, 18, 220, 72, { label: '{{weekday}}', value: 'tasks.left', unit: ' open' }, { fs: 46 }),
        E('dial', 272, 16, 72, 72, { value: 'tasks.done', max: 'max(tasks.total,1)', ticks: 30, label: '{{tasks.pct}}%', sub: '' }, { fs: 15 }),
        E('tasks', 10, 104, 340, 244, { add: true }, { fs: 14 })],
  data: { tasks: [['Review onboarding copy', 1], ['Send invoice to Lumen Studio', 0], ['Sketch new widget icons', 0], ['Book a dentist appointment', 0], ['Water the plants', 1]] } }),
 W3('habits', { name: 'Habit tracker', cat: 'Personal', base: 'm', custom: { accent: '#30D158' }, desc: 'Three habits across the week. Tap a dot to mark the day.',
  els: [E('stat', 18, 14, 200, 46, { label: '', value: 'grid.done', unit: ' / {{grid.total}} this week' }, { fs: 28 }),
        E('text', 18, 84, 74, 18, { text: 'Read' }, { fs: 13, fw: 600 }), E('text', 18, 111, 74, 18, { text: 'Walk' }, { fs: 13, fw: 600 }), E('text', 18, 138, 74, 18, { text: 'Sketch' }, { fs: 13, fw: 600 }),
        E('grid', 96, 62, 250, 98, { cols: 7, rows: 3, head: 'M,T,W,T,F,S,S', toggle: true, shape: 'dot' }, { fs: 11 }, { ref: 'g' })],
  data: { grids: { '@g': [1, 1, 0, 1, 1, 0, 0, 1, 0, 1, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 0] } } }),
 W3('clock', { name: 'Digital clock', cat: 'Utilities', base: 'm', custom: { accent: '#FF5A1F' }, desc: 'Big, quiet time. The thin line under it is how much of the day has gone.',
  els: [E('text', 20, 18, 220, 16, { text: '{{weekday}}, {{date}}' }, { fs: 12.5, color: 'muted', fw: 600 }), E('text', 200, 18, 140, 16, { text: '{{greeting}}' }, { fs: 12.5, color: 'muted', fw: 600, ta: 'right' }),
        E('clock', 16, 40, 330, 92, { h24: false, sec: false }, { fs: 80, fw: 600 }),
        E('progress', 20, 146, 320, 4, { value: 'hour*60+minute', max: '1440' })] }),
 W3('focus', { name: 'Focus timer', cat: 'Productivity', base: 'm', custom: { accent: '#FF5A1F' }, desc: 'A 25-minute focus timer. The ticks are the minutes left; the dots are today’s sessions.',
  els: [E('dial', 12, 12, 146, 146, { value: 'timer.left/60', max: '60', ticks: 60, label: '{{timer.min}}', sub: 'min left' }, { fs: 34 }),
        E('text', 178, 18, 166, 16, { text: 'Focus · session {{sessions+1}}' }, { fs: 12.5, color: 'muted', fw: 600 }),
        E('timer', 176, 38, 170, 96, { min: 25, controls: true }, { fs: 44 }, { ref: 't', ix: [RX('timerDone', 'setVar', { var: 'sessions', expr: 'sessions+1' }), RX('timerDone', 'notify', { title: 'Focus session complete', body: 'Nice work. Take a five minute break.' })] }),
        E('dots', 178, 144, 120, 12, { value: 'sessions', max: '4', size: 8, gap: 5 })],
  data: { vars: { sessions: 2 } } }),
 W3('music', { name: 'Music controller', cat: 'Entertainment', base: 'm', custom: { accent: '#FF2D55' }, desc: 'What is playing on Windows, with play, pause and skip.', req: ['perm'],
  els: [E('shape', 18, 18, 64, 64, { shape: 'rect' }, { bg: 'accent', r: 16 }), E('icon', 34, 34, 32, 32, { icon: 'music' }, { color: 'on' }),
        E('heading', 96, 24, 250, 22, { text: '{{media.title}}' }, { fs: 16 }), E('text', 96, 48, 250, 18, { text: '{{media.artist}}' }, { fs: 13, color: 'muted' }),
        E('progress', 18, 100, 324, 4, { value: 'media.pos', max: 'max(media.dur,1)' }),
        E('button', 102, 116, 42, 42, { label: '', icon: 'prev', v: 'ghost' }, { r: 21 }, { ix: [RX('click', 'media', { cmd: 'previous' })] }),
        E('button', 156, 112, 50, 50, { label: '', icon: 'play', v: 'solid' }, { r: 25 }, { ix: [RX('click', 'media', { cmd: 'playpause' })] }),
        E('button', 218, 116, 42, 42, { label: '', icon: 'next', v: 'ghost' }, { r: 21 }, { ix: [RX('click', 'media', { cmd: 'next' })] })] }),
 W3('notes', { name: 'Personal notes', cat: 'Personal', base: 'l', custom: { accent: '#FFB800' }, desc: 'A scratchpad that saves as you type.',
  els: [E('heading', 22, 20, 200, 30, { text: 'Notes' }, { fs: 24 }), E('text', 22, 52, 220, 16, { text: '{{weekday}}, {{date}}' }, { fs: 12.5, color: 'muted', fw: 600 }),
        E('shape', 320, 26, 18, 18, { shape: 'circle' }, { bg: 'accent' }),
        E('input', 14, 82, 332, 264, { placeholder: 'Write something…', bind: 'note', multi: true }, { fs: 15, r: 14 })],
  data: { vars: { note: 'Call Maya about the Lisbon flat\nPick up film from the lab\nIdea: a widget that shows tide times' } } }),
 W3('countdown', { name: 'Countdown', cat: 'Lifestyle', base: 'm', custom: { accent: '#AF52DE' }, desc: 'Days, hours and minutes until the thing you are looking forward to.',
  els: [E('text', 20, 18, 240, 16, { text: 'Counting down to' }, { fs: 12.5, color: 'muted', fw: 600 }), E('heading', 20, 36, 300, 28, { text: 'Lisbon trip' }, { fs: 22 }),
        E('shape', 320, 20, 20, 20, { shape: 'circle' }, { bg: 'accent' }),
        E('countdown', 18, 82, 324, 72, { target: '2027-03-14T09:00', units: 'dhm' }, { fs: 40 })] }),
 W3('quote', { name: 'Daily quote', cat: 'Creative', base: 'm', custom: { accent: '#5E5CE6' }, desc: 'A new line every day, from writers whose words are now in the public domain.',
  els: [E('text', 20, 20, 320, 98, { text: '{{quote}}' }, { fs: 18, lh: 1.3, fw: 600 }), E('text', 20, 134, 240, 18, { text: '{{author}}' }, { fs: 12.5, color: 'muted', fw: 600 }),
        E('button', 302, 120, 40, 40, { label: '', icon: 'next', v: 'soft' }, { r: 20 }, { ix: [RX('click', 'setVar', { var: 'qi', expr: 'qi+1' })] })],
  data: { vars: { qi: 0 } } }),
 W3('system', { name: 'System monitor', cat: 'Utilities', base: 'm', custom: { accent: '#0A84FF' }, desc: 'Live CPU, memory and battery from Windows, with the last minute of CPU load.', req: ['perm'],
  els: [E('stat', 18, 16, 104, 62, { label: 'CPU', value: 'sys.cpu', unit: '%' }, { fs: 34 }), E('stat', 128, 16, 110, 62, { label: 'Memory', value: 'sys.mem', unit: '%' }, { fs: 34 }), E('stat', 244, 16, 98, 62, { label: 'Battery', value: 'sys.bat', unit: '%' }, { fs: 34 }),
        E('bars', 18, 96, 324, 58, { values: Array.from({ length: 20 }, (_, i) => 'sys.cpuH' + i).join(','), labels: '', goal: '', hi: 'last' })] }),
 W3('progress', { name: 'Progress tracker', cat: 'Productivity', base: 'm', custom: { accent: '#34C759' }, desc: 'Drag the slider as you go; the bar and page count follow.',
  els: [E('stat', 18, 16, 200, 64, { label: 'Book draft, part 2', value: 'progress', unit: '%' }, { fs: 42 }), E('text', 200, 20, 142, 16, { text: '{{round(progress*0.42)}} of 42 pages' }, { fs: 12.5, color: 'muted', fw: 600, ta: 'right' }),
        E('progress', 18, 98, 324, 8, { value: 'progress', max: '100' }), E('slider', 14, 116, 328, 34, { bind: 'progress', min: 0, max: 100, step: 1 })],
  data: { vars: { progress: 64 } } }),
 W3('reading', { name: 'Reading tracker', cat: 'Lifestyle', base: 'm', custom: { accent: '#FF9F0A' }, desc: 'Log pages as you read and see how far along you are.',
  els: [E('stat', 18, 16, 230, 64, { label: 'Middlemarch · George Eliot', value: 'page', unit: ' / 880' }, { fs: 42 }), E('text', 240, 20, 102, 16, { text: '{{pct(page,880)}}%' }, { fs: 12.5, color: 'muted', fw: 600, ta: 'right' }),
        E('progress', 18, 98, 324, 6, { value: 'page', max: '880' }),
        E('button', 18, 118, 112, 38, { label: '+10 pages', v: 'solid' }, { fs: 13, r: 19 }, { ix: [RX('click', 'setVar', { var: 'page', expr: 'min(page+10,880)' })] }),
        E('button', 138, 118, 38, 38, { label: '', icon: 'undo', v: 'soft' }, { r: 19 }, { ix: [RX('click', 'setVar', { var: 'page', expr: 'max(page-10,0)' })] })],
  data: { vars: { page: 312 } } }),
 W3('expenses', { name: 'Expense tracker', cat: 'Personal', base: 'l', custom: { accent: '#30D158' }, desc: 'Add what you spend; the total, what is left and the categories update instantly.',
  els: [E('stat', 20, 18, 250, 74, { label: 'Spent in {{month}} · $', value: 'spent', unit: ' / {{budget}}' }, { fs: 46 }),
        E('text', 220, 22, 120, 16, { text: '${{budget-spent}} left' }, { fs: 12.5, color: 'muted', fw: 600, ta: 'right' }),
        E('progress', 20, 104, 320, 8, { value: 'spent', max: 'budget' }),
        E('input', 20, 128, 150, 40, { placeholder: 'Amount', bind: 'amt' }, { fs: 14, r: 20 }),
        E('button', 178, 128, 162, 40, { label: 'Add expense', icon: 'plus', v: 'solid' }, { fs: 13.5, r: 20 }, { ix: [RX('click', 'setVar', { var: 'spent', expr: 'spent+amt' }, { var: 'amt', op: '>', val: '0' }), RX('click', 'setVar', { var: 'amt', expr: '' })] }),
        E('bars', 20, 196, 320, 128, { values: '420, 260, 180, 95, 60', labels: 'Home,Food,Travel,Fun,Other', goal: '', hi: 'max' }),
        E('text', 20, 334, 320, 14, { text: 'Sample categories · entries stay on this device' }, { fs: 11, color: 'muted' })],
  data: { vars: { spent: 1015, budget: 1600, amt: '' } } }),
 W3('snippets', { name: 'Clipboard snippets', cat: 'Utilities', base: 'm', custom: { accent: '#5E5CE6' }, desc: 'One click copies a phrase, address or link you type often.',
  els: [E('text', 18, 16, 200, 16, { text: 'Snippets' }, { fs: 12.5, color: 'muted', fw: 600 }), E('text', 220, 16, 122, 16, { text: 'Tap to copy' }, { fs: 12.5, color: 'muted', fw: 600, ta: 'right' }),
        E('stack', 14, 42, 332, 114, { items: 'hello@example.com\nThanks, talk soon!\n+1 555 0142\nexample.com/brief', dir: 'grid2', look: 'chips' }, { fs: 13 }, { ix: [RX('click', 'copyText', { text: '{{item}}' })] })] }),
 W3('agenda', { name: 'Calendar agenda', cat: 'Productivity', base: 'l', custom: { accent: '#FF3B30' }, desc: 'Today’s date, the month, and your next events from Windows Calendar.',
  els: [E('text', 20, 20, 130, 16, { text: '{{weekday}}' }, { fs: 13, color: 'accent', fw: 650 }), E('number', 18, 38, 130, 66, { expr: 'day' }, { fs: 60 }),
        E('text', 20, 108, 130, 16, { text: '{{cal.count}}' }, { fs: 12.5, color: 'muted', fw: 600 }),
        E('calendar', 156, 18, 188, 156, { marks: '{{cal.marks}}' }, { fs: 11 }),
        E('divider', 20, 188, 320, 8),
        E('stack', 14, 204, 332, 142, { items: '{{cal.1}}\n{{cal.2}}\n{{cal.3}}', dir: 'col', look: 'plain' }, { fs: 13.5 })] }),
 W3('weather', { name: 'Weather card', cat: 'Lifestyle', base: 's', custom: { accent: '#0A84FF' }, desc: 'Live temperature and conditions for your city, with the next hours.', req: ['net'],
  els: [E('weather', 0, 0, 170, 170, { city: 'Lisbon' })] })
];
NEW_TPL.forEach(t => { const i = TPL.findIndex(x => x.id === t.id); if (i >= 0) TPL[i] = t; else TPL.push(t) });

/* ================= live data (filled by the desktop runtime; quiet fallbacks on the web) ================= */
const LIVE = { sys: null, cpuHist: [], media: null, cal: null, wx: {} };
const sysVal0 = sysVal;
sysVal = function (n, w, extra) {
  const v = sysVal0(n, w, extra); if (v !== undefined) return v;
  const S_ = LIVE.sys, M = LIVE.media, C = LIVE.cal;
  switch (n) {
    case 'sys.cpu': return S_ ? Math.round(S_.cpu) : '—';
    case 'sys.mem': return S_ ? Math.round(S_.mem) : '—';
    case 'sys.bat': return S_ && S_.bat != null ? Math.round(S_.bat) : '—';
    case 'sys.memUsed': return S_ ? (S_.memUsed / 1073741824).toFixed(1) : '—';
    case 'media.title': return M && M.title ? M.title : 'Nothing playing';
    case 'media.artist': return M && M.title ? (M.artist || '') : (window.__TAURI__ ? 'Play something in any app' : 'Needs the desktop app');
    case 'media.pos': return M ? M.pos || 0 : 0;
    case 'media.dur': return M ? M.dur || 0 : 0;
    case 'media.playing': return M && M.playing ? 1 : 0;
    case 'cal.count': { if (!C) return window.__TAURI__ ? 'Calendar not connected' : 'Desktop app only'; const n_ = C.today || 0; return n_ ? `${n_} event${n_ > 1 ? 's' : ''} today` : 'Nothing today' }
    case 'cal.marks': return C ? (C.marks || []).join(',') : '';
    case 'cal.nextTitle': { const e = C && C.next && C.next.find(x => !x.allDay && x.start > Date.now() - 5 * 60e3); return e ? e.title : (C ? 'Nothing coming up' : (window.__TAURI__ ? 'Calendar not connected' : 'Needs the desktop app')) }
    case 'cal.nextIn': { const e = C && C.next && C.next.find(x => !x.allDay && x.start > Date.now() - 5 * 60e3); if (!e) return '—'; const m = Math.round((e.start - Date.now()) / 60e3); return m <= 0 ? 'now' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min' }
    case 'cal.nextTime': { const e = C && C.next && C.next.find(x => !x.allDay && x.start > Date.now() - 5 * 60e3); return e ? e.time : '' }
  }
  let m = /^sys\.cpuH(\d+)$/.exec(n); if (m) { const h = LIVE.cpuHist, i = +m[1], k = h.length - 20 + i; return k >= 0 ? h[k] : 0 }
  m = /^cal\.(\d)$/.exec(n); if (m) { const e = C && C.next && C.next[+m[1] - 1]; return e ? `${e.time}   ${e.title}` : (+m[1] === 1 && !C ? 'Your next events show here' : '') }
  return undefined;
};
COMP.calendar.r = (w, el) => calHTML({ ...el, p: { ...el.p, marks: interp(w, String(el.p.marks || '')) } });
(() => { const r0 = COMP.slider.r; COMP.slider.r = (w, el, c) => { const v = +wData(w).vars[el.p.bind] || 0, mn = +el.p.min || 0, mx = +el.p.max || 100; return r0(w, el, c).replace('class="rng"', `class="rng" style="--p:${clamp((v - mn) / ((mx - mn) || 1) * 100, 0, 100)}%"`) } })();
document.addEventListener('input', e => { const t = e.target; if (t && t.classList && t.classList.contains('rng')) { const mn = +t.min || 0, mx = +t.max || 100; t.style.setProperty('--p', clamp((+t.value - mn) / ((mx - mn) || 1) * 100, 0, 100) + '%') } }, true);

/* ---------- poll Windows only for the data a visible widget actually uses ---------- */
const tauriInvoke = (c, a) => { const T = window.__TAURI__; return T && T.core && T.core.invoke ? T.core.invoke(c, a || {}) : Promise.reject('no runtime') };
function hostsUsing(re) { gcHosts(); const out = []; for (const h of HOSTS) { const w = getW(h.wid); if (w && re.test(JSON.stringify(w.elements))) out.push(h) } return out }
function repaintUsing(re) { for (const h of hostsUsing(re)) { if (isTyping(h.node)) dynUpdate(h.node); else paint(h) } }
const LIVE_SRC = [
  { re: /sys\.(cpu|mem|bat)/, every: 2000, run: () => tauriInvoke('sys_stats').then(s => { LIVE.sys = s; LIVE.cpuHist.push(Math.round(s.cpu)); if (LIVE.cpuHist.length > 40) LIVE.cpuHist.shift() }) },
  { re: /media\./, every: 2000, run: () => tauriInvoke('media_now').then(m => { LIVE.media = m || null }) },
  { re: /cal\./, every: 300000, run: () => tauriInvoke('calendar_events', { days: 31 }).then(list => { LIVE.cal = calSummary(list) }, e => { LIVE.cal = null; LIVE.calErr = String(e) }) }
];
function calSummary(list) {
  const now = new Date(), y = now.getFullYear(), m = now.getMonth(), d = now.getDate(), t0 = new Date(y, m, d).getTime(), t1 = t0 + 864e5;
  const fmtT = (ms, allDay) => { const x = new Date(ms); const same = x.getTime() >= t0 && x.getTime() < t1; const tm = allDay ? 'All day' : x.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }); return same ? tm : x.toLocaleDateString([], { weekday: 'short' }) + ' ' + (allDay ? '' : tm) };
  const marks = [...new Set(list.filter(e => { const x = new Date(e.start); return x.getFullYear() === y && x.getMonth() === m }).map(e => new Date(e.start).getDate()))];
  const upcoming = list.filter(e => e.allDay ? e.start >= t0 - 864e5 : e.start >= Date.now() - 15 * 60e3);
  return { today: list.filter(e => e.start >= t0 && e.start < t1).length, marks, next: upcoming.slice(0, 3).map(e => ({ time: fmtT(e.start, e.allDay).trim(), title: e.title, start: e.start, allDay: e.allDay })) };
}
if (window.__TAURI__) {
  const last = {}; ACTIONS.media.planned = 0;
  setInterval(() => {
    if (document.hidden) return; const t = Date.now();
    LIVE_SRC.forEach((s, i) => { if (t - (last[i] || 0) < s.every) return; if (!hostsUsing(s.re).length) return; last[i] = t; s.run().then(() => repaintUsing(s.re), () => { }) });
  }, 1000);
}
/* the media action: play/pause, next, previous */
(() => { const run0 = runAction; runAction = function (w, el, r, extra, test) {
  if (r.act === 'media' && window.__TAURI__) { const cmd = (r.p && r.p.cmd) || 'playpause'; tauriInvoke('media_cmd', { cmd }).then(() => setTimeout(() => LIVE_SRC[1].run().then(() => repaintUsing(/media\./)), 350), e => toast(String(e), 'err')); return }
  return run0(w, el, r, extra, test);
} })();
/* the music play button shows pause while something plays */
(() => { const r0 = COMP.button.r; COMP.button.r = (w, el, c) => { if (el.p.icon === 'play' && (el.ix || []).some(x => x.act === 'media') && LIVE.media && LIVE.media.playing) return r0(w, { ...el, p: { ...el.p, icon: 'pause' } }, c); return r0(w, el, c) } })();

/* ================= Weather: real data from Open-Meteo (no account, only the city name is sent) ================= */
const WX_CODES = [[[0], 'Clear', 'sun'], [[1, 2], 'Partly cloudy', 'partly'], [[3], 'Cloudy', 'cloud'], [[45, 48], 'Fog', 'fog'], [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], 'Rain', 'rain'], [[71, 73, 75, 77, 85, 86], 'Snow', 'snow'], [[95, 96, 99], 'Thunderstorm', 'storm']];
const wxInfo = c => { for (const [cs, l, i] of WX_CODES) if (cs.includes(c)) return { label: l, icon: i }; return { label: 'Cloudy', icon: 'cloud' } };
function wxIcon(kind, day, s = 22) {
  const sun = `<circle cx="12" cy="12" r="4.2" fill="#FFD60A"/><g stroke="#FFD60A" stroke-width="1.8" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const r = a * Math.PI / 180; return `<line x1="${(12 + Math.cos(r) * 6.6).toFixed(1)}" y1="${(12 + Math.sin(r) * 6.6).toFixed(1)}" x2="${(12 + Math.cos(r) * 8.6).toFixed(1)}" y2="${(12 + Math.sin(r) * 8.6).toFixed(1)}"/>` }).join('')}</g>`;
  const moon = `<path d="M15.5 4.5a7.5 7.5 0 1 0 4 13.2 6.2 6.2 0 0 1-4-13.2z" fill="#F2F2F7"/>`;
  const cloud = (y = 0, op = 1) => `<path transform="translate(0 ${y})" d="M7.5 19h9.2a3.8 3.8 0 0 0 .4-7.6 5.3 5.3 0 0 0-10.1 1.3A3.2 3.2 0 0 0 7.5 19z" fill="#fff" fill-opacity="${op}"/>`;
  const body = { sun: day ? sun : moon, partly: `<g transform="translate(-3 -3) scale(.8)">${day ? sun : moon}</g>${cloud(1.5)}`, cloud: cloud(-1), fog: `${cloud(-3, .9)}<g stroke="#fff" stroke-opacity=".8" stroke-width="1.6" stroke-linecap="round"><line x1="5" y1="20" x2="19" y2="20"/><line x1="7" y1="22.5" x2="17" y2="22.5"/></g>`, rain: `${cloud(-3)}<g stroke="#64D2FF" stroke-width="1.8" stroke-linecap="round"><line x1="9" y1="19" x2="8" y2="22"/><line x1="13" y1="19" x2="12" y2="22"/><line x1="17" y1="19" x2="16" y2="22"/></g>`, snow: `${cloud(-3)}<g fill="#fff"><circle cx="8.5" cy="20.5" r="1.1"/><circle cx="12.5" cy="21.8" r="1.1"/><circle cx="16.5" cy="20.5" r="1.1"/></g>`, storm: `${cloud(-3)}<path d="M13 16.5 10.5 20.5h3l-1.8 3.5" fill="none" stroke="#FFD60A" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>` }[kind] || cloud();
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}
const WX_SAMPLE = { city: 'Lisbon', temp: 18, code: 1, day: 1, hi: 21, lo: 13, hours: [[13, 19, 1], [14, 20, 1], [15, 20, 2], [16, 19, 3], [17, 18, 3], [18, 16, 61]], sample: 1 };
const wxKey = c => 'wx:' + String(c || '').trim().toLowerCase();
function wxGet(city) {
  const k = wxKey(city); let c = LIVE.wx[k];
  if (!c) { try { c = JSON.parse(localStorage.getItem('widggy.' + k) || 'null') } catch (e) { } if (c) LIVE.wx[k] = c }
  if (S.settings && S.settings.online && (!c || Date.now() - c.at > 20 * 60e3) && !wxGet.busy[k]) wxFetch(city);
  return c && c.data;
}
wxGet.busy = {};
async function wxFetch(city) {
  const k = wxKey(city); wxGet.busy[k] = 1;
  try {
    const g = await (await fetch('https://geocoding-api.open-meteo.com/v1/search?count=1&language=en&name=' + encodeURIComponent(city))).json();
    const p = g && g.results && g.results[0]; if (!p) throw new Error('City not found');
    const u = `https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,weather_code,is_day&hourly=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=2`;
    const f = await (await fetch(u)).json();
    const nowH = (f.current.time || '').slice(0, 13); let i0 = f.hourly.time.findIndex(t => t.slice(0, 13) === nowH); if (i0 < 0) i0 = 0;
    const hours = []; for (let i = i0 + 1; i < i0 + 7 && i < f.hourly.time.length; i++) hours.push([+f.hourly.time[i].slice(11, 13), Math.round(f.hourly.temperature_2m[i]), f.hourly.weather_code[i]]);
    const data = { city: p.name, temp: Math.round(f.current.temperature_2m), code: f.current.weather_code, day: f.current.is_day, hi: Math.round(f.daily.temperature_2m_max[0]), lo: Math.round(f.daily.temperature_2m_min[0]), hours };
    const c = { at: Date.now(), data }; LIVE.wx[k] = c; try { localStorage.setItem('widggy.' + k, JSON.stringify(c)) } catch (e) { }
  } catch (e) { LIVE.wx[k] = { at: Date.now(), data: (LIVE.wx[k] && LIVE.wx[k].data) || null, err: String(e.message || e) } }
  delete wxGet.busy[k]; repaintUsing(/"type":"weather"/);
}
setInterval(() => { if (!document.hidden && S.settings && S.settings.online && hostsUsing(/"type":"weather"/).length) hostsUsing(/"type":"weather"/).forEach(h => { const w = getW(h.wid); w.elements.filter(e => e.type === 'weather').forEach(e => wxGet(e.p.city)) }) }, 60e3);
const wxBg = (code, day) => { const k = wxInfo(code).icon; if (!day) return 'linear-gradient(170deg,#0B1530,#1F2D5C)'; if (k === 'rain' || k === 'storm') return 'linear-gradient(170deg,#4A5568,#6B7A90)'; if (k === 'cloud' || k === 'fog') return 'linear-gradient(170deg,#6E8BAE,#9CB2CC)'; if (k === 'snow') return 'linear-gradient(170deg,#7F9BC0,#B9C9DD)'; return 'linear-gradient(170deg,#1F6FE0,#5AA7F5)' };
COMP.weather.p = { city: 'Lisbon', unit: 'C' }; COMP.weather.props = [['city', 'City', 'text'], ['unit', 'Units', 'select:C,F']];
COMP.weather.about = 'Live weather for a city from Open-Meteo, once online data is switched on in Settings';
COMP.weather.r = (w, el) => {
  const live = wxGet(el.p.city), d = live || { ...WX_SAMPLE, city: el.p.city || 'Lisbon' }, F = el.p.unit === 'F', T = v => Math.round(F ? v * 9 / 5 + 32 : v) + '°';
  const info = wxInfo(d.code), on = S.settings && S.settings.online, err = (LIVE.wx[wxKey(el.p.city)] || {}).err;
  const note = live ? '' : `<div class="wx3-note">${on ? (err ? esc(err) : 'Loading…') : 'Sample · turn on online data'}</div>`;
  const hours = (d.hours || []).map(([h, t, c]) => `<div class="wx3-h"><span>${h === 0 ? '12a' : h < 12 ? h + 'a' : h === 12 ? '12p' : (h - 12) + 'p'}</span>${wxIcon(wxInfo(c).icon, h >= 6 && h < 19, 20)}<b>${T(t)}</b></div>`).join('');
  return `<div class="wx3" style="background:${wxBg(d.code, d.day)}"><div class="wx3-top"><div><div class="wx3-c">${esc(d.city)}</div><div class="wx3-t">${T(d.temp)}</div></div><div class="wx3-i">${wxIcon(info.icon, d.day, 30)}</div></div>
   ${note}<div class="wx3-hrs">${hours}</div><div class="wx3-b"><div class="wx3-l">${esc(info.label)}</div><div class="wx3-r">H:${T(d.hi)}  L:${T(d.lo)}</div></div></div>`;
};

/* ================= the 12 signature widgets on the new look ================= */
const SIG_LOOK = {
  candle: { dark: true, custom: { accent: '#FF9F0A' } }, fossil: { custom: { accent: '#AC8E68' } }, battery: { custom: { accent: '#30D158' } },
  months: { dark: true, custom: { accent: '#FF5A1F' } }, meeting: { custom: { accent: '#FF9F0A' } }, orb: { custom: { accent: '#5E5CE6' } },
  plant: { custom: { accent: '#D9764A' } }, sky: { custom: { bw: 0, shadow: 'lifted' } }, capsule: { custom: { accent: '#FF9F0A' } },
  onething: { custom: { accent: '#0A84FF' } }, mood: { custom: { accent: '#0A84FF' } }, duck: { custom: { accent: '#FF9F0A' } }
};
TPL.forEach(t => { if (!t.sig || !SIG_LOOK[t.id]) return; const L = SIG_LOOK[t.id]; t.preset = 'widggy'; t.dark = L.dark !== undefined ? L.dark : 'auto'; t.custom = { ...L.custom };
  (t.els || []).forEach(e => { if (e.type === 'heading') { e.s = { ...(e.s || {}), fw: 650 } } if (e.type === 'text' && e.s && e.s.color === 'muted') e.s = { ...e.s, fw: 600 } }) });
$('#wgcss').textContent += `
/* 0.8: signature widgets in the quiet style */
.wg .cnd-big,.wg .mt-big,.wg .cap-i b,.wg .bt-ins b,.wg .mo-f span:last-child{font-variant-numeric:tabular-nums;letter-spacing:-.035em;font-weight:650}
.wg .cnd-big{font-size:2.6em}.wg .mt-big{font-size:2.8em}
.wg .cnd-sub,.wg .ot-k,.wg .bt-h span,.wg .bt-ins span,.wg .fs-h,.wg .cap-i span,.wg .cap-i small,.wg .mo-f,.wg .mt-sub,.wg .cap-row{font-size:12px;font-weight:600;color:var(--w-muted)}
.wg .mt-c>*,.wg .ot-f>.ot-done,.wg .ot-f>.ot-later,.wg .cap-go{height:34px;padding:0 15px;border-radius:99px;font-weight:650}
.wg .mt-c>.go,.wg .ot-f>.ot-done,.wg .cap-go{box-shadow:0 8px 18px -8px color-mix(in srgb,var(--w-accent) 75%,transparent)}
.wg .mt-c>*:not(.go),.wg .ot-f>.ot-later{background:color-mix(in srgb,var(--w-ink) 7%,transparent)}
.wg .mt-st{font-size:11px;padding:3px 9px}
.wg .mt-ppl button{border-radius:50%}
.wg .bt-cells{border-radius:14px;box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--w-ink) 16%,transparent)}
.wg .bt-c{border-radius:8px}.wg .bt-c.on.low{background:#FF9F0A}
.wg .bt-bars i{border-radius:3px}
.wg .fs-r{border-radius:12px}.wg .fs-pill{font-size:11px}
.wg .pl-f button,.wg .pl-w{background:#0A84FF;color:#fff;border-radius:99px;box-shadow:0 6px 14px -6px rgba(10,132,255,.8)}
.wg .pl-stem{stroke:#2E9B5A}.wg .pl-leaf{fill:#34C759}.wg .pl-leaf:nth-of-type(even){fill:#2AAE4E}
.wg .ot-t{font-size:1.75em;font-weight:650;letter-spacing:-.03em}
.wg .ot-in{border-radius:99px;padding:0 12px}
.wg .cap-letter{border-radius:14px}
.wg .orb-p{font-size:11px;font-weight:600}
.wg .mo-a,.wg .mo-p{background-image:radial-gradient(circle,color-mix(in srgb,var(--w-ink) 78%,transparent) 32%,transparent 38%)}
.wg .mo-g{background-image:radial-gradient(circle,color-mix(in srgb,var(--w-ink) 14%,transparent) 30%,transparent 36%)}
`;

/* ================= 0.9 Studio: Figma-style properties on every element =================
   rot (deg), ls (letter spacing px), fill gradient (fillType 'grad', bg, bg2, ga), stroke style (bs: solid|dashed|dotted),
   custom drop shadow (sh 'custom': shx, shy, shb, shc, sho), inner shadow (ish), layer blur (blur), background blur (bblur) */
(() => { const es0 = elStyle; elStyle = function (el, f) {
  let c = es0(el, f); const s = el.s || {}, k = clamp(+f.fs || 1, .2, 5);
  const rot = +s.rot || 0;
  if (rot) { const cx = (f.w / 2).toFixed(1), cy = (f.h / 2).toFixed(1); c = c.replace(/transform:scale\([^)]*\);transform-origin:0 0;/, ''); c += `transform-origin:0 0;transform:translate(${cx}px,${cy}px) rotate(${rot}deg) translate(-${cx}px,-${cy}px)${k !== 1 ? ` scale(${k})` : ''};` }
  if (s.ls !== undefined && s.ls !== '' && +s.ls) c += `letter-spacing:${clamp(+s.ls, -10, 40)}px;`;
  if (s.fillType === 'grad') { const a = tone(s.bg) || 'var(--w-accent)', b = tone(s.bg2) || 'transparent'; c += `--ebg:linear-gradient(${+s.ga || 135}deg,${a},${b});--eb:transparent;` }
  const bw = clamp(+s.bw || 0, 0, 20), bc = tone(s.bc) || 'var(--w-ink)';
  if (bw && (s.bs === 'dashed' || s.bs === 'dotted')) { c = c.replace(/box-shadow:inset 0 0 0 [^;]*;/, ''); c += `outline:${bw}px ${s.bs} ${bc};outline-offset:-${bw}px;border-radius:var(--er,var(--w-er));` }
  if (s.ish) { const inner = 'inset 0 2px 7px rgba(0,0,0,.28)'; if (/box-shadow:inset 0 0 0/.test(c)) c = c.replace(/box-shadow:(inset 0 0 0 [^;]*);/, `box-shadow:$1,${inner};`); else c += `box-shadow:${inner};`; c += 'border-radius:var(--er,var(--w-er));' }
  const filt = [];
  if (s.sh === 'custom') { const col = tone(s.shc) || '#000', o = clamp(s.sho === undefined || s.sho === '' ? 25 : +s.sho, 0, 100); filt.push(`drop-shadow(${+s.shx || 0}px ${s.shy === undefined || s.shy === '' ? 6 : +s.shy}px ${s.shb === undefined || s.shb === '' ? 14 : clamp(+s.shb, 0, 100)}px color-mix(in srgb,${col} ${o}%,transparent))`) }
  if (+s.blur) filt.push(`blur(${clamp(+s.blur, 0, 50)}px)`);
  if (filt.length) { if (/filter:drop-shadow/.test(c) && s.sh !== 'custom') c = c.replace(/filter:([^;]*);/, `filter:$1 ${filt.join(' ')};`); else { c = c.replace(/filter:[^;]*;/, ''); c += `filter:${filt.join(' ')};` } }
  if (+s.bblur) c += `backdrop-filter:blur(${clamp(+s.bblur, 0, 60)}px);-webkit-backdrop-filter:blur(${clamp(+s.bblur, 0, 60)}px);border-radius:var(--er,var(--w-er));`;
  return c;
} })();

/* ---------- one floating tooltip for every [data-tip], above all panels, kept on screen ---------- */
(() => {
  const T = document.createElement('div'); T.id = 'tipf'; T.setAttribute('role', 'tooltip'); document.body.appendChild(T);
  let cur = null, timer = 0;
  const label = el => { const t = el.dataset.tip || ''; const m = /^(.*?)\s{2,}(\S.*)$/.exec(t); return m ? `${esc(m[1])}<kbd>${esc(m[2])}</kbd>` : esc(t) };
  function place(el) {
    T.innerHTML = label(el); const r = el.getBoundingClientRect(), tw = T.offsetWidth, th = T.offsetHeight, g = 8, W = innerWidth, H = innerHeight;
    let side = el.classList.contains('tr') ? 'right' : el.classList.contains('tup') ? 'top' : 'bottom';
    if (side === 'bottom' && r.bottom + g + th > H) side = 'top'; if (side === 'top' && r.top - g - th < 0) side = 'bottom'; if (side === 'right' && r.right + g + tw > W) side = 'left';
    let x, y; if (side === 'right') { x = r.right + g; y = r.top + r.height / 2 - th / 2 } else if (side === 'left') { x = r.left - g - tw; y = r.top + r.height / 2 - th / 2 } else { x = r.left + r.width / 2 - tw / 2; y = side === 'top' ? r.top - g - th : r.bottom + g }
    T.style.left = clamp(x, 6, W - tw - 6) + 'px'; T.style.top = clamp(y, 6, H - th - 6) + 'px'; T.classList.add('on');
  }
  const hide = () => { clearTimeout(timer); cur = null; T.classList.remove('on') };
  document.addEventListener('pointerover', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el === cur) return; hide(); if (!el || !el.dataset.tip) return; cur = el; timer = setTimeout(() => { if (cur === el && document.contains(el)) place(el) }, 380) }, true);
  document.addEventListener('pointerdown', hide, true); document.addEventListener('scroll', hide, true); addEventListener('blur', hide);
  document.addEventListener('focusin', e => { const el = e.target.closest && e.target.closest('[data-tip]'); if (el && el.matches(':focus-visible')) { cur = el; place(el) } });
  document.addEventListener('focusout', hide);
})();

/* ================= 0.9 interactions: one-click presets and rules that read as sentences ================= */
const IX_WHEN = { click: 'Tapped', toggle: 'Toggled', input: 'Typed in', complete: 'Task done', timerDone: 'Timer ends', change: 'Value changes' };
function ixNewVar(w, base, val) { const d = wData(w); let n = base, i = 2; while (Object.prototype.hasOwnProperty.call(d.vars, n)) n = base + i++; d.vars[n] = val; return n }
const ixFirst = (trig, want) => trig.includes(want) ? want : trig[0];
const IX_PRESETS = [
  ['count', 'plus', 'Count taps', (w, el, t) => t.includes('click'), (w, el) => { const v = ixNewVar(w, 'taps', 0); return { on: 'click', act: 'setVar', p: { var: v, expr: v + '+1' }, cond: null } }],
  ['toggle', 'check', 'On / off', (w, el, t) => t.includes('click'), (w, el) => { const v = ixNewVar(w, 'on', 0); return { on: 'click', act: 'toggleVar', p: { var: v }, cond: null } }],
  ['link', 'link', 'Open a link', (w, el, t) => t.includes('click'), () => ({ on: 'click', act: 'openUrl', p: { url: 'https://' }, cond: null })],
  ['copy', 'copy', 'Copy text', (w, el, t) => t.includes('click'), (w, el) => ({ on: 'click', act: 'copyText', p: { text: (el.p && (el.p.label || el.p.text)) || '' }, cond: null })],
  ['notify', 'bell', 'Notify me', () => true, (w, el) => ({ on: ixFirst(TRIG_BY_TYPE[el.type] || ['click'], el.type === 'timer' ? 'timerDone' : 'click'), act: 'notify', p: { title: el.type === 'timer' ? 'Time’s up' : 'Hello from ' + w.name, body: '' }, cond: null })],
  ['flip', 'shuffle', 'Flip to back', (w, el, t) => t.includes('click'), () => ({ on: 'click', act: 'switchView', p: { view: 'back' }, cond: null })],
  ['task', 'list', 'Add a task', (w, el, t) => t.includes('click') && w.elements.some(e => e.type === 'tasks'), () => ({ on: 'click', act: 'addTask', p: { text: 'New task' }, cond: null })],
  ['timer', 'timer', 'Start timer', (w, el, t) => t.includes('click') && w.elements.some(e => e.type === 'timer'), () => ({ on: 'click', act: 'timerStart', p: { target: '' }, cond: null })],
  ['media', 'music', 'Play / pause', (w, el, t) => t.includes('click'), () => ({ on: 'click', act: 'media', p: { cmd: 'playpause' }, cond: null })]
];
function ixSentence(r, w) {
  const p = r.p || {}, q = s => '“' + String(s || '').slice(0, 26) + (String(s || '').length > 26 ? '…' : '') + '”';
  let t;
  switch (r.act) {
    case 'setVar': t = !p.var ? 'Update a value' : p.expr === p.var + '+1' ? `Add 1 to ${p.var}` : p.expr === p.var + '-1' ? `Subtract 1 from ${p.var}` : p.expr === '' || p.expr === undefined ? `Clear ${p.var}` : `Set ${p.var} to ${p.expr}`; break;
    case 'toggleVar': t = p.var ? `Flip ${p.var} on/off` : 'Flip a value'; break;
    case 'openUrl': t = p.url && p.url !== 'https://' ? 'Open ' + p.url.replace(/^https?:\/\//, '').slice(0, 28) : 'Open a link'; break;
    case 'addTask': t = 'Add task ' + q(p.text); break;
    case 'completeTask': t = 'Complete the next task'; break; case 'clearDone': t = 'Clear finished tasks'; break;
    case 'timerStart': t = 'Start the timer'; break; case 'timerPause': t = 'Pause the timer'; break; case 'timerReset': t = 'Reset the timer'; break;
    case 'notify': t = 'Notify ' + q(p.title); break; case 'switchView': t = `Show the ${p.view || 'main'} view`; break;
    case 'copyText': t = 'Copy ' + q(p.text); break; case 'media': t = { playpause: 'Play / pause music', next: 'Next track', previous: 'Previous track' }[p.cmd] || 'Control music'; break;
    case 'launchApp': t = 'Launch ' + (p.app || 'an app'); break; case 'openPath': t = 'Open ' + (p.path || 'a file'); break;
    default: t = (ACTIONS[r.act] || {}).label || r.act;
  }
  return t;
}
