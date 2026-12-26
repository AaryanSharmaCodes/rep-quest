'use strict';
// Changes Claude makes after each weekly check-in. Each update is applied once when the app opens:
// new food targets go into the target history, rep ranges go into the plan, and each lift gets a
// target for its next session. After he logs that lift once, the normal progression takes over again.

const COACH_UPDATES = [
  {
    id: 1, date: '2026-11-15', from: '2026-11-16', title: 'Week of 16 Nov',
    targets: { kcal: 2825, protein: 160, fat: 75, carbs: 377 },
    reason: 'Coach: check-in #1, fat up to 75 g, same calories',
    others: 'Creatine monohydrate 5 g (raised from 3 g on 15 Nov). Nova-Glow replaced liposomal glutathione 600 mg on 18 Nov.',
    rules: [
      'Train all 5 days. Lower body is never the day you skip. If one has to go, drop Push: chest already gets plenty.',
      'Training at home? Start the Lower body day and tap "Do home workout instead". Not Push.',
      'Warm up with 1 or 2 light sets marked W (tap the set number). Then do straight sets at one weight, stopping each set with about 2 reps left.',
      'Go to failure only where a lift says "last set to failure": the final set, until you can\'t do another clean rep. Never on squats, presses or rows.',
      'Lifts marked "Coach target" have this week\'s weight and reps from Claude. After you log a lift once, the app\'s normal progression takes over.',
      'Saturday: leg curl and hip thrust are not optional. Skip the cable kickbacks; 2 sets of pushdowns is enough.',
      'Weigh in every morning, tap last night\'s sleep, and log every meal, Sunday included.',
    ],
    // Light home dumbbells and kettlebells: add reps up to 20 before moving to a heavier weight.
    ranges: {
      'Dumbbell lateral raises': [12, 20], 'Kettlebell lateral raise': [12, 20], 'Dumbbell fly': [12, 20],
      'Overhead triceps extension': [12, 20], 'Kettlebell overhead extension': [12, 20], 'Dumbbell floor press': [12, 20],
    },
    lifts: {
      // Push
      'Incline barbell bench press': { w: 50, reps: [12, 11, 10], note: 'Straight sets at 50 kg. When all 3 reach 12, go to 52.5 kg.' },
      'Dumbbell bench press': { w: 20, reps: [11, 10, 10], note: 'Three sets at 20 kg each hand.' },
      'Pec deck': { fail: 'last', w: 80, reps: [13, 12], note: 'Skip the 60 and 70 kg sets. At 15 and 15, go to 85 kg.' },
      'Machine shoulder press': { w: 40, reps: [9, 8, 8], note: 'All three sets at 40 kg.' },
      'Cable lateral raises': { fail: 'last', w: 10, reps: [15, 14, 14], note: 'Add reps up to 20 before adding weight.' },
      'Machine triceps extension': { w: 40, reps: [10, 10], note: '35 kg × 12 hit the top of the range.' },
      'Rope pushdown': { fail: 'last', w: 40, reps: [10, 10], note: 'Two sets at 40 kg.' },
      // Pull
      'Wide or medium-grip lat pulldown': { w: 52, reps: [11, 11, 11], note: '' },
      'Single-arm cable row': { w: null, reps: [10, 10], note: '27 kg × 8 is below the 10 to 12 range. Use the plate between 20 and 27 kg.' },
      'Seated cable row': { w: null, reps: [10, 10], note: '52 kg × 12 hit the top. Use the next plate up.' },
      'Single-arm dumbbell row': { w: 17.5, reps: [11, 11], note: 'Two sets per arm, not one.' },
      'Reverse pec deck': { fail: 'last', w: 52, reps: [14, 13, 13], note: '' },
      'Preacher curls': { w: 25, reps: [10, 9, 8], note: 'Straight sets at 25 kg.' },
      // Legs, arms and abs
      'Hack squat or leg press': { w: 80, reps: [12, 12, 11], note: 'Three sets. The last one within 1 to 2 reps of failure. If 80 kg is easy, use 90 kg.' },
      'Leg extension': { fail: 'last', w: 50, reps: [12, 11, 11], note: 'Three sets at 50 kg.' },
      'Lying leg curl': { w: null, reps: [12, 12, 12], note: 'You skipped hamstrings last week. Three hard sets.' },
      'Seated leg curl': { w: null, reps: [12, 12, 12], note: 'Three hard sets.' },
      'Hip thrust machine': { w: null, reps: [12, 12], note: 'Two hard sets. Glutes got zero work last week.' },
      'Standing calf raises': { w: null, reps: [15, 15, 15], note: 'Three sets with weight (tap "Add weight"). Pause 1 s at the bottom.' },
      'Seated calf raises': { w: null, reps: [15, 15, 15], note: 'Three loaded sets. Pause 1 s at the bottom.' },
      'Cable biceps curls': { fail: 'last', w: 40, reps: [13, 12], note: '45 kg × 10 is below the 12 to 15 range.' },
      'Rope triceps pushdown': { fail: 'last', w: 45, reps: [11, 10], note: 'Two sets. No kickbacks after.' },
      'Hanging knee raises': { w: null, reps: [13, 13, 13], note: '' },
      'Machine crunch': { fail: 'last', w: 25, reps: [12, 11], note: '' },
      // Home with 8 kg
      'Decline push-up': { w: null, reps: [12, 12, 12], note: 'Feet higher than last time, or a 2 s pause at the bottom.' },
      'Dumbbell lateral raises': { fail: 'last', w: 8, reps: [14, 13, 13], note: 'Lower over 3 seconds. Reach 20 before going heavier.' },
      'Kettlebell lateral raise': { fail: 'last', w: 8, reps: [14, 13], note: 'Lower over 3 seconds.' },
      'Dumbbell fly': { w: 8, reps: [14, 13, 13], note: 'Lower over 3 seconds.' },
      'Dumbbell floor press': { w: 8, reps: [15, 14, 14], note: 'Pause 1 s on the floor.' },
      'Overhead triceps extension': { fail: 'last', w: 8, reps: [16, 15], note: 'Lower over 3 seconds.' },
      'Kettlebell overhead extension': { fail: 'last', w: 8, reps: [16, 15], note: 'Lower over 3 seconds.' },
    },
  },
  {
    id: 2, date: '2026-11-22', from: '2026-11-23', title: 'Week of 23 Nov',
    // Calories and macros stay: weight is up from creatine water and salt, waist is down. The fix is what the calories are made of.
    others: 'Creatine monohydrate 5 g (raised from 3 g on 15 Nov). Nova-Glow replaced liposomal glutathione 600 mg on 18 Nov.',
    sleep: { bed: 210, wake: 600 }, // asleep by 3:30 am, up by 10:00 am, every day this week
    rules: [
      'Legs twice: Lower on Tuesday (Wednesday at the latest) and Legs on Saturday. Last week quads got 6 sets and hamstrings 3, about half of what they need.',
      'Saturday is not optional. If the day goes wrong, train Sunday instead.',
      'Straight sets: 1 or 2 warm-ups marked W, then the coach weight on every working set. No ramping like 90 → 105 → 115.',
      'Do every set the plan lists. 3 sets means 3; Monday had several 1- and 2-set exercises.',
      'Failure only where a lift says "last set to failure". Everything else stops with about 2 reps left.',
      'Food: fat averaged about 125 g against 75 g, carbs about 250 g against 377 g. Boiled eggs instead of fried, roti or rice with chicken/paneer instead of cheese sandwiches and kebab rolls, and 2 fruits a day.',
      'Sleep: up by 10:00 every day, weekends too, and asleep by 3:30. Daylight within 30 minutes of waking. Naps 30 minutes at most, before 4 pm.',
      'Coffee: last one by 7 pm.',
      'Tick Newcee and Nova-Glow every day (4 and 3 of 7 last week).',
    ],
    lifts: {
      // Upper body (Monday)
      'Machine chest press': { w: 80, reps: [8, 8, 8], note: '75 kg × 11 on all 3 sets is past the 6 to 10 range. Up to 80.' },
      'Lat pulldown': { w: 55, reps: [11, 11, 11], note: 'Straight sets at 55. Skip the 50 kg set.' },
      'Chest-supported row': { w: 100, reps: [9, 8, 8], note: 'Same machine as Monday. On Friday\'s machine use 80 × 11, 11, 11.' },
      'Seated cable row': { w: 45, reps: [12, 12, 12], note: 'At 12, 12, 12, go up a plate.' },
      'Incline machine chest press': { w: 55, reps: [10, 9, 9], note: '50 × 13 on every set is past 12. Up to 55.' },
      'Cable lateral raises': { fail: 'last', w: 10, reps: [16, 15, 15], note: 'Add reps up to 20, then 12.5 kg.' },
      'Dumbbell lateral raises': { fail: 'last', w: 8, reps: [15, 14, 14], note: '10 kg only got 10 reps, under the 12 to 20 range. Use 8 kg.' },
      'Hammer curls': { w: 17.5, reps: [11, 10], note: '' },
      'Rope triceps pushdown': { fail: 'last', w: 45, reps: [12, 11], note: 'Both sets at 45.' },
      // Lower body (Tuesday)
      'Hack squat or leg press': { w: 100, reps: [10, 10, 10], note: 'Three straight sets at 100 kg. At 12, 12, 12, add 10 kg. Calves still sore? Do it anyway; moving helps.' },
      'Leg press': { w: 100, reps: [10, 10, 10], note: 'Three straight sets.' },
      'Seated leg curl': { fail: 'last', w: 45, reps: [12, 11, 11], note: 'One weight for all 3 sets.' },
      'Leg extension': { fail: 'last', w: 50, reps: [13, 12, 12], note: '' },
      'Bulgarian split squat': { w: null, reps: [10, 10], note: 'Skipped last week. Bodyweight or light dumbbells, 2 sets per leg.' },
      'Standing calf raises': { w: 25, reps: [13, 13, 13], note: 'All 3 sets loaded. Full stretch at the bottom, 1 s pause.' },
      'Machine crunch': { fail: 'last', w: 25, reps: [14, 13, 13], note: '' },
      // Push (Thursday)
      'Pec deck': { fail: 'last', w: 75, reps: [13, 12], note: '' },
      'Machine shoulder press': { w: 30, reps: [11, 10, 10], note: 'Same machine as last Thursday.' },
      'Machine lateral raises': { fail: 'last', w: null, reps: [15, 14, 14, 14], note: 'Side delts are low (7.5 sets). Do these, not a second press.' },
      'Cable One Arm Tricep Extension': { w: 25, reps: [11, 10], note: '' },
      'Rope pushdown': { fail: 'last', w: 40, reps: [10, 9], note: '' },
      // Pull (Friday)
      'Wide or medium-grip lat pulldown': { w: 50, reps: [12, 11, 10], note: '3 sets, not 2.' },
      'Chest-supported machine row': { w: 80, reps: [11, 11, 11], note: '' },
      'Reverse pec deck': { fail: 'last', w: 45, reps: [14, 13, 13], note: '50 kg only got 10 to 12 reps, under the 12 to 20 range.' },
      'Cable biceps curls': { fail: 'last', w: 40, reps: [14, 13, 12], note: 'All 3 sets at 40.' },
      'Concentration Curls': { w: 10, reps: [13, 13], note: '' },
      'Preacher curls': { w: 25, reps: [10, 9, 8], note: '' },
      // Legs, arms and abs (Saturday)
      'Lying leg curl': { fail: 'last', w: null, reps: [12, 12, 12], note: 'Skipped two weeks in a row. Hamstrings got 3 sets all week.' },
      'Hip thrust machine': { w: null, reps: [12, 12], note: 'Glutes got 1.5 sets last week.' },
      'Seated calf raises': { w: null, reps: [15, 15, 15], note: 'Loaded, 1 s pause at the bottom.' },
      'Triceps pushdowns': { fail: 'last', w: null, reps: [13, 12], note: '' },
      'Hanging knee raises': { w: null, reps: [12, 12, 12], note: '' },
    },
  },
  {
    id: 3, date: '2026-11-27', from: '2026-11-28', until: '2026-12-14', title: 'Exams, to 14 Dec',
    others: 'Creatine monohydrate 5 g (raised from 3 g on 15 Nov). Nova-Glow replaced liposomal glutathione 600 mg on 18 Nov.',
    sleep: { bed: 210, wake: 600 },
    // This week: rest Friday, Pull on Saturday instead of Legs. The legs that drop out come back in every full-body day.
    dayPlan: { '2026-11-27': null, '2026-11-28': 'Pull' },
    phase: {
      name: 'exam weeks', from: '2026-11-30', until: '2026-12-14', program: 'exam',
      targets: { kcal: 2600, protein: 160, fat: 75, carbs: 321 },
      reason: 'Coach: exam weeks, 3 sessions a week, 225 kcal less, same protein',
    },
    rules: [
      'Today (Fri 27) is a rest day and Saturday is Pull. From Mon 30 Nov to Mon 14 Dec the app switches to 3 full-body days: A on Monday, B on Wednesday, C on Saturday. On 15 Dec your usual plan and calories come back by themselves.',
      'Only 2 days free in a week? Do A and C. Never let 4 days pass without lifting.',
      'Keep the weights heavy. Doing fewer sets is fine; going lighter is what loses muscle. Straight sets, about 2 reps left, failure only where it says so.',
      'Calories 2,600 from Monday (you will move less while studying). Protein stays 160 g (120 g Tuesday). Protein is what keeps your muscle through exams.',
      'Walk 8,000 steps a day: 10 minutes after every 1 to 2 hours of study. It also helps memory.',
      'Sleep: up by 10:00 and asleep by 3:30 still. On exam days, wake 2.5 hours before the exam, and never sleep less than 6.5 hours the night before one. No all-nighters.',
      'Caffeine: 400 mg a day at most, the last one 8 hours before sleep. On exam days, a coffee 30 to 60 minutes before the exam.',
      'Keep weighing in, logging food and ticking supplements. Sunday check-ins stay, even short ones.',
    ],
    lifts: {
      // Saturday's Pull, carried over from last week's plan.
      'Wide or medium-grip lat pulldown': { w: 50, reps: [12, 11, 10], note: '3 sets, not 2.' },
      'Chest-supported machine row': { w: 80, reps: [11, 11, 11], note: '' },
      'Reverse pec deck': { fail: 'last', w: 45, reps: [14, 13, 13], note: '50 kg only got 10 to 12 reps, under the 12 to 20 range.' },
      'Cable biceps curls': { fail: 'last', w: 40, reps: [14, 13, 12], note: 'All 3 sets at 40.' },
      'Concentration Curls': { w: 10, reps: [13, 13], note: '' },
      'Preacher curls': { w: 25, reps: [10, 9, 8], note: '' },
      // Exam full-body days: failure calls only, the app sets weights from your logs.
      'Cable lateral raises': { fail: 'last' },
      'Machine lateral raises': { fail: 'last' },
      'Seated leg curl': { fail: 'last' },
      'Lying leg curl': { fail: 'last' },
      'Leg extension': { fail: 'last' },
      'Rope triceps pushdown': { fail: 'last' },
      'Pec deck': { fail: 'last' },
      'Machine crunch': { fail: 'last' },
    },
  },
];
// 28 Nov: he asked for the exam calories from today instead of Monday. Same notes and plan as update 3;
// only the targets move. They come back to 2,825 on 15 Dec from the dated entry update 3 already added.
COACH_UPDATES.push((() => {
  const u3 = COACH_UPDATES.find(u => u.id === 3);
  return {
    ...u3, id: 4, date: '2026-11-28', phase: undefined, dayPlan: undefined,
    targets: u3.phase.targets, reason: 'Coach: exam calories from 28 Nov',
    rules: [
      'Saturday 28 Nov is Pull. From Monday 30 Nov to 14 Dec there are no fixed gym days: train 2 or 3 times a week, on whichever days suit you, never more than 4 days apart. The Train tab always shows the next session (A, B, C in turn) and the date to train by.',
      '2 sessions a week keep every gain as long as the weights stay heavy; a 3rd is a bonus. The app reminds you on day 4.',
      ...u3.rules.slice(2).map(r => r.replace('Calories 2,600 from Monday', 'Calories 2,600 from today, 28 Nov')),
    ],
  };
})());

