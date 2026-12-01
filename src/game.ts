// Pure game + training logic. No React in here.
import {BADGES, CARDIO, DAYS, EXERCISES, GOALS, MUSCLES, POST_SHIFT, STRETCHES, TITLES} from './data';
import type {Badge, Custom, DayId, DayInfo, Exercise, Log, LoggedSet, MuscleId, Result, Scheme, SessionDay, SessionSet, State} from './types';

export const XP = {set: 10, finish: 50, pr: 25, badge: 30, cardioPerMin: 2, stretch: 5, recovery: 20};

export const STRETCH_DAY = {name: 'Post-Shift Stretch', icon: '🧘', sub: 'Hips · Calves · Back · Neck', focus: '10 minutes to undo a 12-hour shift.'};
export const customFor = (customs: Custom[], d: SessionDay) => customs.find(c => `c:${c.id}` === d);
export const dayInfo = (d: SessionDay, customs: Custom[] = []): DayInfo => {
  if (d === 'stretch') return STRETCH_DAY;
  if (d.startsWith('c:')) {
    const c = customFor(customs, d);
    return {name: c?.name ?? 'Custom workout', icon: '🧩', sub: c ? `${c.ex.length} exercises` : '', focus: 'Your custom workout.'};
  }
  return DAYS[d as DayId];
};

export const exById = Object.fromEntries(EXERCISES.map(e => [e.id, e]));
export const cardioById = Object.fromEntries(CARDIO.map(c => [c.id, c]));
export const stretchById = Object.fromEntries(STRETCHES.map(s => [s.id, s]));
export const stretchesFor = (day: DayId, phase: 'warmup' | 'cooldown') =>
  STRETCHES.filter(s => s.phase === phase && s.days.includes(day)).map(s => s.id);

export const today = () => new Date().toLocaleDateString('en-CA');
const daysBetween = (a: string, b: string) => Math.round((+new Date(b) - +new Date(a)) / 864e5);

export const freshState = (): State => ({
  goal: 'hypertrophy', equip: 'home', addons: true, xp: 0, logs: [], prs: {}, prCount: 0, badges: [], streak: 0,
  lastDate: null, session: null, sdone: {}, cardioPick: null, chartEx: null, chartMetric: 'top', customs: [],
});

export const scheme = (s: State, ex: Exercise): Scheme =>
  ex.fixed ?? {...GOALS[s.goal][ex.kind], ...(ex.override?.[s.goal] ?? {})};
export const schemeText = (s: State, ex: Exercise) => {
  const sc = scheme(s, ex);
  return `${sc.sets} × ${sc.reps}${ex.unit === 'sec' ? ' sec' : ''}${ex.perSide ? ' / side' : ''}`;
};
export const clock = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
export const restText = (sec: number) => (sec >= 60 ? clock(sec) : `${sec}s`);
export const variant = (s: State, ex: Exercise) => ex.variants[s.equip];
export const title = (lvl: number) => TITLES.filter(([l]) => lvl >= l).pop()![1];

export function levelInfo(xp: number) {
  let lvl = 1, acc = 0, need = 100;
  while (xp >= acc + need) { acc += need; lvl++; need = 100 + (lvl - 1) * 50; }
  return {lvl, into: xp - acc, need};
}

export function stats(s: State) {
  const t = {push: 0, pull: 0, legs: 0, core: 0, cardio: 0, sets: 0, mobility: 0, recovery: 0,
    workouts: s.logs.filter(l => l.type !== 'stretch').length};
  for (const l of s.logs) {
    t.mobility += (l.stretches ?? []).length;
    if (l.type === 'stretch') { t.recovery++; continue; }
    if (l.type === 'cardio') { t.cardio += l.minutes ?? 0; continue; }
    for (const [id, sets] of Object.entries(l.entries)) {
      const ex = exById[id]; if (!ex) continue;
      t.sets += sets.length;
      if (ex.core) t.core += sets.length; else t[ex.stat ?? ex.day as 'push' | 'pull' | 'legs'] += sets.length;
    }
  }
  return t;
}
type Stats = ReturnType<typeof stats>;

