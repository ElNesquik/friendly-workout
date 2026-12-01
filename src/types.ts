export type MuscleId =
  | 'chest' | 'frontDelts' | 'sideDelts' | 'rearDelts' | 'biceps' | 'triceps' | 'forearms' | 'abs' | 'obliques'
  | 'lats' | 'traps' | 'upperBack' | 'lowerBack' | 'glutes' | 'quads' | 'hamstrings' | 'calves';
export type GoalId = 'strength' | 'hypertrophy' | 'endurance';
export type EquipId = 'home' | 'free' | 'machine';
export type DayId = 'push' | 'pull' | 'legs' | 'kb' | 'kb2' | 'kb3' | 'cardio';
export type SessionDay = DayId | 'stretch' | `c:${string}`; // c:<id> = a custom workout
export interface Custom { id: string; name: string; ex: string[] }

export interface Muscles { primary: MuscleId[]; secondary: MuscleId[] }
export interface Scheme { sets: number; reps: string; rest: number }
export interface Goal { label: string; desc: string; compound: Scheme; isolation: Scheme }
export interface DayInfo { name: string; icon: string; sub: string; focus: string }

interface Teachable { id: string; name: string; muscles: Muscles; nurse: string; steps: string[]; mistakes: string[] }

export interface Exercise extends Teachable {
  day: DayId;
  kind: 'compound' | 'isolation';
  variants: Record<EquipId, {name: string; tip: string}>;
  addon?: boolean; core?: boolean; bw?: boolean; perSide?: boolean;
  stat?: 'push' | 'pull' | 'legs'; // which Profile stat a non-PPL day (kettlebell) counts toward
  unit?: 'sec';
  fixed?: Scheme;
  override?: Partial<Record<GoalId, Partial<Scheme>>>;
}
export interface Cardio extends Teachable {
  icon: string;
  plans: {steady: string; intervals: string};
  equip: string;
}
export interface Stretch extends Teachable {
  phase: 'warmup' | 'cooldown';
  dose: string;
  days: DayId[];
}
export interface Badge { id: string; icon: string; name: string; desc: string }

export interface LoggedSet { w: number; r: number }
export interface SessionSet { w: number | null; r: number | null; done: boolean }

export interface Log {
  type: 'lift' | 'cardio' | 'stretch';
  day: SessionDay;
  ts: number;
  entries: Record<string, LoggedSet[]>;
  stretches?: string[];
  activity?: string;
  minutes?: number;
  xp: number;
}

export interface Session {
  day: SessionDay;
  start: number;
  xp: number;
  entries: Record<string, SessionSet[]>;
  warmup: string[];
  cooldown: string[];
}

export interface State {
  goal: GoalId;
  equip: EquipId;
  addons: boolean;
  xp: number;
  logs: Log[];
  prs: Record<string, number>;
  prCount: number;
  badges: string[];
  streak: number;
  lastDate: string | null;
  session: Session | null;
  sdone: Record<string, true>;
  cardioPick: string | null;
  chartEx: string | null;
  chartMetric: string;
  customs: Custom[];
}

export interface Result { xp: number; lines: string[]; badges: Badge[]; levelUp: number | null; streak: number }
