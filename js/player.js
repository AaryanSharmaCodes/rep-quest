'use strict';
// The player card: level, rank and five stats, all worked out from what was really logged.

const STAT_DAYS = 14;
// The last 14 days that count: today only once something is on it, and never a paused day.
function statDays() {
  const out = [];
  for (let n = 0; out.length < STAT_DAYS && n < 60; n++) {
    const k = addDays(today(), -n);
    if (state.profile.startDate && k < state.profile.startDate) break;
    if (appPaused(k) || (n === 0 && !dayCounts(k))) continue;
    out.push(k);
  }
  return out;
}
function playerStats() {
  const days = statDays(), n = days.length || 1;
  const share = f => sum(days.map(f)) / n;
  const did = (k, id) => questsFor(k).find(q => q.id === id).done;
  const gains = liftRows().filter(l => l.pct != null).slice(0, 10).map(l => clamp(l.pct, 0, 20) / 20);
  const list = [
    { id: 'str', name: 'Strength', v: gains.length ? avg(gains) : 0, how: gains.length ? `Your last ${gains.length} lifts, compared with where they started. Full marks at 20% stronger.` : 'Train a lift twice and this starts moving.' },
    { id: 'fuel', name: 'Fuel', v: share(k => (did(k, 'protein') ? 0.6 : 0) + (did(k, 'calories') ? 0.4 : 0)), how: 'Days you hit protein (worth more) and calories.' },
    { id: 'grit', name: 'Grit', v: share(k => (dayTotals(k).items || peekDay(k).weight != null || workoutsOn(k).length ? 0.5 : 0) + (did(k, 'train') && dayCounts(k) ? 0.5 : 0)), how: 'Days you showed up: something logged, and the planned workout or rest done.' },
    { id: 'rest', name: 'Rest', v: share(k => { const h = sleepTotal(k); return h == null ? 0 : clamp((h - 4) / 3.5, 0, 1); }), how: 'Sleep per day. Full marks from 7.5 hours, naps included.' },
    { id: 'body', name: 'Health', v: share(k => { const all = suppsOn(k).length; return all ? suppTaken(k).length / all : 0; }), how: 'Supplements ticked off.' },
  ];
  return list.map(s => ({ ...s, score: Math.round(clamp(s.v, 0, 1) * 10) }));
}
function xpToday() {
  const k = today(), logged = peekDay(k).weight != null || dayTotals(k).items > 0;
  return (logged ? dayXp(questsFor(k).filter(q => q.done)) : 0) + sum(workoutsOn(k).map(w => 100 + (w.prs || []).length * 50));
}
const XP_SEGMENTS = 14;
function xpBar(s, key = 'xp') {
  const pct = s.into / s.need * 100;
  return `<div class="xp-track" role="progressbar" aria-label="XP to level ${s.level + 1}" aria-valuemin="0" aria-valuemax="${s.need}" aria-valuenow="${s.into}" style="--seg:${XP_SEGMENTS}"><i data-k="${key}" data-pct="${pct}" style="width:${pct}%"></i></div>`;
}
const statRow = stats => `<ul class="pstats">${stats.map(x => `<li><span>${x.name}</span><b>${x.score}</b><i class="ps-bar"><i style="width:${x.score * 10}%"></i></i></li>`).join('')}</ul>`;
function playerCard(s, { key = 'xp' } = {}) {
  const gained = xpToday();
  return `<button class="player" data-a="openSheet" data-type="player" aria-label="Level ${s.level}, ${rankFor(s.level).name}. See your stats">
    ${Mountain.svg(s.into / s.need)}
    <span class="pl-body">
      <span class="pl-who">${esc(state.profile.name || 'Player')}</span>
      <span class="lv"><small>LV</small><b>${s.level}</b></span>
      ${rankBadge(s.level)}
      <span class="pl-xp">${xpBar(s, key)}<span class="pl-xpt"><span>${fmt(s.need - s.into)} XP to level ${s.level + 1}</span>${gained ? `<em>+${fmt(gained)} today</em>` : ''}</span></span>
      ${statRow(playerStats())}
    </span></button>`;
}
// Today's version: level, rank and how far to the next one. The five stats are a tap away.
function levelCard(s) {
  return `<button class="player lite" data-a="openSheet" data-type="player" aria-label="Level ${s.level}, ${rankFor(s.level).name}. See your stats">
    ${Mountain.svg(s.into / s.need)}
    <span class="pl-body"><span class="lv"><small>LV</small><b>${s.level}</b></span>${rankBadge(s.level)}
      <span class="pl-xp">${xpBar(s, 'xp')}<span class="pl-xpt"><span>${fmt(s.need - s.into)} XP to level ${s.level + 1}</span></span></span></span></button>`;
}
// One line of the daily log, opened up.
function dayCardSheet(s) {
  const k = today(), part = { supps: ['Supplements', suppCard], sleep: ['Sleep', sleepCard], caffeine: ['Caffeine', caffeineCard] }[s.part];
  return `${sheetHead(part[0], niceDate(k))}<div class="day-card">${part[1](k)}</div>`;
}
function playerSheet() {
  const s = computeStats(), stats = playerStats(), r = rankFor(s.level);
  const nextAt = r.tier < RANKS.length - 1 ? (r.tier + 1) * 3 + 1 : null;
  return `${sheetHead(state.profile.name || 'You', `Level ${s.level}, ${fmt(s.xp)} XP in total`)}
    <div class="ps-hero">${rankBadge(s.level)}<p class="dim sm">${nextAt ? `${RANKS[r.tier + 1]} starts at level ${nextAt}.` : 'The top rank.'}</p></div>
    ${xpBar(s, 'xp-sheet')}<p class="dim sm ps-xp">${fmt(s.into)} of ${fmt(s.need)} XP in this level</p>
    <h3 class="sh-sub">Your stats</h3><p class="dim sm">From your last ${STAT_DAYS} days that counted. Paused days are left out.</p>
    <ul class="ps-list">${stats.map(x => `<li>${miniRing(x.score / 10, `<b>${x.score}</b>`)}<div><h3>${x.name}</h3><p class="dim sm">${x.how}</p></div></li>`).join('')}</ul>
    <h3 class="sh-sub">Earning XP</h3><ul class="rows">${[['Showing up', `${SHOW_UP_XP} XP a day`], ...QUESTS.map(q => [q.id === 'train' ? 'Train, or rest when planned' : q.id === 'weigh' ? 'Weigh in' : q.id === 'protein' ? 'Protein' : 'Calories', `${2 * q.xp} XP`]), ['Finishing a workout', '100 XP'], ['A new best', '50 XP each']].map(([a, b]) => `<li><div class="row"><span>${a}</span><span class="dim">${b}</span></div></li>`).join('')}</ul>`;
}

