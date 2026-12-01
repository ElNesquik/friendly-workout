import {useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {NumberInput} from '@astryxdesign/core/NumberInput';
import {StackItem} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {StretchCard} from '../components/Cards';
import {Detail, MuscleTokens} from '../components/Detail';
import {HudTitle, Panel} from '../components/Panel';
import {CARDIO, MUSCLES} from '../data';
import {cardioById, stretchById, stretchesFor, XP} from '../game';
import {update, useStore} from '../store';

export function Cardio({onLog, onBack}: {onLog: (minutes: number) => void; onBack: () => void}) {
  const s = useStore();
  const [min, setMin] = useState<number | null>(null);
  if (!s.cardioPick) {
    return (
      <VStack gap={4}>
        <HudTitle>Cardio: pick one</HudTitle>
        <Grid columns={2} gap={2}>
          {CARDIO.map(c => (
            <ClickableCard key={c.id} label={`Choose ${c.name}`} padding={3} onClick={() => update(d => { d.cardioPick = c.id; d.sdone = {}; })}>
              <VStack gap={1} className="mission">
                <Text className="mission-icon" aria-hidden>{c.icon}</Text>
                <Heading level={4}>{c.name}</Heading>
                <Text type="supporting">{c.muscles.primary.map(m => MUSCLES[m]).join(' · ')}</Text>
              </VStack>
            </ClickableCard>
          ))}
        </Grid>
        <Button variant="ghost" width="100%" label="Back" onClick={onBack} />
      </VStack>
    );
  }
  const c = cardioById[s.cardioPick];
  return (
    <VStack gap={4}>
      <HudTitle>Warm-up</HudTitle>
      {stretchesFor('cardio', 'warmup').map(id => <StretchCard key={id} st={stretchById[id]} />)}
      <HudTitle>Cardio</HudTitle>
      <Panel tag={`CARDIO // ${c.name.toUpperCase()}`} tone="accent">
        <Heading level={3}>{c.icon} {c.name}</Heading>
        <MuscleTokens muscles={c.muscles} />
        <Detail item={c} equip={s.equip} />
        <Heading level={4} className="sub">Pick a plan</Heading>
        <VStack gap={1} className="variant"><Text type="supporting">Steady (Zone 2)</Text><Text>{c.plans.steady}</Text></VStack>
        <VStack gap={1} className="variant"><Text type="supporting">Intervals</Text><Text>{c.plans.intervals}</Text></VStack>
        <Text type="supporting">📍 {c.equip}. Zone 2 means you can talk in full sentences but wouldn't want to sing.</Text>
        <HStack gap={2} vAlign="end">
          <StackItem size="fill">
            <NumberInput label="Minutes" value={min} onChange={setMin} units="min" min={1} isIntegerOnly width="100%" isWheelEnabled={false} />
          </StackItem>
          <Button variant="primary" label={`Log it (+${XP.cardioPerMin} XP/min)`} isDisabled={!min}
            onClick={() => { if (min) onLog(min); }} />
        </HStack>
      </Panel>
      <HudTitle>Cool-down</HudTitle>
      <Text type="supporting">Do these after, then hit Log it above. Checked stretches earn XP too.</Text>
      {stretchesFor('cardio', 'cooldown').map(id => <StretchCard key={id} st={stretchById[id]} />)}
      <Button variant="ghost" width="100%" label="Choose a different cardio" onClick={() => update(d => { d.cardioPick = null; d.sdone = {}; })} />
    </VStack>
  );
}