// Check-in #3 (29 Nov): first full exam week. Calories stay 2,600 (the exam phase already set them). Weights from last week's logs.
COACH_UPDATES.push({
  id: 5, date: '2026-11-29', from: '2026-11-30', until: '2026-12-14', title: 'Exam week 1, to 6 Dec',
  others: 'Creatine monohydrate 5 g (raised from 3 g on 15 Nov). Nova-Glow replaced liposomal glutathione 600 mg on 18 Nov.',
  sleep: { bed: 150, wake: 570 }, // asleep by 2:30 am, up by 9:30 am: one hour earlier, because exams start in the morning
  rules: [
    'No fixed gym days until 14 Dec: 2 or 3 full-body sessions a week, never more than 4 days apart. The Train tab shows the next one (A, B, C in turn) and the date to train by. Your last session was Saturday, so the first one is due by Wednesday.',
    'Plan sessions around exams: train on the days after an exam or between study blocks, never the evening before an exam. Your DSP compre is Thursday 10 Dec: no gym on 9 Dec.',
    'Legs are in every session now: quads, hamstrings and glutes were LOW for 3 weeks running. Bulgarian split squats, lying leg curl and hip thrust have never been done; do them this week.',
    'Same weights on every set (you nailed this on leg press, 100 × 10, 10, 10). No dropping to a lighter second set on pec deck.',
    'Calories 2,600, protein 160 g (120 g Tuesday). Fat is still about 100 g: one peanut butter banana shake a day, not two, and pizza only once a week.',
    'Every day: 1 bowl of sabzi or salad with something green (palak, methi, beans) and 1 tablespoon of flaxseed (alsi). Potassium, vitamin K and plant omega-3 are all low.',
    'Sleep: asleep by 2:30 and up by 9:30, one hour earlier than now, so morning exams don\'t catch you on 4 hours. No naps after 4 pm; the 6 to 9 pm naps are what keep you awake till 4. Before an exam: at least 6.5 hours, no all-nighters.',
    'Coffee: last one by 6 pm. On exam days, a coffee 30 to 60 minutes before the exam.',
    'Log meals when you eat them (they all get the time you log them), and write 2 lines in "How did the week feel" on Sunday.',
  ],
  lifts: {
    // Full body A
    'Machine chest press': { w: 85, reps: [8, 8, 8], note: '80 × 9, 9, 11 last time. Up to 85.' },
    'Lat pulldown': { w: 55, reps: [10, 9, 9], note: '50 kg got 10 to 12 on both grips. Try 55.' },
    'Hack squat or leg press': { w: 100, reps: [11, 11, 11], note: 'Same machine as last Wednesday\'s leg press (100 × 10, 10, 10).' },
    'Seated leg curl': { fail: 'last', w: 45, reps: [13, 12, 12], note: '' },
    'Cable lateral raises': { fail: 'last', w: 10, reps: [18, 17, 17], note: 'At 20, 20, 20 go to 12.5 kg.' },
    'Rope triceps pushdown': { fail: 'last', w: 50, reps: [10, 10], note: 'Stuck at 45 × 12 for 4 sessions. Move to 50 and build up from 10.' },
    'Cable biceps curls': { fail: 'last', w: 45, reps: [13, 12], note: '' },
    // Full body B
    'Incline machine chest press': { w: 55, reps: [10, 9, 9], note: 'Use the incline machine this time, not the cable fly.' },
    'Chest-supported row': { w: 80, reps: [11, 11, 11], note: '' },
    'Bulgarian split squat': { w: null, reps: [10, 10], note: 'Skipped 3 weeks running. Bodyweight is fine to start, 2 sets per leg.' },
    'Lying leg curl': { fail: 'last', w: null, reps: [12, 12, 12], note: 'Never done yet. Find a weight for 12.' },
    'Machine lateral raises': { fail: 'last', w: null, reps: [15, 14, 14], note: '' },
    'Reverse pec deck': { fail: 'last', w: 45, reps: [15, 13], note: '' },
    'Standing calf raises': { w: 25, reps: [14, 14, 14], note: '' },
    // Full body C
    'Machine shoulder press': { w: 30, reps: [12, 11, 11], note: 'Same machine. At 12, 12, 12, add 2.5 to 5 kg.' },
    'Seated cable row': { w: 50, reps: [10, 10, 10], note: '' },
    'Leg extension': { fail: 'last', w: 50, reps: [14, 13], note: '' },
    'Hip thrust machine': { w: null, reps: [12, 12], note: 'Never done yet. Glutes are your lowest muscle.' },
    'Pec deck': { fail: 'last', w: 75, reps: [13, 12], note: 'Both sets at 75.' },
    'Hammer curls': { w: 17.5, reps: [11, 10], note: '' },
    'Machine crunch': { fail: 'last', w: 25, reps: [15, 14], note: '' },
  },
});

