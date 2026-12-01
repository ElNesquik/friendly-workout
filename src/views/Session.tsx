import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {ExerciseCard, StretchCard} from '../components/Cards';
import {HudTitle, Panel} from '../components/Panel';
import {GOALS, EQUIP} from '../data';
import {dayInfo, exById, stretchById, XP} from '../game';
import {useStore} from '../store';

function StretchList({ids}: {ids: string[]}) {
  return <VStack gap={3}>{ids.map(id => <StretchCard key={id} st={stretchById[id]} />)}</VStack>;
}

export function Session({onFinish, onDiscard, onRest, onChart, emomOn, onEmom}: {
  onFinish: () => void; onDiscard: () => void; onRest: (sec: number) => void; onChart: (id: string) => void;
  emomOn: boolean; onEmom: () => void;
}) {
  const s = useStore();
  const sess = s.session!;
  const d = dayInfo(sess.day, s.customs), rec = sess.day === 'stretch';
  const sets = Object.values(sess.entries).flat(), setsDone = sets.filter(x => x.done).length;
  const st = [...sess.warmup, ...sess.cooldown], stDone = st.filter(id => s.sdone[id]).length;
  return (
    <VStack gap={4}>
      <VStack gap={2} className="sesshead">
        <Panel tag={`MISSION ACTIVE // ${d.name.toUpperCase()}`} tone="accent">
          <HStack gap={2} hAlign="between" vAlign="center" wrap="wrap">
            <Text weight="semibold">{d.icon} {d.focus}</Text>
            {!rec && <Text type="supporting">{GOALS[s.goal].label} · {EQUIP[s.equip].label}</Text>}
          </HStack>
          <ProgressBar label="Mission progress" isLabelHidden value={setsDone + stDone} max={Math.max(1, sets.length + st.length)} />
          <Text type="supporting" hasTabularNumbers>
            {[sets.length ? `${setsDone}/${sets.length} sets` : '', `${stDone}/${st.length} stretches`, `+${sess.xp} XP`].filter(Boolean).join(' · ')}
          </Text>
        </Panel>
      </VStack>

      {sess.warmup.length > 0 && <><HudTitle>Warm-up</HudTitle>
        <Text type="supporting">Moving stretches, about 5 minutes. Gets your joints ready.</Text><StretchList ids={sess.warmup} /></>}

      {sets.length > 0 && <><HudTitle>Workout</HudTitle>
        <Button variant="secondary" width="100%" isDisabled={emomOn} onClick={onEmom}
          label={emomOn ? 'EMOM timer running' : 'Start EMOM timer (every minute on the minute)'} /></>}
      {Object.entries(sess.entries).map(([id, list]) => <ExerciseCard key={id} ex={exById[id]} sets={list} onRest={onRest} onChart={onChart} />)}

      {sess.cooldown.length > 0 && <><HudTitle>{rec ? 'Routine' : 'Cool-down'}</HudTitle>
        <Text type="supporting">Hold each stretch and breathe slowly. Mild pull, never pain.</Text><StretchList ids={sess.cooldown} /></>}

      <Button variant="primary" size="lg" width="100%" label={`Complete mission (+${rec ? XP.recovery : XP.finish} XP bonus)`} onClick={onFinish} />
      <Button variant="ghost" width="100%" label="Abort mission" onClick={onDiscard} />
    </VStack>
  );
}
