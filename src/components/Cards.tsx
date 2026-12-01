import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {Icon} from '@astryxdesign/core/Icon';
import {IconButton} from '@astryxdesign/core/IconButton';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {StackItem} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {DAYS} from '../data';
import {lastSets, restText, scheme, schemeText, variant, XP} from '../game';
import {update, useStore} from '../store';
import type {Exercise, SessionSet, Stretch} from '../types';
import {Detail, MuscleTokens} from './Detail';
import {Panel} from './Panel';

const HowTo = ({children}: {children: React.ReactNode}) => (
  <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold" color="accent">▸ How to do it</Text>}>{children}</Collapsible>
);

/** "+10 XP" that floats up and fades. Re-keyed on every award so the animation replays. */
function XpPop({n, amount}: {n: number; amount: number}) {
  return n ? <span key={n} className="floatxp" aria-hidden>+{amount} XP</span> : null;
}

function SetRow({ex, st, i, onDone}: {ex: Exercise; st: SessionSet; i: number; onDone: () => void}) {
  const s = useStore();
  const [pop, setPop] = useState(0);
  const sc = scheme(s, ex);
  const patch = (p: Partial<SessionSet>) => update(d => { Object.assign(d.session!.entries[ex.id][i], p); });
  const toggle = () => {
    const done = update(d => {
      const x = d.session!.entries[ex.id][i];
      x.done = !x.done;
      if (x.done && x.r == null) x.r = parseInt(sc.reps, 10);
      d.session!.xp += x.done ? XP.set : -XP.set;
      return x.done;
    });
    if (done) { setPop(p => p + 1); onDone(); }
  };
  const unit = ex.unit === 'sec' ? 'sec' : 'reps';
  return (
    <HStack gap={2} vAlign="end" className={`setrow ${st.done ? 'is-done' : ''}`}>
      <Text weight="bold" color="secondary" className="setnum">{String(i + 1).padStart(2, '0')}</Text>
      {ex.bw
        ? <StackItem size="fill"><Text type="supporting">Body weight</Text></StackItem>
        : <StackItem size="fill"><NumberInput label={`Set ${i + 1} weight`} isLabelHidden value={st.w} onChange={w => patch({w})}
            units="lb" min={0} step={5} placeholder="0" width="100%" isWheelEnabled={false} /></StackItem>}
      <StackItem size="fill"><NumberInput label={`Set ${i + 1} ${unit}`} isLabelHidden value={st.r} onChange={r => patch({r})}
        units={unit} min={0} isIntegerOnly placeholder={sc.reps} width="100%" isWheelEnabled={false} /></StackItem>
      <IconButton label={st.done ? `Undo set ${i + 1}` : `Complete set ${i + 1}`} icon={<Icon icon="check" />}
        variant={st.done ? 'primary' : 'secondary'} onClick={toggle} />
      <XpPop n={pop} amount={XP.set} />
    </HStack>
  );
}

export function ExerciseCard({ex, sets, onRest, onChart}: {ex: Exercise; sets: SessionSet[]; onRest: (sec: number) => void; onChart: (id: string) => void}) {
  const s = useStore();
  const sc = scheme(s, ex), last = lastSets(s, ex.id);
  const lastTxt = last ? 'LAST: ' + last.map(x => (ex.bw ? `${x.r}` : `${x.w}×${x.r}`)).join(' · ') : 'First time: pick a weight that leaves 2 reps in the tank';
  const addSet = () => update(d => { const arr = d.session!.entries[ex.id]; arr.push({w: arr.at(-1)?.w ?? null, r: null, done: false}); });
  return (
    <Panel tag={ex.addon ? 'Shift armor // optional' : `${DAYS[ex.day].name.toUpperCase()} // ${ex.kind.toUpperCase()}`} tone={ex.addon ? 'warn' : undefined}>
      <VStack gap={1}>
        <Heading level={3}>{variant(s, ex).name}</Heading>
        <Text type="supporting" hasTabularNumbers>{schemeText(s, ex)} · rest {restText(sc.rest)}</Text>
      </VStack>
      <MuscleTokens muscles={ex.muscles} />
      <HowTo><Detail item={ex} equip={s.equip} /></HowTo>
      <VStack gap={2}>
        {sets.map((st, i) => <SetRow key={i} ex={ex} st={st} i={i} onDone={() => { onRest(sc.rest); navigator.vibrate?.(30); }} />)}
      </VStack>
      <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
        <Text type="supporting" hasTabularNumbers>{lastTxt}</Text>
        <HStack gap={2}>
          {last && <Button size="sm" variant="ghost" label="Progress" onClick={() => onChart(ex.id)} />}
          <Button size="sm" label="+ Set" onClick={addSet} />
        </HStack>
      </HStack>
    </Panel>
  );
}

/** Library version: no logging, just the info. */
export function ExerciseInfo({ex, onChart}: {ex: Exercise; onChart: (id: string) => void}) {
  const s = useStore();
  const logged = s.logs.some(l => l.entries[ex.id]);
  return (
    <Panel tag={ex.addon ? 'Shift armor // optional' : `${DAYS[ex.day].name.toUpperCase()} // ${ex.kind.toUpperCase()}`} tone={ex.addon ? 'warn' : undefined}>
      <HStack gap={2} vAlign="center" hAlign="between">
        <VStack gap={1}>
          <Heading level={3}>{variant(s, ex).name}</Heading>
          <Text type="supporting">{schemeText(s, ex)} · rest {restText(scheme(s, ex).rest)}</Text>
        </VStack>
        {logged && <Button size="sm" variant="ghost" label="Progress" onClick={() => onChart(ex.id)} />}
      </HStack>
      <MuscleTokens muscles={ex.muscles} />
      <HowTo><Detail item={ex} equip={s.equip} /></HowTo>
    </Panel>
  );
}

export function StretchCard({st, interactive = true}: {st: Stretch; interactive?: boolean}) {
  const s = useStore();
  const [pop, setPop] = useState(0);
  const done = !!s.sdone[st.id];
  const toggle = () => {
    const on = update(d => {
      const now = !d.sdone[st.id];
      if (now) d.sdone[st.id] = true; else delete d.sdone[st.id];
      if (d.session) d.session.xp += now ? XP.stretch : -XP.stretch;
      return now;
    });
    if (on) { setPop(p => p + 1); navigator.vibrate?.(30); }
  };
  return (
    <Panel tag={st.phase === 'warmup' ? 'Warm-up // dynamic' : 'Cool-down // hold'} tone="cool" done={done}>
      <HStack gap={2} vAlign="center" hAlign="between">
        <VStack gap={1}>
          <Heading level={3}>{st.name}</Heading>
          <Text type="supporting">{st.dose}</Text>
        </VStack>
        {interactive && <IconButton label={done ? `Undo ${st.name}` : `Done: ${st.name}`} icon={<Icon icon="check" />}
          variant={done ? 'primary' : 'secondary'} onClick={toggle} />}
        <XpPop n={pop} amount={XP.stretch} />
      </HStack>
      <MuscleTokens muscles={st.muscles} />
      <HowTo><Detail item={st} equip={s.equip} /></HowTo>
    </Panel>
  );
}