// 29 Nov, later: morning exams (9 am) on 5, 8, 9, 10 and 14 Dec, shoulder pain on pec deck and reverse pec deck.
COACH_UPDATES.push((() => {
  const u5 = COACH_UPDATES.find(u => u.id === 5);
  const lifts = { ...u5.lifts };
  delete lifts['Pec deck'];
  delete lifts['Reverse pec deck'];
  return {
    ...u5, id: 6, date: '2026-11-29', title: 'Exam weeks, to 14 Dec',
    exams: { '2026-12-05': '9:00', '2026-12-08': '9:00', '2026-12-09': '9:00', '2026-12-10': '9:00', '2026-12-14': '9:00' },
    // Wake 45 minutes earlier each day until 23:30 to 6:30, a day before the first exam, then hold it to the last one.
    sleepPlan: {
      '2026-11-30': { bed: 150, wake: 570 },
      '2026-12-01': { bed: 105, wake: 525 },
      '2026-12-02': { bed: 60, wake: 480 },
      '2026-12-03': { bed: 15, wake: 435 },
      '2026-12-04': { bed: -30, wake: 390 },
    },
    swaps: { 'Pec deck': ['Push-up', 2, 10, 25], 'Reverse pec deck': ['Face pull', 2, 15, 20] },
    rules: [
      'No fixed gym days until 14 Dec: 2 or 3 full-body sessions a week, never more than 4 days apart. Suggested: Tue 1 Dec (A), Thu 3 Dec (B), Sun 6 Dec (C), Thu 10 Dec after the DSP exam (A), Sat 12 Dec (B).',
      'Exams at 9 am on 5, 8, 9, 10 and 14 Dec. The day before an exam: no gym, or before 5 pm and short. After an exam is the best time to train.',
      'Sleep moves 45 minutes earlier every day: tonight asleep by 2:30 and up 9:30, then 1:45 / 8:45, 1:00 / 8:00, 0:15 / 7:15, and from 4 Dec 11:30 pm / 6:30 am until 14 Dec. The Sleep card shows tonight\'s time. Set the alarm and get up even after a bad night; that is what moves the clock.',
      'While shifting: daylight within 30 minutes of waking, no naps (20 minutes before 3 pm at most), coffee only before 2 pm, screens dim after 10 pm.',
      'Shoulders: pec deck is out (push-ups instead) and reverse pec deck is out (light face pulls, only if pain-free). Any lift that hurts the shoulder: stop it and tell me. Pain at rest, at night or getting worse: see the medical centre.',
      'Legs are in every session now: split squats, lying leg curl and hip thrust have never been done; do them.',
      'Calories 2,600, protein 160 g (120 g Tuesday). One peanut butter banana shake a day, pizza once a week.',
      'Every day: 2 fruits, a cup of raw veg or sprouts, 1 tablespoon of flaxseed. Easy hostel snacks are in the check-in reply.',
      'Log meals when you eat them, and write 2 lines in "How did the week feel" on Sunday.',
    ],
    lifts: {
      ...lifts,
      'Push-up': { w: null, reps: [15, 12], note: 'Instead of pec deck. Stop if the shoulder hurts.' },
      'Face pull': { w: null, reps: [15, 15], note: 'Light, pain-free only. Pull to your forehead, elbows high.' },
    },
  };
})());

