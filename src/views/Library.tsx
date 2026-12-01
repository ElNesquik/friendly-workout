import {useState} from 'react';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Heading} from '@astryxdesign/core/Heading';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {ExerciseInfo, StretchCard} from '../components/Cards';
import {Detail, MuscleTokens} from '../components/Detail';
import {HudTitle, Panel} from '../components/Panel';
import {CARDIO, DAYS, EQUIP, EXERCISES, GOALS, STRETCHES} from '../data';
import {useStore} from '../store';

export function Library({onChart}: {onChart: (id: string) => void}) {
  const s = useStore();
  const [tab, setTab] = useState('push');
  return (
    <VStack gap={4}>
      <HudTitle>Exercise database</HudTitle>
      <TabList value={tab} onChange={setTab} layout="fill" hasDivider>
        {Object.entries(DAYS).map(([k, d]) => <Tab key={k} value={k} label={d.name} />)}
        <Tab value="stretch" label="Stretch" />
      </TabList>
      <Text type="supporting">Sets and reps are for your <b>{GOALS[s.goal].label}</b> goal. Names show the <b>{EQUIP[s.equip].label}</b> version.</Text>

      {tab === 'stretch' && (['warmup', 'cooldown'] as const).map(ph => (
        <VStack key={ph} gap={3}>
          <Heading level={3}>{ph === 'warmup' ? 'Warm-ups (moving)' : 'Cool-downs (held)'}</Heading>
          {STRETCHES.filter(x => x.phase === ph).map(x => <StretchCard key={x.id} st={x} interactive={false} />)}
        </VStack>
      ))}

      {tab === 'cardio' && CARDIO.map(c => (
        <Panel key={c.id} tag="CARDIO">
          <Heading level={3}>{c.icon} {c.name}</Heading>
          <MuscleTokens muscles={c.muscles} />
          <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold" color="accent">▸ Details</Text>}>
            <VStack gap={3}>
              <Detail item={c} equip={s.equip} />
              <Text><b>Steady:</b> {c.plans.steady}</Text>
              <Text><b>Intervals:</b> {c.plans.intervals}</Text>
            </VStack>
          </Collapsible>
        </Panel>
      ))}

      {tab in DAYS && tab !== 'cardio' && EXERCISES.filter(e => e.day === tab).map(e => <ExerciseInfo key={e.id} ex={e} onChart={onChart} />)}
    </VStack>
  );
}