const BADGE_TESTS: Record<string, (t: Stats, s: State) => boolean> = {
  first: t => t.workouts >= 1,
  rotation: (_, s) => (['push', 'pull', 'legs', 'cardio'] as const).every(d => s.logs.some(l => l.day === d)),
  streak3: (_, s) => s.streak >= 3, streak10: (_, s) => s.streak >= 10,
  pr: (_, s) => s.prCount >= 1, pr10: (_, s) => s.prCount >= 10,
  sets100: t => t.sets >= 100, core50: t => t.core >= 50, cardio300: t => t.cardio >= 300,
  bendy: t => t.mobility >= 25, recovery: t => t.recovery >= 5,
  night: (_, s) => s.logs.some(l => new Date(l.ts).getHours() >= 21),
  lvl5: (_, s) => levelInfo(s.xp).lvl >= 5, lvl12: (_, s) => levelInfo(s.xp).lvl >= 12,
};

export function nextDay(s: State): DayId {
  const order: DayId[] = ['push', 'pull', 'legs', 'cardio'];
  const last = s.logs.filter(l => order.includes(l.day as DayId)).pop();
  return last ? order[(order.indexOf(last.day as DayId) + 1) % 4] : 'push';
}

export function lastSets(s: State, id: string): LoggedSet[] | null {
  for (let i = s.logs.length - 1; i >= 0; i--) { const e = s.logs[i].entries[id]; if (e) return e; }
  return null;
}

// Epley estimated 1-rep max for weighted sets; reps (or seconds) for bodyweight/timed.
export const score = (ex: Exercise, x: LoggedSet) => (ex.bw || ex.unit === 'sec' || !x.w ? x.r : x.w * (1 + x.r / 30));

// ---------- mutations: each takes a draft state (already cloned) ----------
export function startSession(s: State, day: SessionDay) {
  s.sdone = {};
  if (day === 'stretch') { s.session = {day, start: Date.now(), xp: 0, entries: {}, warmup: [], cooldown: [...POST_SHIFT]}; return; }
  const custom = customFor(s.customs, day);
  const list = custom ? custom.ex.map(id => exById[id]).filter(Boolean) : EXERCISES.filter(e => e.day === day && (!e.addon || s.addons));
  // a custom workout gets the 3 warm-ups / 4 cool-downs (from its days) that best match the muscles it trains
  const days = custom ? [...new Set(list.map(e => e.day))] : [day as DayId];
  const worked = new Set(list.flatMap(e => e.muscles.primary));
  const fit = (x: (typeof STRETCHES)[number]) => x.muscles.primary.filter(m => worked.has(m)).length;
  const st = (phase: 'warmup' | 'cooldown') => {
    const all = STRETCHES.filter(x => x.phase === phase && x.days.some(d => days.includes(d)));
    return (custom ? all.sort((a, b) => fit(b) - fit(a)).slice(0, phase === 'warmup' ? 3 : 4) : all).map(x => x.id);
  };
  const entries: Record<string, SessionSet[]> = {};
  list.forEach(ex => {
    const last = lastSets(s, ex.id), w = last ? last[last.length - 1].w : null;
    entries[ex.id] = Array.from({length: scheme(s, ex).sets}, () => ({w: ex.bw ? 0 : w, r: null, done: false}));
  });
  s.session = {day, start: Date.now(), xp: 0, entries, warmup: st('warmup'), cooldown: st('cooldown')};
}

function complete(s: State, log: Log, gained: number, lines: string[]): Result {
  const before = levelInfo(s.xp).lvl, t = today();
  if (log.type !== 'stretch') { // recovery stretching earns XP but doesn't move the training streak
    if (!s.lastDate) s.streak = 1;
    else { const g = daysBetween(s.lastDate, t); if (g > 0) s.streak = g <= 3 ? s.streak + 1 : 1; }
    s.lastDate = t;
  }
  log.xp = gained; s.xp += gained; s.logs.push(log);
  const st = stats(s);
  const fresh: Badge[] = BADGES.filter(b => !s.badges.includes(b.id) && BADGE_TESTS[b.id]?.(st, s));
  fresh.forEach(b => { s.badges.push(b.id); s.xp += XP.badge; log.xp += XP.badge; });
  const after = levelInfo(s.xp).lvl;
  return {xp: log.xp, lines, badges: fresh, levelUp: after > before ? after : null, streak: s.streak};
}