// 29 Nov, later still: he wants pec deck and reverse pec deck kept, just lighter (10 to 15 kg less).
COACH_UPDATES.push((() => {
  const u6 = COACH_UPDATES.find(u => u.id === 6);
  const lifts = { ...u6.lifts };
  delete lifts['Push-up'];
  delete lifts['Face pull'];
  return {
    ...u6, id: 7,
    // He'd rather wake at 8:00 for a 9 am exam: asleep by 0:30 (7.5 h), reached on 3 Dec and held to 14 Dec.
    sleepPlan: {
      '2026-11-30': { bed: 150, wake: 570 },
      '2026-12-01': { bed: 105, wake: 540 },
      '2026-12-02': { bed: 60, wake: 510 },
      '2026-12-03': { bed: 30, wake: 480 },
    },
    // Undo update 6's swaps wherever they landed (usual plan or exam plan); sets and ranges come from each plan row.
    swaps: { 'Push-up': ['Pec deck', null, 12, 15, { sets: 2, lo: 10, hi: 25 }], 'Face pull': ['Reverse pec deck', 3, 12, 20, { sets: 2, lo: 15, hi: 20 }] },
    rules: u6.rules.map(r => (r.startsWith('Sleep moves')
      ? 'Sleep moves earlier in small steps: tonight asleep by 2:30 and up 9:30, then 1:45 / 9:00, 1:00 / 8:30, and from 3 Dec 12:30 am / 8:00 am until 14 Dec. That gives 7.5 hours and an hour before a 9 am exam. The Sleep card shows tonight\'s time. Get up at the alarm even after a bad night; that is what moves the clock.'
      : r.startsWith('Shoulders:')
      ? 'Shoulders: pec deck and reverse pec deck stay, but lighter: 60 kg and 35 kg, no failure on either. Slight bend in the elbows on pec deck and don\'t let your hands go behind your chest. If either still hurts, drop another 10 kg or stop it and tell me. Pain at rest, at night or getting worse: see the medical centre.'
      : r)),
    lifts: {
      ...lifts,
      'Pec deck': { w: 60, reps: [13, 12], note: '15 kg lighter for your shoulders. Slow, slight bend in the elbows, hands stop at your chest.' },
      'Reverse pec deck': { w: 35, reps: [15, 13], note: '10 kg lighter for your shoulders. Chest on the pad, shoulders down, no swinging.' },
    },
  };
})());

// Monthly review #4 (6 Dec): exams are crushing sleep and meals until the DSP exam on 10 Dec, then one more on 14 Dec.
COACH_UPDATES.push((() => {
  const u7 = COACH_UPDATES.find(u => u.id === 7);
  return {
    ...u7, id: 8, date: '2026-12-06', from: '2026-12-06', title: 'Exam crunch, to 14 Dec', swaps: undefined,
    targets: { kcal: 2400, protein: 140, carbs: 291, fat: 75 },
    reason: 'Coach: exam crunch minimums until 10 Dec',
    targetLog: [{ date: '2026-12-11', kcal: 2600, protein: 160, carbs: 321, fat: 75, reason: 'Coach: after the DSP exam, back to exam-week targets' }],
    pauseUntil: '2026-12-10',
    dayPatch: { '2026-12-06': { weight: 78.6 } },
    sleepPlan: {
      '2026-12-07': { bed: 120, wake: 540 },
      '2026-12-08': { bed: 60, wake: 465 },
      '2026-12-11': { bed: 150, wake: 600 },
      '2026-12-12': { bed: 90, wake: 540 },
      '2026-12-14': { bed: 60, wake: 465 },
    },
    rules: [
      'Until 10 Dec: exam crunch. No gym needed and the app won\'t nag you. A free hour? Do the next full-body session; even 30 minutes of its first 4 exercises counts.',
      'From 11 Dec: train again. The next session on Fri 11 or Sat 12, and a short one on Sun 13 before 5 pm if you can. Last exam Mon 14 at 9 am.',
      'Food minimums until 10 Dec: 2,400 kcal and 140 g protein. Quick wins: muesli with milk, grilled chicken, eggs, dahi, whey, a banana. From 11 Dec, back to 2,600 and 160 g.',
      'No all-nighters. You slept 1 hour before the 5 Dec exam. Sleep is when what you studied gets stored; 5 to 6 hours beats none. Lie down by 1 am the night before each exam, even if you are not done.',
      'Sleep: tonight asleep by 2:00, up 9:00. The nights before the 8th, 9th and 10th: asleep by 1:00, alarm 7:45. After the DSP exam, sleep in till 10:00 on the 11th, then 1:30 / 9:00, and 1:00 / 7:45 before the 14th.',
      'After an exam: nap up to 90 minutes, finished by 4 pm. Not 6 hours, or the night is gone.',
      'Every day, even in the crunch: fish oil, magnesium, creatine 5 g. Newcee and Nova-Glow when you remember.',
      'Weigh in when you wake (5 seconds) and log what you eat, even roughly. Today\'s 78.6 kg is filled in for you.',
    ],
  };
})());

// 7 Dec: he asked to pause the app entirely until the DSP exam on 10 Dec ("extreme exam period"). Back on 11 Dec.
COACH_UPDATES.push((() => {
  const u8 = COACH_UPDATES.find(u => u.id === 8);
  return {
    ...u8, id: 9, date: '2026-12-07', targetLog: undefined, dayPatch: undefined, targets: undefined,
    pause: {
      name: 'Extreme exam period', from: '2026-12-07', until: '2026-12-10',
      tips: [
        'Before each exam: lie down by 1 am, alarm 7:45. No all-nighters.',
        'Eat whatever is quick, but get some protein in: eggs, dahi, chicken, whey, muesli with milk.',
        'Fish oil, magnesium and creatine each day if you can. That is all.',
        'Logging is optional. Weigh in if you feel like it.',
      ],
    },
    rules: [
      'Extreme exam period, 7 to 10 Dec: the app is paused. Nothing is scored and your streak is safe. Everything switches back on on Fri 11 Dec.',
      ...u8.rules.slice(1),
    ],
  };
})());

