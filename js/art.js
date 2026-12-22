'use strict';
// Everything drawn by code: the mountain, dials, the radar, rank badges and the exercise photos' lookup.
// Colours come from the theme through CSS, so nothing here names one.

/* ---------- The mountain ---------- */
// Stacked contour lines, back to front, each hiding what is behind it. You climb the left face as your XP grows.
const Mountain = (() => {
  const W = 360, H = 210, ROWS = 20, COLS = 60, PEAK = 0.66;
  const hash = (a, b) => { const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return s - Math.floor(s); };
  const noise = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - xi), w = f(y - yi);
    const a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * u + (c - a) * w + (a - b - c + d) * u * w;
  };
  const bump = (x, at, wide) => Math.exp(-((x - at) ** 2) / (2 * wide * wide));
  let built = null;
  function build() {
    if (built) return built;
    const top = new Array(COLS + 1).fill(H), rows = [];
    for (let r = 0; r < ROWS; r++) {
      const z = r / (ROWS - 1), base = H * (0.5 + z * 0.5);
      const pts = [];
      for (let c = 0; c <= COLS; c++) {
        const x = c / COLS;
        const lift = bump(x, PEAK, 0.13) * bump(z, 0.42, 0.24) * 118 + bump(x, 0.3, 0.1) * bump(z, 0.6, 0.2) * 56 + bump(x, 0.95, 0.12) * bump(z, 0.7, 0.2) * 42;
        const y = base - lift * (0.62 + 0.62 * noise(x * 9, r * 0.33)) - noise(x * 24, r * 0.7) * 5;
        pts.push([x * W, y]);
        top[c] = Math.min(top[c], y);
      }
      rows.push(pts);
    }
    const line = pts => pts.map((p, n) => `${n ? 'L' : 'M'}${p[0].toFixed(0)} ${p[1].toFixed(1)}`).join('');
    const contours = rows.map((pts, r) => `<path d="${line(pts)}L${W} ${H + 4}L0 ${H + 4}Z" style="opacity:${(0.35 + 0.65 * Math.sin(Math.PI * (r + 3) / (ROWS + 5))).toFixed(2)}"/>`).join('');
    let peak = 0;
    top.forEach((y, n) => { if (y < top[peak]) peak = n; });
    built = { contours, ridge: top.map((y, n) => [n / COLS * W, y]), peak };
    return built;
  }
  return {
    // pct 0 to 1: how far up the climb to show.
    svg(pct = 0) {
      const m = build(), foot = Math.round(COLS * 0.4), to = foot + clamp(pct, 0, 1) * (m.peak - foot), n = Math.floor(to), a = m.ridge[n], b = m.ridge[Math.min(n + 1, m.peak)];
      const at = [a[0] + (b[0] - a[0]) * (to - n), a[1] + (b[1] - a[1]) * (to - n)];
      const walked = [...m.ridge.slice(foot, n + 1), at].map((p, k) => `${k ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
      const summit = m.ridge[m.peak];
      return `<svg class="mtn" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMaxYMax slice" aria-hidden="true"><g class="mtn-lines">${m.contours}</g><path class="mtn-walk" d="${walked}"/><path class="mtn-flag" d="M${summit[0]} ${summit[1].toFixed(1)}v-15l9 4-9 4"/><circle class="mtn-you" cx="${at[0].toFixed(1)}" cy="${at[1].toFixed(1)}" r="4.500"/></svg>`;
    },
  };
})();

/* ---------- Dial: a ring of ticks that lights up ---------- */
function dial({ id, pct, size = 210, over = false, inner = '' }) {
  const p = clamp(pct || 0, 0, 1), r = 88, len = 2 * Math.PI * r, tick = len / 72;
  return `<div class="dial${over ? ' over' : ''}" style="--size:${size}px"><svg viewBox="0 0 200 200" aria-hidden="true">
    <defs><mask id="dm-${id}"><circle cx="100" cy="100" r="${r}" pathLength="100" class="dial-mask" style="stroke-dashoffset:${(100 - p * 100).toFixed(1)}"/></mask></defs>
    <circle cx="100" cy="100" r="${r}" class="dial-ticks" stroke-dasharray="2 ${(tick - 2).toFixed(3)}"/>
    <circle cx="100" cy="100" r="${r}" class="dial-ticks lit" stroke-dasharray="2 ${(tick - 2).toFixed(3)}" mask="url(#dm-${id})"/>
    <circle cx="100" cy="100" r="72" class="dial-ring"/><circle cx="100" cy="100" r="72" pathLength="100" class="dial-arc" style="stroke-dashoffset:${(100 - p * 100).toFixed(1)}"/></svg>
    <div class="dial-in">${inner}</div></div>`;
}
const miniRing = (pct, inner = '') => `<span class="mring"><svg viewBox="0 0 44 44" aria-hidden="true"><circle cx="22" cy="22" r="18"/><circle cx="22" cy="22" r="18" pathLength="100" class="on" style="stroke-dashoffset:${(100 - clamp(pct || 0, 0, 1) * 100).toFixed(1)}"/></svg>${inner}</span>`;

