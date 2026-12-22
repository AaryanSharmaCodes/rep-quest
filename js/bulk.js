'use strict';
// The lean bulk, from 23 Dec 2026. READ THIS BEFORE ANY CHECK-IN OR CALORIE CHANGE:
// the calories are not fixed. They are recalculated at EVERY weekly check-in from what his body actually did
// (weigh-ins against logged food), never from a formula alone, and shipped as a new coach update in coach.js.
//
// state.bulk comes from the coach update: { from, settle, maint, maintSd, aim, lo, hi }.
//   maint / maintSd   best estimate of maintenance, in the calories he logs, and how sure it is
//   aim, lo, hi       weekly gain in kg: the goal and the range that counts as on pace
//   settle            first day used for the maths; the days before are food and water coming back after the trip

const BULK_MIN_WEIGH = 10, BULK_MIN_DAYS = 12, BULK_MIN_FOOD = 0.8; // enough data to change calories
const BULK_MAX_STEP = 150;

// Solves maintenance from the energy balance: each morning's weight is the starting weight plus everything eaten
// before it, minus maintenance for every day passed, divided by the energy in a kilo.
function solveMaintenance(weights, kcalOn, from) {
  if (weights.length < 3) return null;
  const last = weights[weights.length - 1].date, n = Math.max(1, daysBetween(from, last));
  const eaten = Array.from({ length: n }, (_, i) => kcalOn(addDays(from, i)));
  const known = eaten.filter(x => x != null);
  if (!known.length) return null;
  const mean = avg(known); // a day he forgot to log counts as an average day
  const cum = [0];
  eaten.forEach(x => cum.push(cum[cum.length - 1] + (x ?? mean)));
  const pts = weights.map(w => { const d = daysBetween(from, w.date); return { x: -d / KCAL_PER_KG, y: w.v - cum[d] / KCAL_PER_KG }; });
  const mx = avg(pts.map(p => p.x)), my = avg(pts.map(p => p.y));
  const sxx = sum(pts.map(p => (p.x - mx) ** 2));
  if (!sxx) return null;
  const maint = sum(pts.map(p => (p.x - mx) * (p.y - my))) / sxx;
  const sd = Math.sqrt(sum(pts.map(p => (p.y - my - maint * (p.x - mx)) ** 2)) / Math.max(1, pts.length - 2));
  const noise = Math.max(sd, avg(weights.map(w => w.v)) * DAILY_NOISE_PCT / 100);
  const coverage = known.length / n;
  return { maint, se: Math.hypot(noise / Math.sqrt(sxx) * AUTOCORRELATION, coverage >= 0.8 ? 100 : 220), eaten: mean, coverage, foodDays: known.length, days: n };
}

function bulkMath(now = today()) {
  const b = state.bulk;
  if (!b) return null;
  const target = targetsOn(now < b.from ? b.from : now).kcal, surplus = b.aim * KCAL_PER_KG / 7;
  const weights = series('weight', 0).filter(p => p.date >= b.settle && p.date <= now);
  const full = k => { const t = dayTotals(k); return t.items && t.kcal >= targetsOn(k).kcal * 0.5 ? t.kcal : null; }; // half-logged days would fake a low intake
  const out = { ...b, target, surplus, weighIns: weights.length, days: 0, foodDays: 0, coverage: 0, now: b.maint, sd: b.maintSd, status: now < b.settle ? 'settling' : 'measuring', next: target };
  const fit = weights.length ? solveMaintenance(weights, full, b.settle) : null;
  const line = weights.length >= 3 ? fitLine(weights) : null;
  if (line) { out.rate = line.slope * 7; out.rateSe = line.se * 7; }
  if (!fit) return out;
  // The November estimate and the new data, each weighted by how sure it is.
  const w0 = 1 / b.maintSd ** 2, w1 = 1 / fit.se ** 2;
  out.measured = fit.maint; out.measuredSd = fit.se;
  out.now = (b.maint * w0 + fit.maint * w1) / (w0 + w1); out.sd = Math.sqrt(1 / (w0 + w1));
  out.days = fit.days; out.foodDays = fit.foodDays; out.coverage = fit.coverage; out.eaten = fit.eaten;
  const waist = series('waist', 0), w0cm = waist.filter(x => x.date <= addDays(b.from, 6)).pop(), w1cm = waist[waist.length - 1];
  if (w0cm && w1cm && w1cm.date > w0cm.date) out.waist = w1cm.v - w0cm.v;
  if (weights.length < BULK_MIN_WEIGH || fit.days < BULK_MIN_DAYS || fit.coverage < BULK_MIN_FOOD) return out;
  const ideal = Math.round((out.now + surplus) / 25) * 25;
  const step = clamp(ideal - target, -BULK_MAX_STEP, BULK_MAX_STEP);
  const fast = out.rate - out.rateSe > b.hi, slow = out.rate + out.rateSe < b.lo;
  out.ideal = ideal;
  if ((fast && step <= -50) || (slow && step >= 50)) { out.status = fast ? 'fast' : 'slow'; out.next = target + step; } else out.status = 'hold';
  return out;
}