// 17 Dec: exams over, nothing tracked since 8 Dec. Two easy sessions before a Vaishno Devi trip (19 to 22 Dec,
// a 13 km climb up and back), then a gentle restart from 23 Dec and the normal week from 28 Dec.
COACH_UPDATES.push({
  id: 10, date: '2026-12-17', from: '2026-12-17', until: '2026-12-27', title: 'Restart and Vaishno Devi trip',
  others: 'Creatine monohydrate 5 g (raised from 3 g on 15 Nov). Nova-Glow replaced liposomal glutathione 600 mg on 18 Nov.',
  sleep: { bed: 60, wake: 540 }, // asleep by 1:00, up by 9:00
  nextCheckIn: '2026-12-27',
  dayPlan: {
    '2026-12-17': 'Lower body', '2026-12-18': 'Upper body',
    '2026-12-19': null, '2026-12-20': null, '2026-12-21': null, '2026-12-22': null,
    '2026-12-23': 'Upper body', '2026-12-24': 'Lower body', '2026-12-25': null, '2026-12-26': 'Push',
  },
  pause: {
    name: 'Vaishno Devi trip', from: '2026-12-19', until: '2026-12-22',
    tips: [
      'The trek is your workout: about 26 km up and down. Nothing else to do.',
      'Coming down is what makes legs sore: short steps, soft knees, use a stick and the railings, don\'t run the stairs.',
      'Water 3 to 4 L with ORS or nimbu pani, and a snack every hour: banana, chikki, dates, nuts, a protein bar.',
      'All food there is vegetarian: get protein from paneer, dal, rajma, chole, curd, lassi and milk. Carry 2 to 3 protein bars.',
      'Eat freely on the trek day (about 2,000 extra kcal burned). Fish oil, magnesium and creatine still each day.',
    ],
  },
  rules: [
    'Restart before the trip: Thu 17 Lower body (easy), Fri 18 Upper body. 2 or 3 sets, stop every set with 3 reps left, no failure. After 3 weeks off the weights are about 15% lighter; they are filled in.',
    'Easy legs on Thursday on purpose: a light dose now means far less soreness after the trek. Nothing hard for legs after Thursday.',
    '19 to 22 Dec: Vaishno Devi trip. The app is paused and nothing is scored. The trek is the workout.',
    'Back on Wed 23: Upper body, Thu 24 Lower body, Fri 25 rest, Sat 26 Push, then the normal week from Mon 28. The first week back stays 2 reps short of failure.',
    'Food: 2,825 kcal and 160 g protein (120 g Tuesday). On the trip, don\'t count: eat well, especially on the trek day.',
    'Sleep: asleep by 1:00, up by 9:00. On trek night, whatever the climb needs.',
    'Weigh in tomorrow morning and measure your waist. Next check-in: Sun 27 Dec, after the trip.',
  ],
  lifts: {
    // Lower body, Thu 17 (easy)
    'Leg press': { w: 85, reps: [10, 10], note: 'Easy on purpose: trek in 3 days. 2 sets, 3 reps left.' },
    'Hack squat or leg press': { w: 85, reps: [10, 10], note: 'Easy on purpose. 2 sets, 3 reps left.' },
    'Seated leg curl': { w: 35, reps: [12, 12], note: '2 sets, 3 reps left.' },
    'Leg extension': { w: 40, reps: [12, 12], note: '2 sets, 3 reps left.' },
    'Bulgarian split squat': { w: null, reps: [8, 8], note: 'Bodyweight only, 1 set per leg is enough today.' },
    'Standing calf raises': { w: 15, reps: [12, 12], note: 'Light. The climb will hit your calves hard.' },
    'Cable crunches': { w: null, reps: [12, 12], note: '' },
    'Machine crunch': { w: 20, reps: [12, 12], note: '' },
    // Upper body, Fri 18
    'Machine chest press': { w: 70, reps: [10, 10, 10], note: 'About 15% under your best. Full weight again next week.' },
    'Lat pulldown': { w: 45, reps: [10, 10, 10], note: '' },
    'Chest-supported row': { w: 70, reps: [10, 10, 10], note: '' },
    'Incline dumbbell press': { w: 20, reps: [10, 10], note: '' },
    'Cable lateral raises': { w: 10, reps: [14, 14, 14], note: '' },
    'EZ-bar biceps curls': { w: null, reps: [12, 12], note: 'Or cable curls at 35 to 40 kg.' },
    'Cable biceps curls': { w: 35, reps: [12, 12], note: '' },
    'Rope triceps pushdown': { w: 40, reps: [12, 12], note: '' },
    // Push and Pull (later in the restart)
    'Pec deck': { w: 55, reps: [13, 12], note: 'Shoulders first: light and smooth.' },
    'Reverse pec deck': { w: 35, reps: [15, 13], note: '' },
    'Machine shoulder press': { w: 25, reps: [10, 10, 10], note: '' },
    'Incline machine chest press': { w: 45, reps: [10, 10, 10], note: '' },
    'Wide or medium-grip lat pulldown': { w: 45, reps: [12, 11, 10], note: '' },
    'Seated cable row': { w: 45, reps: [10, 10, 10], note: '' },
  },
});

// 17 Dec, later: he'd rather not train or track until he is back from the trip. Pause from today, fresh start on 23 Dec.
COACH_UPDATES.push((() => {
  const u10 = COACH_UPDATES.find(u => u.id === 10);
  return {
    ...u10, id: 11,
    dayPlan: { '2026-12-17': null, '2026-12-18': null },
    pause: {
      name: 'Break and Vaishno Devi trip', from: '2026-12-17', until: '2026-12-22',
      tips: [
        'Optional, 10 minutes, no gym, today or tomorrow: 2 × 15 bodyweight squats and 2 × 20 calf raises. It makes the soreness after the trek much milder.',
        'Coming down is what makes legs sore: short steps, soft knees, use a stick and the railings, don\'t run the stairs.',
        'Water 3 to 4 L with ORS or nimbu pani, and a snack every hour: banana, chikki, dates, nuts, a protein bar.',
        'All food there is vegetarian: get protein from paneer, dal, rajma, chole, curd, lassi and milk. Carry 2 to 3 protein bars.',
        'Eat freely on the trek day (about 2,000 extra kcal burned). Fish oil, magnesium and creatine still each day.',
      ],
    },
    rules: [
      'Break until 22 Dec: no gym, no tracking. Everything restarts on Wed 23 Dec.',
      'Back on Wed 23: Upper body (legs will be sore from the trek), Thu 24 Lower body (easy), Fri 25 rest, Sat 26 Push, then the normal week from Mon 28.',
      'First week back: weights about 15% lighter (filled in), stop every set with 2 to 3 reps left, no failure.',
      'From 23 Dec: weigh in every morning, log food, 2,825 kcal and 160 g protein (120 g Tuesday).',
      'Sleep: asleep by 1:00, up by 9:00.',
      'Measure your waist on the 23rd. Next check-in: Sun 27 Dec.',
    ],
  };
})());