/* ---------- Radar ---------- */
function radar(axes) { // [{ label, v: 0 to 1, note }]
  const C = 120, R = 78, pt = (n, r) => { const a = -Math.PI / 2 + n * 2 * Math.PI / axes.length; return [C + 20 + Math.cos(a) * r, C + Math.sin(a) * r]; };
  const poly = f => axes.map((x, n) => pt(n, f(x)).map(q => q.toFixed(1)).join(',')).join(' ');
  return `<svg class="radar" viewBox="0 0 280 240" role="img" aria-label="${esc(axes.map(x => `${x.label} ${x.note}`).join(', '))}">
    ${[0.33, 0.66, 1].map(f => `<circle cx="${C + 20}" cy="${C}" r="${(R * f).toFixed(1)}" class="rd-ring"/>`).join('')}
    ${axes.map((_, n) => { const [x, y] = pt(n, R); return `<line x1="${C + 20}" y1="${C}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" class="rd-spoke"/>`; }).join('')}
    <polygon points="${poly(x => R * Math.max(0.04, clamp(x.v, 0, 1)))}" class="rd-shape"/>
    ${axes.map((x, n) => { const [px, py] = pt(n, R + 17), mid = Math.abs(px - C - 20) < 6; return `<text x="${px.toFixed(1)}" y="${py.toFixed(1)}" text-anchor="${mid ? 'middle' : px > C + 20 ? 'start' : 'end'}" class="rd-label">${esc(x.label)}<tspan class="rd-note" x="${px.toFixed(1)}" dy="13">${esc(x.note)}</tspan></text>`; }).join('')}
  </svg>`;
}

/* ---------- Ranks ---------- */
const RANKS = ['Bronze', 'Silver', 'Gold', 'Platinum', 'Diamond', 'Legend'];
function rankFor(level) {
  const tier = Math.min(Math.floor((level - 1) / 3), RANKS.length - 1), step = Math.min(level - 1 - tier * 3, 2);
  return { tier, step, name: `${RANKS[tier]} ${['I', 'II', 'III'][step]}` };
}
const rankBadge = level => {
  const r = rankFor(level);
  return `<span class="rank rank-${r.tier}"><svg viewBox="0 0 64 56" aria-hidden="true"><path class="rk-wing" d="M20 16L3 10l6 11-5 1 8 8-4 2 13 8zM44 16l17-6-6 11 5 1-8 8 4 2-13 8z"/><path class="rk-body" d="M32 4l14 7v17c0 10-6 17-14 22-8-5-14-12-14-22V11z"/>${Array.from({ length: r.step + 1 }, (_, n) => `<path class="rk-bar" d="M24 ${35 - n * 8}l8-6 8 6"/>`).join('')}</svg><b>${r.name}</b></span>`;
};

