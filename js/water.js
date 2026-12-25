'use strict';
// Water by the bottle, spread from waking to bedtime, and the safety steps for training after a break.
//
// Water:  day.waterLog = [{ id, ml, at }] with at in minutes from midnight; day.water keeps the total in litres.
// Dizzy spells during a workout: day.dizzy = [{ at, during }].
// iPhone alerts come from water.ics, a repeating calendar he subscribes to once. A web page can't schedule its own.

/* ---------- Water ---------- */
const BOTTLE_ML = 1000, WATER_END = 22 * 60 + 30; // stops at 10:30 pm so it doesn't break his sleep
const litres = ml => `${round(ml / 1000, 2)} L`;
const waterLogOn = k => { const d = peekDay(k); return d.waterLog || (d.water ? [{ id: 'typed', ml: d.water * 1000, at: null }] : []); };
const waterMl = k => Math.round(sum(waterLogOn(k).map(x => x.ml)));
const waterExtra = k => !appPaused(k) && !!(plannedDay(k) || workoutsOn(k).length); // one more bottle on gym days
const waterGoalMl = k => ((state.targets.water || 3) + (waterExtra(k) ? 1 : 0)) * 1000;

// The day starts when he wakes: the logged wake time, or else the first time the app is opened after 5 am.
function noteUp() {
  const k = today(), m = nowMin();
  if (m < 300) return;
  try {
    const seen = JSON.parse(localStorage.getItem('rq-up') || 'null');
    if (seen?.k !== k) localStorage.setItem('rq-up', JSON.stringify({ k, m }));
  } catch (e) { /* falls back to 9 am */ }
}
function upAt(k) {
  const n = mainNight(k);
  if (n) return Math.max(300, n.end);
  try { const seen = JSON.parse(localStorage.getItem('rq-up') || 'null'); if (seen?.k === k) return seen.m; } catch (e) { /* use the default */ }
  return 540;
}
// Where he should be by now, and when the bottle he's on should be empty.
function waterPace(k = today(), now = nowMin()) {
  const goal = waterGoalMl(k), had = waterMl(k), start = upAt(k);
  // Waking late never means drinking faster than about a litre an hour.
  const end = clamp(Math.max(WATER_END, start + goal / 1000 * 60), start + 60, MIN_DAY - 1);
  const due = goal * clamp((now - start) / (end - start), 0, 1);
  const n = Math.floor(had / BOTTLE_ML) + 1;
  const by = start + (end - start) * Math.min(1, n * BOTTLE_ML / goal);
  return { goal, had, due, behind: due - had, n, by: Math.floor(by / 5) * 5 };
}
function waterLine(k) {
  const p = waterPace(k);
  if (p.had >= p.goal) return ['Goal reached. Sip if you\'re thirsty, no need for more.', 'done'];
  if (k !== today()) return [`${litres(p.goal - p.had)} short of the goal`, ''];
  if (p.behind >= 500) return [`About ${round(p.behind / 1000, 1)} L behind. Sip half a bottle over the next 30 minutes, don't chug it.`, 'late'];
  return [`Finish bottle ${p.n} by ${clock12(p.by)}.`, ''];
}
function waterCard(k) {
  const p = waterPace(k), [line, tone] = waterLine(k), count = Math.max(1, Math.ceil(p.goal / BOTTLE_ML));
  const bottles = Array.from({ length: count }, (_, n) => {
    const full = clamp((p.had - n * BOTTLE_ML) / BOTTLE_ML, 0, 1) * 100;
    return `<span class="wb${full >= 100 ? ' full' : ''}"><i style="height:${full}%"></i></span>`;
  }).join('');
  return `<section class="block card water-card"><div class="q-head"><h2>Water</h2><button class="link strong" data-a="openSheet" data-type="water" data-k="${k}">${litres(p.had)} of ${litres(p.goal)}</button></div>
    <div class="wb-row" role="img" aria-label="${litres(p.had)} of ${litres(p.goal)} drunk">${bottles}</div>
    <p class="sm wb-line ${tone}">${line}</p>
    <div class="wb-add"><button class="btn line" data-a="addWater" data-k="${k}" data-ml="${BOTTLE_ML / 2}">+ Half bottle</button><button class="btn solid" data-a="addWater" data-k="${k}" data-ml="${BOTTLE_ML}">+ Full bottle</button></div>
    ${k === today() && !state.settings.waterAlerts ? '<button class="link strong wb-remind" data-a="openSheet" data-type="waterAlerts">Turn on iPhone reminders</button>' : ''}</section>`;
}
function waterSheet(s) {
  const k = s.k || today(), log = waterLogOn(k);
  return `${sheetHead('Water', `${litres(waterMl(k))} of ${litres(waterGoalMl(k))}, ${k === today() ? 'today' : niceDate(k)}`)}
    ${log.length ? `<ul class="rows">${log.map(x => `<li><div class="row"><span>${litres(x.ml)}<em>${x.at != null ? clock12(x.at) : 'no time'}</em></span><button class="link danger" data-a="dropWater" data-k="${k}" data-id="${x.id}">Remove</button></div></li>`).join('')}</ul>` : '<p class="dim">Nothing logged yet.</p>'}
    <div class="wb-add"><button class="btn line" data-a="addWater" data-k="${k}" data-ml="${BOTTLE_ML / 2}">+ Half bottle</button><button class="btn solid" data-a="addWater" data-k="${k}" data-ml="${BOTTLE_ML}">+ Full bottle</button></div>
    <h3 class="sh-sub">Your goal</h3><p class="sm">${litres((state.targets.water || 3) * 1000)} a day in 1 litre bottles, and one more bottle on gym days, spread from waking up to ${clock12(WATER_END)}.</p>
    <div class="form"><button class="btn line wide" data-a="openSheet" data-type="targets">Change the goal</button><button class="btn line wide" data-a="openSheet" data-type="waterAlerts">iPhone reminders</button></div>`;
}
function waterAlertsSheet() {
  const feed = `webcal://${location.host}${location.pathname.replace(/[^/]*$/, '')}water.ics`;
  return `${sheetHead('Water reminders', '7 alerts a day, 9:30 am to 9:30 pm')}
    <p>Your iPhone's Calendar sends these, so they arrive even when Repsolute is closed.</p>
    <ol class="fc-steps"><li>Tap the button below, then tap Subscribe.</li><li>If you see <b>Remove Alarms</b>, keep it off. That switch silences the reminders.</li><li>In Settings, Notifications, Calendar: allow notifications and sounds.</li></ol>
    <div class="form"><a class="btn solid wide" href="${esc(feed)}" data-a="waterAlertsOpened">Add to iPhone Calendar</a>
    ${state.settings.waterAlerts ? '' : '<button class="btn line wide" data-a="waterAlertsDone">I\'ve added them</button>'}</div>
    <p class="sm dim">The times are fixed and keep coming even after you've finished your water. To stop them, open Calendar, tap Calendars, then the info button next to Water, and unsubscribe.</p>`;
}