// 22 Dec: back from the trip. Tracking restarts on 23 Dec and the goal changes from recomp to a LEAN BULK.
// The calories come from his own logs, not a formula. Solving energy balance over 16 Nov to 5 Dec (17 weigh-ins, food logged
// daily) gives maintenance of 2,660 ± 180 kcal; the textbook formula says about 2,870. Weighted by certainty: 2,700.
// Plus 250 a day for +0.25 kg a week = 2,950. RECALCULATE AT EVERY CHECK-IN: see js/bulk.js.
COACH_UPDATES.push({
  id: 12, date: '2026-12-22', from: '2026-12-23', until: '2027-01-03', title: 'Lean bulk, week 1',
  others: 'Creatine monohydrate 5 g (raised from 3 g on 15 Nov). Nova-Glow replaced liposomal glutathione 600 mg on 18 Nov.',
  goal: { mode: 'gain', lo: 0.25, hi: 0.45 },
  bulk: { from: '2026-12-23', settle: '2026-12-28', maint: 2700, maintSd: 170, aim: 0.25, lo: 0.2, hi: 0.35 },
  targetLog: [{ date: '2026-12-23', kcal: 2950, protein: 160, carbs: 398, fat: 80, reason: 'Coach: lean bulk starts, maintenance 2,700 + 250' }],
  freshStart: '2026-12-22', // weeks off count as the lighter week
  sleep: { bed: 60, wake: 540 },
  nextCheckIn: '2026-12-27',
  dayPlan: { '2026-12-23': 'Upper body', '2026-12-24': null, '2026-12-25': 'Lower body', '2026-12-26': 'Pull', '2026-12-27': null },
  pause: {
    name: 'Welcome back', from: '2026-12-17', until: '2026-12-22',
    tips: [
      'Tonight: a proper dinner with protein, plenty of water, asleep by 1:00.',
      'Tomorrow morning: weigh in after the toilet, before eating, then measure your waist. This is the starting line for the bulk.',
      'Tomorrow is Upper body, so your legs get two more days to recover from the trek.',
    ],
  },
  rules: [
    'Lean bulk from Wed 23 Dec: 2,950 kcal a day. Your own logs say you burn about 2,700, plus 250 to grow. Goal: +0.25 kg a week, on pace between 0.2 and 0.35.',
    'Calories get recalculated from your real weight and food at every Sunday check-in. That only works if you weigh in every morning and log every meal.',
    'Protein 160 g (120 g Tuesday), carbs 398 g, fat 80 g. The extra food is carbs: one more roti, a katori of rice or a banana with milk. Not more fried food.',
    'This week: Wed 23 Upper body, Thu 24 rest (easy walk), Fri 25 Lower body, Sat 26 Pull, Sun 27 rest and check-in. Normal 5-day week from Mon 28.',
    'First session back on each lift is about 15% lighter (filled in). Stop with 2 to 3 reps left, no failure this week.',
    'From Mon 28: if the light weight left 3 or more reps, go straight back to your November weight. After that, a rep or a small plate every week. A bulk without heavier lifts is just fat.',
    'Expect the scale to jump 0.5 to 1 kg in the first week. That is food and water, so it is left out of the maths until 28 Dec.',
    'Waist once a week. If it climbs more than 1 cm in 2 weeks, calories come down.',
    'Sleep: asleep by 1:00, up by 9:00.',
  ],
  lifts: {
    // Upper body, Wed 23
    'Machine chest press': { w: 70, reps: [10, 10, 10], note: 'November was 80 × 9 to 11. Back there on Monday if this is easy.' },
    'Lat pulldown': { w: 45, reps: [10, 10, 10], note: '' },
    'Chest-supported row': { w: 70, reps: [10, 10, 10], note: '' },
    'Incline dumbbell press': { w: 20, reps: [10, 10], note: '' },
    'Cable lateral raises': { w: 10, reps: [14, 14, 14], note: '' },
    'EZ-bar biceps curls': { w: null, reps: [12, 12], note: 'Or cable curls at 35 kg.' },
    'Cable biceps curls': { w: 35, reps: [12, 12], note: '' },
    'Rope triceps pushdown': { w: 40, reps: [12, 12], note: '' },
    // Lower body, Fri 25
    'Leg press': { w: 85, reps: [10, 10, 10], note: 'First leg day since November. Stop with 3 reps left.' },
    'Hack squat or leg press': { w: 85, reps: [10, 10, 10], note: 'Stop with 3 reps left.' },
    'Seated leg curl': { w: 35, reps: [12, 12, 12], note: '' },
    'Leg extension': { w: 40, reps: [12, 12, 12], note: '' },
    'Bulgarian split squat': { w: null, reps: [8, 8], note: 'Bodyweight only. Skip it if your knees still feel the descent.' },
    'Standing calf raises': { w: 15, reps: [12, 12, 12], note: 'Light. Leave it out if your calves are still sore.' },
    'Cable crunches': { w: null, reps: [12, 12, 12], note: '' },
    'Machine crunch': { w: 20, reps: [12, 12, 12], note: '' },
    // Pull, Sat 26
    'Wide or medium-grip lat pulldown': { w: 45, reps: [12, 11, 10], note: '' },
    'Chest-supported machine row': { w: 70, reps: [10, 10, 10], note: 'November was 80.' },
    'Single-arm cable row': { w: 20, reps: [12, 12], note: '' },
    'Reverse pec deck': { w: 35, reps: [15, 14, 13], note: 'Smooth and light. Stop if the shoulder pain comes back.' },
    'Preacher curls': { w: 20, reps: [12, 11, 10], note: '' },
    'Hammer curls': { w: 15, reps: [12, 12], note: '' },
    // Push, Thu 31 (first time back)
    'Incline machine chest press': { w: 45, reps: [10, 10, 10], note: '' },
    'Pec deck': { w: 55, reps: [13, 12], note: 'Shoulders first: light and smooth.' },
    'Machine shoulder press': { w: 25, reps: [10, 10, 10], note: '' },
    'Seated cable row': { w: 45, reps: [10, 10, 10], note: '' },
  },
});

// 23 Dec: no gym today (work), so this week is two sessions, Fri and Sat. Only the days move; the bulk and its calories stay.
COACH_UPDATES.push((u12 => ({
  ...u12, id: 13, date: '2026-12-23', goal: undefined, bulk: undefined, targetLog: undefined, freshStart: undefined, pause: undefined,
  dayPlan: { '2026-12-23': null, '2026-12-24': null, '2026-12-25': 'Upper body', '2026-12-26': 'Lower body', '2026-12-27': null },
  rules: u12.rules.map(r => (r.startsWith('This week:')
    ? 'This week: two sessions. Wed 23 and Thu 24 rest, Fri 25 Upper body, Sat 26 Lower body, Sun 27 rest and check-in. Normal 5-day week from Mon 28.' : r)),
}))(COACH_UPDATES.find(u => u.id === 12)));

// 25 Dec: the first session back was cut short. Three smaller sessions next week instead of five, then the normal week.
// Calories stay: they are recalculated on Sunday 27 Dec. The half-size sessions come from comeback() in js/water.js.
COACH_UPDATES.push((u13 => ({
  ...u13, id: 14, date: '2026-12-25', from: '2026-12-26', title: 'Lean bulk, easy return',
  dayPlan: { '2026-12-26': null, '2026-12-27': null, '2026-12-28': 'Upper body', '2026-12-29': null, '2026-12-30': 'Lower body', '2026-12-31': null, '2027-01-01': 'Pull', '2027-01-02': null, '2027-01-03': null },
  rules: [
    'No gym Sat 26 or Sun 27. Easy 20 to 30 minute walks only. Get the check-up we talked about before Monday\'s session.',
    'Next week, if you\'re cleared: Mon 28 Upper body, Wed 30 Lower body, Fri 1 Pull. Walk 20 to 30 minutes on the other days.',
    'Monday and Wednesday are half the sets with the lighter weights filled in. Rest 2 to 3 minutes and stop with 3 reps left. No failure all week.',
    'Before every session: a meal with carbs 1 to 3 hours earlier and at least 750 ml of water. Never on an empty stomach.',
    'Water: 3 bottles a day, 4 on gym days, spread out. Normal salt in your food.',
    'On days at home: 6,000 or more steps, so your body never switches off completely between terms.',
    ...u13.rules.filter(r => !/^(This week:|First session back|From Mon 28:)/.test(r)),
  ],
  lifts: { ...u13.lifts, 'Machine chest press': { w: 70, reps: [10, 10, 10], note: 'Same weight as last time, half the sets.' }, 'Leg press': { w: 85, reps: [10, 10, 10], note: 'First leg day since November. Get up slowly after each set.' } },
}))(COACH_UPDATES.find(u => u.id === 13)));