const takeStretches = (s: State) => { const ids = Object.keys(s.sdone); s.sdone = {}; return ids; };
const stretchLine = (n: number) => (n ? [`${n} stretch${n === 1 ? '' : 'es'} × ${XP.stretch} XP`] : []);

/** Returns a Result, or an error message string if nothing was done yet. */
export function finishSession(s: State): Result | string {
  const sess = s.session!;
  if (sess.day === 'stretch') {
    if (!Object.keys(s.sdone).length) return 'Check off at least one stretch first';
    const st = takeStretches(s); s.session = null;
    return complete(s, {type: 'stretch', day: 'stretch', ts: Date.now(), entries: {}, stretches: st, xp: 0},
      st.length * XP.stretch + XP.recovery, [...stretchLine(st.length), `Recovery bonus +${XP.recovery}`]);
  }
  const entries: Record<string, LoggedSet[]> = {};
  for (const [id, sets] of Object.entries(sess.entries)) {
    const d = sets.filter(x => x.done).map(x => ({w: x.w ?? 0, r: x.r ?? 0}));
    if (d.length) entries[id] = d;
  }
  if (!Object.keys(entries).length) return 'Check off at least one set first';
  const prs: string[] = [];
  for (const [id, sets] of Object.entries(entries)) {
    const ex = exById[id], best = Math.max(...sets.map(x => score(ex, x)));
    if (s.prs[id] != null && best > s.prs[id]) prs.push(variant(s, ex).name);
    if (s.prs[id] == null || best > s.prs[id]) s.prs[id] = best;
  }
  s.prCount += prs.length;
  const n = Object.values(entries).flat().length, st = takeStretches(s);
  s.session = null;
  return complete(s, {type: 'lift', day: sess.day, ts: Date.now(), entries, stretches: st, xp: 0},
    n * XP.set + st.length * XP.stretch + XP.finish + prs.length * XP.pr,
    [`${n} sets × ${XP.set} XP`, ...stretchLine(st.length), `Finish bonus +${XP.finish}`, ...prs.map(p => `🏆 New PR: ${p} (+${XP.pr})`)]);
}

export function logCardio(s: State, minutes: number): Result {
  const c = cardioById[s.cardioPick!], st = takeStretches(s);
  s.cardioPick = null;
  return complete(s, {type: 'cardio', day: 'cardio', activity: c.id, minutes, ts: Date.now(), entries: {}, stretches: st, xp: 0},
    minutes * XP.cardioPerMin + st.length * XP.stretch + XP.finish,
    [`${c.icon} ${c.name}: ${minutes} min × ${XP.cardioPerMin} XP`, ...stretchLine(st.length), `Finish bonus +${XP.finish}`]);
}

// ---------- progress series ----------
export function series(s: State, id: string) {
  const ex = exById[id];
  return s.logs.filter(l => l.entries[id]).map(l => {
    const sets = l.entries[id];
    return {
      ts: l.ts,
      top: Math.max(...sets.map(x => x.w)),
      e1rm: Math.round(Math.max(...sets.map(x => score(ex, x)))),
      best: Math.max(...sets.map(x => x.r)),
      volume: sets.reduce((a, x) => a + (ex.bw || !x.w ? x.r : x.w * x.r), 0),
    } as Record<string, number>;
  });
}
export function metricsFor(ex: Exercise): Record<string, {label: string; unit: string; help: string}> {
  if (ex.bw || ex.unit === 'sec') {
    const u = ex.unit === 'sec' ? 'sec' : 'reps';
    return {best: {label: ex.unit === 'sec' ? 'Longest hold' : 'Best set', unit: u, help: 'Your best single set each workout.'},
      volume: {label: 'Total', unit: u, help: 'All sets added together each workout.'}};
  }
  return {top: {label: 'Top weight', unit: 'lb', help: 'Heaviest weight you lifted each workout.'},
    e1rm: {label: 'Est. max', unit: 'lb', help: 'Estimated 1-rep max from your best set. Rises when you add weight OR reps.'},
    volume: {label: 'Volume', unit: 'lb', help: 'Weight × reps for every set, added up. Total work done.'}};
}

