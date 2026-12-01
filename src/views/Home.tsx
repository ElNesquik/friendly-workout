import {Button} from '@astryxdesign/core/Button';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {StatusDot} from '@astryxdesign/core/StatusDot';
import {Switch} from '@astryxdesign/core/Switch';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {HudTitle, Panel} from '../components/Panel';
import {DAYS, EQUIP, GOALS} from '../data';
import {dayInfo, levelInfo, nextDay, STRETCH_DAY, title} from '../game';
import {update, useStore} from '../store';
import type {DayId, EquipId, GoalId, SessionDay} from '../types';

export function PilotCard() {
  const s = useStore();
  const L = levelInfo(s.xp);
  return (
    <Panel tag="PILOT STATUS // ONLINE" tone="accent">
      <HStack gap={3} vAlign="center">
        <VStack gap={0} hAlign="center" className="lvbadge">
          <Text type="supporting">LV</Text>
          <Text weight="bold" className="readout lvnum" hasTabularNumbers>{L.lvl}</Text>
        </VStack>
        <VStack gap={1}>
          <Heading level={3}>{title(L.lvl)}</Heading>
          <HStack gap={2} vAlign="center" wrap="wrap">
            <Text type="supporting" hasTabularNumbers>{s.xp.toLocaleString()} XP</Text>
            <Text type="supporting">·</Text>
            <StatusDot variant={s.streak ? 'warning' : 'neutral'} label="Streak" isPulsing={s.streak >= 3} />
            <Text type="supporting" hasTabularNumbers>{s.streak} streak</Text>
          </HStack>
        </VStack>
      </HStack>
      <ProgressBar label={`Experience toward level ${L.lvl + 1}`} isLabelHidden value={L.into} max={L.need} />
      <Text type="supporting" hasTabularNumbers>{L.need - L.into} XP to level {L.lvl + 1}</Text>
    </Panel>
  );
}

export function Home({onStart, onResume, onBuild}: {onStart: (d: SessionDay) => void; onResume: () => void; onBuild: (id: string | null) => void}) {
  const s = useStore();
  const nd = nextDay(s);
  return (
    <VStack gap={4}>
      <PilotCard />
      {s.session && <Button variant="primary" size="lg" width="100%" label={`▶ Resume ${dayInfo(s.session.day, s.customs).name}`} onClick={onResume} />}

      <HudTitle>Select mission</HudTitle>
      <Grid columns={2} gap={2}>
        {(Object.entries(DAYS) as [DayId, (typeof DAYS)[DayId]][]).map(([k, d]) => (
          <ClickableCard key={k} label={`Start ${d.name} day`} onClick={() => onStart(k)} padding={3}>
            <VStack gap={1} className={`mission ${k === nd ? 'is-next' : ''}`}>
              <HStack gap={2} hAlign="between" vAlign="center">
                <Text className="mission-icon" aria-hidden>{d.icon}</Text>
                {k === nd && <Text type="label" color="accent">NEXT ▸</Text>}
              </HStack>
              <Heading level={4}>{d.name}</Heading>
              <Text type="supporting">{d.sub}</Text>
            </VStack>
          </ClickableCard>
        ))}
      </Grid>
      <ClickableCard label="Start post-shift stretch" onClick={() => onStart('stretch')} padding={3}>
        <HStack gap={3} vAlign="center" className="mission">
          <Text className="mission-icon" aria-hidden>{STRETCH_DAY.icon}</Text>
          <VStack gap={0.5}>
            <Heading level={4}>{STRETCH_DAY.name}</Heading>
            <Text type="supporting">{STRETCH_DAY.focus} Great on work days.</Text>
          </VStack>
        </HStack>
      </ClickableCard>

      <HudTitle>Custom workouts</HudTitle>
      {s.customs.map(c => (
        <HStack key={c.id} gap={2} vAlign="center">
          <ClickableCard label={`Start ${c.name}`} onClick={() => onStart(`c:${c.id}`)} padding={3} width="100%">
            <HStack gap={3} vAlign="center" className="mission">
              <Text className="mission-icon" aria-hidden>🧩</Text>
              <VStack gap={0.5}>
                <Heading level={4}>{c.name}</Heading>
                <Text type="supporting">{c.ex.length} exercises</Text>
              </VStack>
            </HStack>
          </ClickableCard>
          <Button variant="secondary" label="Edit" onClick={() => onBuild(c.id)} />
        </HStack>
      ))}
      <Button variant="secondary" width="100%" label="+ Build a custom workout" onClick={() => onBuild(null)} />

      <HudTitle>Loadout</HudTitle>
      <Panel tag="TRAINING GOAL">
        <SegmentedControl label="Training goal" value={s.goal} layout="fill" onChange={v => update(d => { d.goal = v as GoalId; })}>
          {(Object.keys(GOALS) as GoalId[]).map(k => <SegmentedControlItem key={k} value={k} label={GOALS[k].label} />)}
        </SegmentedControl>
        <Text type="supporting">{GOALS[s.goal].desc}</Text>
      </Panel>
      <Panel tag="EQUIPMENT">
        <SegmentedControl label="Equipment" value={s.equip} layout="fill" onChange={v => update(d => { d.equip = v as EquipId; })}>
          {(Object.keys(EQUIP) as EquipId[]).map(k => <SegmentedControlItem key={k} value={k} label={k === 'home' ? 'Home' : k === 'free' ? 'Free wts' : 'Machines'} />)}
        </SegmentedControl>
        <Text type="supporting">{EQUIP[s.equip].label}: {EQUIP[s.equip].desc}</Text>
      </Panel>
      <Panel tag="Shift armor // optional" tone="warn">
        <Switch label="Add nurse-focused extras" description="Optional core, grip and carry work added to each day" value={s.addons}
          labelSpacing="spread" width="100%" onChange={v => update(d => { d.addons = v; })} />
      </Panel>
    </VStack>
  );
}