// 25 Dec, evening: Saturday's session is back on and the normal week starts Monday.
// The next two sessions are still half the sets (comeback() in js/water.js); everything after that is full size.
COACH_UPDATES.push((u14 => ({
  ...u14, id: 15,
  dayPlan: { '2026-12-26': 'Lower body', '2026-12-27': null, '2026-12-28': 'Upper body', '2026-12-29': 'Lower body', '2026-12-30': null, '2026-12-31': 'Push', '2027-01-01': 'Pull', '2027-01-02': 'Legs, arms and abs', '2027-01-03': null },
  rules: [
    'Sat 26: Lower body, half the sets with the lighter weights filled in. Stop with 3 reps left. Sun 27: rest and check-in.',
    'Mon 28: Upper body, half the sets. From Tue 29 the normal 5-day week, full sets: Tue Lower, Thu Push, Fri Pull, Sat Legs, arms and abs.',
    'From Tue 29: if the light weight left 3 or more reps, go back towards your November weight.',
    ...u14.rules.filter(r => !/^(No gym Sat 26|Next week, if|Monday and Wednesday are)/.test(r)),
  ],
}))(COACH_UPDATES.find(u => u.id === 14)));

// 26 Dec: three home sessions (Sat, Sun, Mon) to get back into it, then the gym from Tuesday.
COACH_UPDATES.push((u15 => ({
  ...u15, id: 16,
  dayPlan: { ...u15.dayPlan, '2026-12-26': 'Home legs and core', '2026-12-27': 'Home upper body', '2026-12-28': 'Home quick full body' },
  rules: [
    'At home: Sat 26 legs and core, Sun 27 upper body and check-in, Mon 28 a quick full body before you go out.',
    'Home sessions are already the right size, so do every set. Rest 1 to 2 minutes and stop with 2 or 3 reps left.',
    'Back at the gym from Tue 29, full sets with the lighter weights: Tue Lower, Thu Push, Fri Pull, Sat Legs, arms and abs.',
    'If the light weight leaves 3 or more reps, go back towards your November weight.',
    ...u15.rules.filter(r => !/^(Sat 26:|Mon 28:|From Tue 29:)/.test(r)),
  ],
}))(COACH_UPDATES.find(u => u.id === 15)));

// Runs inside migrate on the loaded save, so it works on any copy (phone, cloud) and only once per update.
function applyCoach(s) {
  if (!s.onboarded) return;
  // Finish or start any phase first, so day moves below are matched against the plan that is really current.
  applyPhase(s);
  const done = s.coachDone || [];
  // window.__coachMax lets an older test see only the updates that existed in its week.
  COACH_UPDATES.filter(u => u.id <= (window.__coachMax || Infinity)).forEach(u => {
    if (done.includes(u.id)) {
      // Already applied: the notes and lift calls can still be reworded in a later release, so the saved copy follows them.
      if (s.coach?.id === u.id) s.coach = { ...s.coach, title: u.title, rules: u.rules, lifts: u.lifts, others: u.others || s.coach.others || '', sleep: u.sleep || null, until: u.until || null, sleepPlan: u.sleepPlan || null, exams: u.exams || null, pauseUntil: u.pauseUntil || null, nextCheckIn: u.nextCheckIn || null };
      return;
    }
    if (u.targets) {
      s.targets = { ...s.targets, ...u.targets };
      // An old update landing late (new phone, old backup) keeps its own date, so it can't override newer targets.
      const k = u.date && daysBetween(u.date, today()) > 3 ? u.date : today();
      s.targetLog = (s.targetLog || []).filter(x => x.date !== k);
      s.targetLog.push({ date: k, kcal: s.targets.kcal, protein: s.targets.protein, carbs: s.targets.carbs, fat: s.targets.fat, reason: u.reason });
    }
    Object.entries(u.ranges || {}).forEach(([name, [lo, hi]]) => {
      (s.program?.days || []).forEach(d => d.exercises.forEach(e => { if (e.name === name) { e.lo = lo; e.hi = hi; } }));
    });
    s.coach = { id: u.id, date: u.date, from: u.from, title: u.title, rules: u.rules, lifts: u.lifts, ranges: u.ranges || {}, others: u.others || s.coach?.others || '', sleep: u.sleep || null, until: u.until || null, sleepPlan: u.sleepPlan || null, exams: u.exams || null, pauseUntil: u.pauseUntil || null, nextCheckIn: u.nextCheckIn || null };
    if (u.pause) s.pause = { ...u.pause };
    if (u.goal) s.goal = { ...u.goal };
    if (u.bulk) s.bulk = { ...u.bulk };
    if (u.freshStart) s.lastDeloadDate = u.freshStart;
    // Dated target changes for later days (e.g. back up after the hardest exams): { date, kcal, protein, carbs, fat, reason }.
    (u.targetLog || []).forEach(t => {
      s.targetLog = (s.targetLog || []).filter(x => x.date !== t.date);
      s.targetLog.push({ ...t });
    });
    // Values he told Claude but forgot to enter, filled in only where the day has none: { date: { weight: 78.6 } }.
    Object.entries(u.dayPatch || {}).forEach(([k, vals]) => {
      const d = (s.days[k] = s.days[k] || {});
      Object.entries(vals).forEach(([f, v]) => { if (d[f] == null) d[f] = v; });
    });
    // Exercise swaps in the current plan (e.g. a lift that hurts): { old: [new, sets, lo, hi] }.
    // An optional 5th item { sets, lo, hi } only touches rows that match it exactly (rows an earlier swap made).
    Object.entries(u.swaps || {}).forEach(([from, [to, sets, lo, hi, only]]) => {
      [s.program, s.phase?.restore?.program].filter(Boolean).forEach(p => p.days.forEach(d => {
        d.exercises = d.exercises.map(e => (e.name === from && (!only || (e.sets === only.sets && e.lo === only.lo && e.hi === only.hi))
          ? { ...planRow(to, sets ?? e.sets, lo ?? e.lo, hi ?? e.hi), id: e.id } : e));
      }));
    });
    // One-off day moves, by day name in the current plan: { '2026-11-27': null, '2026-11-28': 'Pull' }.
    Object.entries(u.dayPlan || {}).forEach(([k, name]) => {
      s.dayPlan = s.dayPlan || {};
      s.dayPlan[k] = name == null ? null : [...(s.program?.days || []), ...HOME_DAYS].find(d => d.name === name)?.id ?? undefined;
      if (s.dayPlan[k] === undefined) delete s.dayPlan[k];
    });
    // A phase (exam weeks): its targets go into the target history now, dated, so every day gets the right ones.
    if (u.phase) {
      const p = u.phase;
      s.phase = { ...p, started: false, ended: false };
      s.targetLog = (s.targetLog || []).filter(x => x.date !== p.from && x.date !== addDays(p.until, 1));
      const base = { ...s.targets };
      s.targetLog.push({ date: p.from, kcal: p.targets.kcal, protein: p.targets.protein, carbs: p.targets.carbs, fat: p.targets.fat, reason: p.reason });
      s.targetLog.push({ date: addDays(p.until, 1), kcal: base.kcal, protein: base.protein, carbs: base.carbs, fat: base.fat, reason: `Coach: ${p.name} over, back to the usual targets` });
    }
    done.push(u.id);
    s.editedAt = Date.now(); // the coached copy is the newest, so sync keeps it
  });
  s.coachDone = done;
  applyPhase(s);
}