// ---------- muscle balance (custom workout builder) ----------
export const REGIONS: Record<'upper' | 'lower' | 'core', MuscleId[]> = {
  upper: ['chest', 'frontDelts', 'sideDelts', 'rearDelts', 'biceps', 'triceps', 'forearms', 'lats', 'traps', 'upperBack'],
  lower: ['glutes', 'quads', 'hamstrings', 'calves'],
  core: ['abs', 'obliques', 'lowerBack'],
};
const KEY_MUSCLES: MuscleId[] = ['chest', 'lats', 'upperBack', 'frontDelts', 'sideDelts', 'quads', 'glutes', 'hamstrings', 'abs'];

/** Sets per muscle for a list of exercises: a set counts fully for main muscles, half for helpers. */
export function balance(s: State, ids: string[]) {
  const m = Object.fromEntries(Object.keys(MUSCLES).map(k => [k, 0])) as Record<MuscleId, number>;
  // region totals use main muscles only, each exercise's sets split among them (helper muscles would inflate the upper body)
  const r = {upper: 0, lower: 0, core: 0};
  const regionOf = (k: MuscleId) => (REGIONS.lower.includes(k) ? 'lower' : REGIONS.core.includes(k) ? 'core' : 'upper');
  for (const id of ids) {
    const ex = exById[id]; if (!ex) continue;
    const n = scheme(s, ex).sets;
    ex.muscles.primary.forEach(k => { m[k] += n; r[regionOf(k)] += n / ex.muscles.primary.length; });
    ex.muscles.secondary.forEach(k => { m[k] += n / 2; });
  }
  const {upper, lower, core} = r;
  const push = m.chest + m.frontDelts + m.triceps, pull = m.lats + m.upperBack + m.rearDelts + m.biceps;
  const legShare = upper + lower ? lower / (upper + lower) : 0;
  const notes: {warn: boolean; text: string}[] = [];
  if (ids.length) {
    const pct = Math.round(legShare * 100);
    if (legShare < 0.3) notes.push({warn: true, text: `Upper-body heavy: legs get only ${pct}% of the work. Add squats, lunges, deadlifts or swings so your legs keep up with your upper body.`});
    else if (legShare > 0.6) notes.push({warn: true, text: `Lower-body heavy: legs get ${pct}% of the work. Add presses and rows so your upper body keeps up.`});
    else notes.push({warn: false, text: `Upper and lower body are proportional (legs get ${pct}% of the work).`});
    if (pull < push * 0.8) notes.push({warn: true, text: 'More pushing than pulling. Add rows or pull-ups: they balance the chest and keep your shoulders from rounding forward.'});
    else if (push < pull * 0.6) notes.push({warn: true, text: 'Much more pulling than pushing. Add a press or push-up so the chest and shoulders keep up.'});
    else if (push + pull) notes.push({warn: false, text: 'Pushing and pulling are balanced.'});
    const missed = KEY_MUSCLES.filter(k => !m[k]).map(k => MUSCLES[k]);
    if (missed.length) notes.push({warn: true, text: `Not trained at all: ${missed.join(', ')}.`});
    if (!core) notes.push({warn: true, text: 'No core work. Add a carry, get-up, plank or dead bug.'});
    const top = (Object.keys(m) as MuscleId[]).filter(k => m[k]).sort((a, b) => m[b] - m[a]).slice(0, 3).map(k => MUSCLES[k]);
    notes.push({warn: false, text: `Hit hardest: ${top.join(', ')}.`});
  }
  return {m, upper, lower, core, legShare, notes};
}