/* ---------- Coming back after a break ---------- */
const BREAK_DAYS = 10, EASY_SESSIONS = 3;
// After 10 or more days off, the first three sessions are half the sets. n is which of the three comes next.
function comeback(k = today()) {
  const ds = [...new Set(state.workouts.map(w => w.date).filter(d => d < k))].sort();
  if (!ds.length) return null;
  const gap = daysBetween(ds[ds.length - 1], k);
  if (gap >= BREAK_DAYS) return { n: 1, gap };
  for (let x = ds.length - 1, n = 2; x > 0 && n <= EASY_SESSIONS; x--, n++) {
    const g = daysBetween(ds[x - 1], ds[x]);
    if (g >= BREAK_DAYS) return { n, gap: g };
  }
  return null;
}
const comebackBanner = c => `<p class="banner">Easy session ${c.n} of ${EASY_SESSIONS} after ${c.gap} days off: half the sets, longer rests.</p>`;
function readySheet(s) {
  const k = today(), c = comeback() || { n: 1, gap: BREAK_DAYS }, kcal = dayTotals(k).kcal, ml = waterMl(k), sl = sleepParts(k);
  const checks = [
    [kcal >= 400, 'Eaten', kcal ? `${fmt(kcal)} kcal logged today` : 'No food logged today', 'Have a proper meal 1 to 3 hours before, or a banana and some bread now, then wait 30 minutes.'],
    [ml >= 750, 'Had water', ml ? `${litres(ml)} so far today` : 'No water logged today', 'Sip 500 ml over the next 30 minutes before you go.'],
    [sl ? sl.total >= 6 : false, 'Slept', sl ? durText(sl.total * 60) : 'Sleep not logged', sl ? 'Short night: move the session to tomorrow if you can.' : 'Under 6 hours? Move the session to tomorrow.'],
  ];
  const ready = checks.every(x => x[0]);
  return `${sheetHead('Before you start', `Easy session ${c.n} of ${EASY_SESSIONS} after ${c.gap} days off`)}
    <ul class="ready">${checks.map(([ok, name, now, fix]) => `<li class="${ok ? 'ok' : ''}"><span class="rd-mark">${i(ok ? 'tick' : 'close')}</span><div><b>${name}</b><span>${now}</span>${ok ? '' : `<em>${fix}</em>`}</div></li>`).join('')}</ul>
    <h3 class="sh-sub">During the session</h3><ul class="coach-rules"><li>Walk or cycle easily for 5 minutes first.</li><li>Rest 2 to 3 minutes between sets, and walk around instead of standing still.</li><li>Breathe out as you push. Never hold your breath through a set.</li><li>Get up slowly from benches and machines.</li><li>First sign of dizziness, sickness or dim vision: stop and lie down.</li></ul>
    <div class="form sheet-foot">${ready ? '' : '<button class="btn solid wide" data-a="closeAll">Sort these first</button>'}<button class="btn ${ready ? 'solid' : 'line'} wide" data-a="startReady" data-id="${esc(s.id)}">${ready ? 'I feel fine, start' : 'They\'re done and I feel fine, start'}</button></div>
    <p class="sm dim">Already dizzy, sick or feverish? Don't train today.</p>`;
}
function dizzySheet() {
  return `${sheetHead('Stop and lie down')}
    <ol class="fc-steps"><li><b>Lie flat now</b>, on the floor if you need to, and put your feet up on a bench. If you can't lie down, sit with your head between your knees.</li><li><b>Tell someone near you</b> that you feel faint.</li><li>Stay down for 10 to 15 minutes, until it has fully passed.</li><li>Then sip water, and have something sweet if you haven't eaten.</li><li>Sit for a few minutes before you stand. No more sets today.</li><li><b>Don't ride or drive home.</b> Get a lift, or wait until you've been normal for a good while.</li></ol>
    <p class="warn-text"><b>Call 112</b> if you have chest pain, trouble breathing or a racing, uneven heartbeat, or if you passed out during a set. Anyone who faints and isn't awake within a minute needs an ambulance.</p>
    <div class="form sheet-foot"><button class="btn solid wide" data-a="dizzyEnd">Log it and end the workout</button></div>`;
}