/* ---------- Exercise photos ---------- */
// Public-domain photos from free-exercise-db, two frames each: start and end of the movement.
const MOVE_PHOTOS = {
  "Machine chest press": "machine-bench-press",
  "Flat machine chest press": "machine-bench-press",
  "Barbell bench press": "barbell-bench-press-medium-grip",
  "Dumbbell bench press": "dumbbell-bench-press",
  "Smith machine bench press": "smith-machine-bench-press",
  "Cable chest press": "cable-chest-press",
  "Push-up": "pushups",
  "Chest dip": "dips-chest-version",
  "Incline machine chest press": "leverage-incline-chest-press",
  "Incline dumbbell press": "incline-dumbbell-press",
  "Incline barbell bench press": "barbell-incline-bench-press-medium-grip",
  "Incline Smith machine press": "smith-machine-incline-bench-press",
  "Low-to-high cable fly": "low-cable-crossover",
  "Pec deck": "butterfly",
  "Cable fly": "cable-crossover",
  "Dumbbell fly": "dumbbell-flyes",
  "Lat pulldown": "wide-grip-lat-pulldown",
  "Wide or medium-grip lat pulldown": "wide-grip-lat-pulldown",
  "Neutral-grip lat pulldown": "v-bar-pulldown",
  "Machine pulldown": "full-range-of-motion-lat-pulldown",
  "Pull-up": "pullups",
  "Straight-arm pulldown": "straight-arm-pulldown",
  "Chest-supported row": "dumbbell-incline-row",
  "Chest-supported machine row": "leverage-iso-row",
  "Seated cable row": "seated-cable-rows",
  "Single-arm cable row": "seated-one-arm-cable-pulley-rows",
  "Single-arm dumbbell row": "one-arm-dumbbell-row",
  "T-bar row": "t-bar-row-with-handle",
  "Barbell row": "bent-over-barbell-row",
  "Machine shoulder press": "machine-shoulder-military-press",
  "Seated machine shoulder press": "machine-shoulder-military-press",
  "Seated dumbbell shoulder press": "dumbbell-shoulder-press",
  "Smith machine shoulder press": "smith-machine-overhead-shoulder-press",
  "Cable lateral raises": "standing-low-pulley-deltoid-raise",
  "Machine lateral raises": "side-lateral-raise",
  "Dumbbell lateral raises": "side-lateral-raise",
  "Reverse pec deck": "reverse-machine-flyes",
  "Cable rear delt fly": "cable-rear-delt-fly",
  "Dumbbell rear delt fly": "seated-bent-over-rear-delt-raise",
  "Face pull": "face-pull",
  "EZ-bar biceps curls": "ez-bar-curl",
  "Dumbbell curls": "dumbbell-bicep-curl",
  "Cable biceps curls": "standing-biceps-cable-curl",
  "Preacher curls": "preacher-curl",
  "Machine preacher curl": "machine-preacher-curls",
  "Incline dumbbell curl": "incline-dumbbell-curl",
  "Hammer curls": "hammer-curls",
  "Dumbbell hammer curls": "hammer-curls",
  "Rope hammer curl": "cable-hammer-curls-rope-attachment",
  "Rope triceps pushdown": "triceps-pushdown-rope-attachment",
  "Rope pushdown": "triceps-pushdown-rope-attachment",
  "Triceps pushdowns": "triceps-pushdown",
  "Straight-bar pushdown": "triceps-pushdown",
  "Overhead cable triceps extension": "cable-rope-overhead-triceps-extension",
  "Skull crusher": "ez-bar-skullcrusher",
  "Machine triceps extension": "machine-triceps-extension",
  "Close-grip bench press": "close-grip-barbell-bench-press",
  "Leg press": "leg-press",
  "Hack squat or leg press": "leg-press",
  "Hack squat": "hack-squat",
  "Smith machine squat": "smith-machine-squat",
  "Barbell back squat": "barbell-squat",
  "Goblet squat": "goblet-squat",
  "Bulgarian split squat": "split-squat-with-dumbbells",
  "Leg extension": "leg-extensions",
  "Seated leg curl": "seated-leg-curl",
  "Lying leg curl": "lying-leg-curls",
  "Romanian deadlift": "romanian-deadlift",
  "Hip thrust machine": "barbell-hip-thrust",
  "Barbell hip thrust": "barbell-hip-thrust",
  "Cable kickback": "one-legged-cable-kickback",
  "Hip abductor machine": "thigh-abductor",
  "Standing calf raises": "standing-calf-raises",
  "Seated calf raises": "seated-calf-raise",
  "Leg press calf raise": "calf-press-on-the-leg-press-machine",
  "Cable crunches": "cable-crunch",
  "Hanging knee raises": "hanging-leg-raise",
  "Captain's chair knee raise": "knee-hip-raise-on-parallel-bars",
  "Machine crunch": "ab-crunch-machine",
  "Reverse crunch": "reverse-crunch",
  "Plank": "plank",
  "Walking lunge": "dumbbell-lunges",
  "45-degree back extension": "hyperextensions-back-extensions",
};
const movePhoto = (name, frame = 0) => (MOVE_PHOTOS[name] ? `moves/${MOVE_PHOTOS[name]}-${frame}.webp` : null);
const moveThumb = name => {
  const src = movePhoto(name);
  return `<span class="thumb">${src ? `<img src="${src}" alt="" width="320" height="240" loading="lazy" decoding="async">` : i('train')}</span>`;
};
// Both frames on top of each other: it reads as the movement.
const moveDemo = name => (movePhoto(name) ? `<div class="demo" role="img" aria-label="${esc(name)}, start and end position"><img src="${movePhoto(name, 0)}" alt="" width="320" height="240"><img src="${movePhoto(name, 1)}" alt="" width="320" height="240"></div>` : '');
const dayPhoto = day => { const e = day?.exercises.find(x => movePhoto(x.name)); return e ? movePhoto(e.name) : null; };