const kgWk = (x, p = 2) => `${signed(x, p)} kg a week`;
// What the numbers say, in one or two plain sentences.
function bulkVerdict(m) {
  if (m.status === 'settling') return ['Getting back to normal', `Weight jumps around for a few days after a trip. The maths starts on ${shortDate(m.settle)}.`];
  if (m.status === 'measuring') {
    const need = [m.weighIns < BULK_MIN_WEIGH ? `${BULK_MIN_WEIGH - m.weighIns} more weigh-ins` : '', m.days < BULK_MIN_DAYS ? `${BULK_MIN_DAYS - m.days} more days` : '', m.days && m.coverage < BULK_MIN_FOOD ? 'food logged on more days' : ''].filter(Boolean);
    return ['Measuring your body', `Eat ${fmt(m.target)} kcal and keep logging. ${need.length ? `Still needed before calories move: ${need.join(', ')}.` : ''}`];
  }
  if (m.status === 'fast') return ['Gaining too fast', `${kgWk(m.rate)} is over the range, and the extra is mostly fat. The maths says about ${fmt(m.next)} kcal. Confirm it at your check-in.`];
  if (m.status === 'slow') return ['Gaining too slowly', `${kgWk(m.rate)} is under the range. The maths says about ${fmt(m.next)} kcal. Confirm it at your check-in.`];
  return ['On pace', `${kgWk(m.rate)}, close enough to your goal to keep ${fmt(m.target)} kcal.`];
}
function bulkCard() {
  const m = bulkMath();
  if (!m) return '';
  const [title, body] = bulkVerdict(m);
  const lo = -0.2, hi = 0.8, at = v => clamp((v - lo) / (hi - lo) * 100, 0, 100);
  const has = m.rate != null && m.weighIns >= 5;
  return `<section class="block card bulk-card"><div class="q-head"><h2>Lean bulk</h2><span class="tag">${title}</span></div>
    <p class="dim sm">${body}</p>
    <div class="pace" role="img" aria-label="Goal ${m.lo} to ${m.hi} kg a week${has ? `, now ${round(m.rate, 2)}` : ''}"><i class="pace-band" style="left:${at(m.lo)}%;width:${at(m.hi) - at(m.lo)}%"></i>${has ? `<i class="pace-now" style="left:${at(m.rate)}%"></i>` : ''}</div>
    <div class="pace-ends"><span style="left:${at(0)}%">0</span><span style="left:${at((m.lo + m.hi) / 2)}%">${m.lo} to ${m.hi}</span><span style="left:${at(0.6)}%">0.6 kg/wk</span></div>
    <dl class="trio"><div><dd>${fmt(m.now)}</dd><dt>you burn, ± ${Math.round(m.sd)}</dt></div><div><dd>+${fmt(m.target - m.now)}</dd><dt>surplus a day</dt></div><div><dd>${fmt(m.target)}</dd><dt>kcal to eat</dt></div></dl></section>`;
}
// Goes into every report, so the recalculation can't be forgotten.
function bulkReport() {
  const m = bulkMath();
  if (!m) return [];
  const out = ['', `LEAN BULK MATHS (since ${dayLabel(m.from)})`,
    'FOR CLAUDE, EVERY CHECK-IN: recalculate the calories from these real numbers, say "keep" or "change to X" with the working, and ship it as a new coach update with new `bulk` values. Do not skip this and do not fall back to a formula.',
    `Goal ${signed(m.aim, 2)} kg a week (on pace: ${m.lo} to ${m.hi}). Current target ${fmt(m.target)} kcal. Starting estimate of maintenance ${fmt(m.maint)} ± ${m.maintSd} kcal, solved from Nov to Dec data.`,
    `Data used: ${m.weighIns} weigh-ins and ${m.foodDays} full food days since ${dayLabel(m.settle)} (the days before are post-trip water).`];
  if (m.measured != null) out.push(`New data alone: maintenance ${fmt(m.measured)} ± ${Math.round(m.measuredSd)} kcal, eating ${fmt(m.eaten)} on average. Combined best estimate: ${fmt(m.now)} ± ${Math.round(m.sd)} kcal.`);
  if (m.rate != null) out.push(`Weight is moving ${signed(m.rate, 2)} ± ${round(m.rateSe, 2)} kg a week.${m.waist != null ? ` Waist ${signed(m.waist, 1)} cm since the bulk started.` : ''}`);
  const verdict = { settling: 'too early, keep the target', measuring: `not enough data to change calories yet (needs ${BULK_MIN_WEIGH} weigh-ins over ${BULK_MIN_DAYS} days with food logged on ${BULK_MIN_FOOD * 100}% of them)`, hold: `keep ${fmt(m.target)} kcal`, fast: `too fast: change to ${fmt(m.next)} kcal`, slow: `too slow: change to ${fmt(m.next)} kcal` }[m.status];
  out.push(`App's own answer: ${verdict}. Check it against waist, lifts and how complete the food log is.`);
  return out;
}