/* ---------- Report ---------- */
function waterReport(days) {
  const out = [], logged = days.filter(k => waterMl(k) > 0);
  if (logged.length) {
    out.push(`Water: average ${round(avg(logged.map(waterMl)) / 1000, 1)} L on ${logged.length} of ${days.length} days logged, goal met on ${logged.filter(k => waterMl(k) >= waterGoalMl(k)).length}. ${logged.map(k => `${dayLabel(k)} ${litres(waterMl(k))}/${litres(waterGoalMl(k))}`).join(' | ')}`);
  } else out.push('Water not logged.');
  const spells = days.flatMap(k => (peekDay(k).dizzy || []).map(x => `${dayLabel(k)} ${clock24(x.at)}${x.during ? ` during ${x.during}, ${x.sets} sets in` : ''}`));
  if (spells.length) out.push(`DIZZY SPELLS: ${spells.join(' | ')}`);
  return out;
}

Object.assign(SHEETS, { water: waterSheet, waterAlerts: waterAlertsSheet, ready: readySheet, dizzy: dizzySheet });
const WATER_ACTIONS = {
  addWater(d) {
    const k = d.k || today(), day = getDay(k), ml = Number(d.ml), before = waterMl(k), goal = waterGoalMl(k);
    day.waterLog = [...waterLogOn(k), { id: uid(), ml, at: k === today() ? nowMin() : null }];
    day.water = round(waterMl(k) / 1000, 2);
    haptic();
    const hour = sum(day.waterLog.filter(x => x.at != null && nowMin() - x.at < 60).map(x => x.ml));
    if (before < goal && before + ml >= goal) { playBest(); Motion.after(() => Motion.say('Water goal reached')); }
    else {
      playFood();
      if (k === today() && hour > 1500) toast(`${litres(hour)} in the last hour. Slow down, sip the next one.`);
      else Motion.after(() => Motion.say(`+${litres(ml)}`));
    }
    commit();
  },
  dropWater(d) {
    const day = getDay(d.k);
    day.waterLog = waterLogOn(d.k).filter(x => x.id !== d.id);
    if (day.waterLog.length) day.water = round(waterMl(d.k) / 1000, 2); else { delete day.waterLog; delete day.water; }
    haptic();
    commit();
  },
  waterAlertsOpened() { haptic(); }, // the link itself opens Calendar
  waterAlertsDone() { state.settings.waterAlerts = true; toast('Reminders set'); closeSheet(); },
  startReady(d) { ui.sheet = null; ui.sheetStack = []; startWorkout(findDay(d.id), today(), true); },
  dizzyEnd() {
    const a = state.active, day = getDay(today()), sets = a ? sum(a.exercises.map(e => e.sets.filter(x => x.done && isWorking(x)).length)) : 0;
    day.dizzy = [...(day.dizzy || []), { at: nowMin(), during: a?.name || null, sets }];
    ui.sheet = null; ui.sheetStack = [];
    if (sets) finishWorkout(true);
    else { state.active = null; stopRest(); releaseWake(); commit(); }
    toast('Logged. Rest now, and don\'t ride home yet.');
  },
};
