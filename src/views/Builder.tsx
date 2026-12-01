import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {CheckboxInput} from '@astryxdesign/core/CheckboxInput';
import {HStack} from '@astryxdesign/core/HStack';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Text} from '@astryxdesign/core/Text';
import {TextInput} from '@astryxdesign/core/TextInput';
import {VStack} from '@astryxdesign/core/VStack';
import {BodyMap} from '../components/BodyMap';
import {HudTitle, Panel} from '../components/Panel';
import {DAYS, EXERCISES, MUSCLES} from '../data';
import {balance, schemeText} from '../game';
import {update, useStore} from '../store';
import type {DayId, MuscleId} from '../types';

/** Muscle-by-muscle report: body map, upper/lower/core split, every muscle's sets, and plain-English balance notes. */
export function BalanceReport({ids, tag}: {ids: string[]; tag: string}) {
  const s = useStore();
  const b = balance(s, ids);
  const ks = (Object.keys(MUSCLES) as MuscleId[]).sort((x, y) => b.m[y] - b.m[x]);
  const max = Math.max(1, ...ks.map(k => b.m[k]));
  const fmt = (n: number) => (Number.isInteger(n) ? n : n.toFixed(1));
  return (
    <Panel tag={tag} tone={b.notes.some(n => n.warn) ? 'warn' : 'accent'}>
      {!ids.length ? <Text type="supporting">Pick exercises below to see which muscles they hit.</Text> : <>
        <BodyMap muscles={{primary: ks.filter(k => b.m[k] >= max / 2), secondary: ks.filter(k => b.m[k] && b.m[k] < max / 2)}} />
        <VStack gap={1}>
          {b.notes.map(n => <Text key={n.text} type="supporting" color={n.warn ? 'primary' : undefined}>{n.warn ? '⚠ ' : '✓ '}{n.text}</Text>)}
        </VStack>
        <HStack gap={2} hAlign="between" wrap="wrap">
          <Text type="label" hasTabularNumbers>UPPER {fmt(b.upper)}</Text>
          <Text type="label" hasTabularNumbers>LOWER {fmt(b.lower)}</Text>
          <Text type="label" hasTabularNumbers>CORE {fmt(b.core)}</Text>
        </HStack>
        <VStack gap={2}>
          {ks.map(k => (
            <VStack key={k} gap={0.5}>
              <HStack gap={2} hAlign="between">
                <Text type="supporting">{MUSCLES[k]}</Text>
                <Text type="supporting" hasTabularNumbers color={b.m[k] ? undefined : 'secondary'}>{b.m[k] ? `${fmt(b.m[k])} sets` : 'not hit'}</Text>
              </HStack>
              <ProgressBar label={`${MUSCLES[k]} sets`} isLabelHidden value={b.m[k]} max={max} />
            </VStack>
          ))}
        </VStack>
        <Text type="supporting">Upper / lower / core = sets per workout by each exercise's main muscles. Per-muscle bars count a set fully for main muscles and half for helpers.</Text>
      </>}
    </Panel>
  );
}

export function Builder({id, onDone}: {id: string | null; onDone: () => void}) {
  const s = useStore();
  const existing = s.customs.find(c => c.id === id);
  const [name, setName] = useState(existing?.name ?? '');
  const [picked, setPicked] = useState<string[]>(existing?.ex ?? []);
  const toggle = (ex: string, on: boolean) => setPicked(p => (on ? [...p, ex] : p.filter(x => x !== ex)));
  const save = () => {
    const nm = name.trim() || `Custom ${s.customs.length + 1}`;
    update(d => {
      const c = d.customs.find(x => x.id === id);
      if (c) { c.name = nm; c.ex = picked; } else d.customs.push({id: Date.now().toString(36), name: nm, ex: picked});
    });
    onDone();
  };
  const remove = () => {
    if (!confirm(`Delete "${existing!.name}"? Your logged workouts stay in your history.`)) return;
    update(d => { d.customs = d.customs.filter(x => x.id !== id); });
    onDone();
  };
  const others = s.customs.filter(c => c.id !== id).flatMap(c => c.ex);
  return (
    <VStack gap={4}>
      <HudTitle>{existing ? 'Edit custom workout' : 'New custom workout'}</HudTitle>
      <TextInput label="Name" value={name} onChange={setName} placeholder="e.g. Full Body A" />

      <BalanceReport ids={picked} tag={`This workout // ${picked.length} exercises`} />
      {s.customs.length > (existing ? 1 : 0) && picked.length > 0 &&
        <BalanceReport ids={[...others, ...picked]} tag="Whole plan // all custom workouts, once each" />}

      <HudTitle>Pick exercises</HudTitle>
      {(Object.keys(DAYS) as DayId[]).filter(d => d !== 'cardio').map(d => (
        <Panel key={d} tag={`${DAYS[d].name} // ${DAYS[d].sub}`}>
          {EXERCISES.filter(e => e.day === d).map(e => (
            <CheckboxInput key={e.id} label={e.name} value={picked.includes(e.id)} onChange={on => toggle(e.id, on)}
              description={`${schemeText(s, e)} · ${e.muscles.primary.map(m => MUSCLES[m]).join(', ')}`} />
          ))}
        </Panel>
      ))}

      <Button variant="primary" size="lg" width="100%" label={existing ? 'Save changes' : 'Save workout'} isDisabled={!picked.length} onClick={save} />
      {existing && <Button variant="ghost" width="100%" label="Delete this workout" onClick={remove} />}
    </VStack>
  );
}

// self-check: a legs-only list must be flagged lower-heavy, a press-only list upper-heavy
console.assert(balance({goal: 'strength'} as never, ['squat']).legShare > 0.6 && balance({goal: 'strength'} as never, ['bench']).legShare < 0.35, 'balance');