// Starts and ends a phase on its dates, every time the app opens: swaps the plan in, then puts the old one back.
function applyPhase(s) {
  stepPhase(s);
  syncTargets(s);
}
// Today's targets follow the dated history, so a change set for a later day needs no tap.
function syncTargets(s) {
  const now = today();
  let cur = null;
  (s.targetLog || []).forEach(x => { if (x.date <= now && (!cur || x.date >= cur.date)) cur = x; });
  if (cur && cur.kcal) s.targets = { ...s.targets, kcal: cur.kcal, protein: cur.protein ?? s.targets.protein, carbs: cur.carbs ?? s.targets.carbs, fat: cur.fat ?? s.targets.fat };
}
function stepPhase(s) {
  const p = s.phase;
  if (!p || p.ended) return;
  const now = today();
  if (!p.started && now > p.until) { p.ended = true; return; }
  if (!p.started && now >= p.from) {
    p.restore = { program: clone(s.program) };
    s.program = PHASE_PROGRAMS[p.program]();
    p.started = true;
    s.editedAt = Date.now();
  }
  if (p.started && now > p.until) {
    if (p.restore?.program) s.program = p.restore.program;
    delete p.restore;
    p.ended = true;
    s.editedAt = Date.now();
  }
}

// Flexible plans: the next session is the one after the last of these days he did, before date k.
function flexNextOn(k = today()) {
  const p = state.program, ids = p.days.map(d => d.id);
  const last = state.workouts.filter(w => w.date < k || (k === today() && w.date === k)).slice().reverse().find(w => ids.includes(w.dayId));
  return p.days[last ? (ids.indexOf(last.dayId) + 1) % ids.length : 0] || null;
}
const lastTrainedBefore = k => state.workouts.filter(w => w.date < k).map(w => w.date).sort().pop() || null;
// A day becomes a training day only once it's been flexMax days since the last session.
const flexPaused = (k = today()) => !!state.coach?.pauseUntil && coachLive() && k <= state.coach.pauseUntil;
function flexDueDay(k) {
  const p = state.program;
  if (!p.flex || flexPaused(k)) return null;
  const last = lastTrainedBefore(k);
  return last && daysBetween(last, k) >= (p.flexMax || 4) ? flexNextOn(k) : null;
}
function flexInfo() {
  const p = state.program;
  if (!p.flex) return null;
  const now = today(), last = state.workouts.map(w => w.date).filter(d => d <= now).sort().pop() || null;
  const wk = weekStart(now), done = new Set(state.workouts.filter(w => w.date >= wk && w.date <= now).map(w => w.date)).size;
  const by = last ? addDays(last, p.flexMax || 4) : null;
  const paused = flexPaused(now);
  return { next: flexNextOn(now), last, gap: last ? daysBetween(last, now) : null, by: paused ? addDays(state.coach.pauseUntil, 1) : by, done, due: !paused && !!by && now >= by, paused };
}

// Plans used only during a phase. Machines and names are the ones he already uses, so his history carries over.
const PHASE_PROGRAMS = {
  exam() {
    const a = D('Full body A', [['Machine chest press', 3, 6, 10], ['Lat pulldown', 3, 8, 12], ['Hack squat or leg press', 3, 10, 12], ['Seated leg curl', 3, 10, 15], ['Cable lateral raises', 3, 12, 20], ['Rope triceps pushdown', 2, 10, 15], ['Cable biceps curls', 2, 12, 15]]);
    const b = D('Full body B', [['Incline machine chest press', 3, 8, 12], ['Chest-supported row', 3, 8, 12], ['Bulgarian split squat', 2, 8, 12], ['Lying leg curl', 3, 10, 15], ['Machine lateral raises', 3, 12, 20], ['Reverse pec deck', 2, 12, 20], ['Standing calf raises', 3, 12, 15]]);
    const c = D('Full body C', [['Machine shoulder press', 3, 8, 12], ['Seated cable row', 3, 8, 12], ['Hack squat or leg press', 3, 10, 12], ['Leg extension', 2, 10, 15], ['Hip thrust machine', 2, 10, 12], ['Pec deck', 2, 12, 15], ['Hammer curls', 2, 10, 15], ['Machine crunch', 2, 12, 15]]);
    // No fixed days: he picks when, 2 to 3 times a week, never more than 4 days apart. A, B, C rotate.
    return { key: 'exam', name: 'Exam weeks, full body', days: [a, b, c], schedule: {}, flex: true, flexMax: 4 };
  },
};

// Coach notes, failure calls and the sleep goal last until `until` when an update sets one, otherwise two weeks.
const coachLive = (c = state.coach) => !!c && (c.until ? today() <= c.until : daysBetween(c.from, today()) <= 13);
// This week's target for a lift, until he has logged that lift since the update.
function coachTarget(name) {
  const c = state.coach, t = c?.lifts?.[name];
  if (!t) return null;
  if (state.workouts.some(w => w.date >= c.from && w.exercises.some(e => e.name === name))) return null;
  return t;
}
function withCoachTarget(name, n) {
  const t = coachTarget(name);
  if (!t?.reps) return n; // a failure call alone has no weight or reps
  const opt = { id: 'coach', label: 'Coach', w: t.w ?? null, reps: t.reps };
  return { ...n, kind: 'coach', w: opt.w, reps: opt.reps, headline: 'Coach target', why: t.note || 'Set by Claude after your check-in.', options: [opt, ...n.options.filter(o => o.id !== 'coach')], chosen: 'coach' };
}
// Rep ranges Claude changed apply to home versions and added exercises too, not just plan rows.
function withCoachRange(row) {
  const r = state.coach?.ranges?.[row.name];
  return r ? { ...row, lo: r[0], hi: r[1] } : row;
}

// A single row on the Train tab; the notes open in a sheet so they don't push the workout down.
function coachButton() {
  const c = state.coach;
  if (!c?.rules?.length || !coachLive(c)) return '';
  const planNames = new Set(state.program.days.flatMap(d => d.exercises.map(e => e.name)));
  const fails = Object.entries(c.lifts || {}).filter(([n, t]) => t.fail && planNames.has(n)).length;
  return `<button class="row coach-row" data-a="openSheet" data-type="coachNotes"><span>Coach notes<em>${esc(c.title)}, ${c.rules.length} notes${fails ? `, ${fails} lifts to failure` : ''}</em></span>${i('next')}</button>`;
}
// Registered in rhythm.js, which loads after the sheets.
const COACH_SHEETS = {
  coachNotes() {
    const c = state.coach;
    const fails = Object.entries(c?.lifts || {}).filter(([, t]) => t.fail);
    return `${sheetHead('Coach notes', c ? c.title : '')}
      <ul class="coach-rules">${(c?.rules || []).map(r => `<li>${esc(r)}</li>`).join('')}</ul>
      ${fails.length ? `<h3 class="sh-sub">Go to failure on</h3><ul class="coach-rules">${fails.map(([n, t]) => `<li><b>${esc(n)}</b>: ${t.fail === 'all' ? 'every set' : 'last set only'}</li>`).join('')}</ul>` : ''}
      <p class="sm dim">Everything else: stop each set with about 2 reps left.</p>`;
  },
};