/* ---------- Your picture, top right on every page ---------- */
const levelRing = s => { const n = (state.profile.name || 'Y').trim()[0].toUpperCase(); return miniRing(s.into / s.need, `<b>${esc(n)}</b>`); };
function meButton() {
  const s = computeStats();
  return `<button class="me-btn" data-a="go" data-tab="you" aria-label="You, level ${s.level}">${levelRing(s)}<i>${s.level}</i></button>`;
}
const streakPill = s => (s.streak > 1 ? `<span class="flame" role="img" aria-label="${s.streak}-day streak">${i('flame')}<b>${s.streak}</b></span>` : '');

/* ---------- The + button: log anything in two taps ---------- */
function quickSheet() {
  const k = today(), t = dayTotals(k), tg = targetsOn(k), d = peekDay(k), supps = suppsOn(k), taken = suppTaken(k).length;
  const night = sleepsOn(k).some(x => x.kind === 'night') || d.sleep != null, caf = caffeineSummary(k);
  const waist = series('waist', 0).pop();
  const slot = slotNow(), sheet = (type, extra = '') => `data-a="openSheet" data-type="${type}" ${extra}`;
  const tile = (icon, title, sub, act, cls = '') => `<button class="qk ${cls}" ${act}><span class="qk-ic">${i(icon)}</span><span><b>${title}</b><em>${sub}</em></span></button>`;
  return `${sheetHead('Log something', niceDate(k))}<div class="qks">
    ${tile('chat', 'Tell me what you ate', 'Type it, or snap the plate or label', `data-a="foodChat" data-slot="${slot}" data-date="${k}"`, 'qk-lead')}
    ${tile('food', 'Search food', `${fmt(Math.max(0, tg.kcal - t.kcal))} kcal left`, sheet('food', `data-slot="${slot}" data-date="${k}"`))}
    ${tile('scale', 'Weight', d.weight != null ? `${d.weight} kg today` : 'Not yet today', sheet('weight'))}
    ${tile('train', state.active ? 'Workout' : 'Train', state.active ? 'In progress' : esc(plannedDay(k)?.name || flexInfo()?.next?.name || 'Rest day'), 'data-a="quickTrain"')}
    ${tile('moon', night ? 'Nap' : 'Sleep', night ? 'Night logged' : 'Last night', sheet('sleep', `data-k="${k}" data-kind="${night ? 'nap' : 'night'}"`))}
    ${tile('cup', 'Coffee', caf.mg ? `${caf.mg} mg today` : 'None today', sheet('caffeine', `data-k="${k}" data-what="coffee"`))}
    ${tile('drop', 'Water', `${litres(waterMl(k))} of ${litres(waterGoalMl(k))}`, sheet('water', `data-k="${k}"`))}
    ${tile('tape', 'Waist', waist ? `${waistText(waist.v)} ${whenWord(waist.date)}` : 'Once a week', sheet('waist'))}
    ${supps.length ? tile('pill', 'Supplements', taken === supps.length ? 'All taken' : `${taken} of ${supps.length} taken`, 'data-a="quickSupps"', taken === supps.length ? 'done' : '') : ''}
  </div>`;
}
Object.assign(SHEETS, { player: playerSheet, dayCard: dayCardSheet, quick: quickSheet });
