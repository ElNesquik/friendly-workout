import {useRef} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {HStack} from '@astryxdesign/core/HStack';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Table} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {HudTitle, Panel} from '../components/Panel';
import {ProgressPanel} from '../components/ProgressChart';
import {BADGES} from '../data';
import {cardioById, dayInfo, freshState, stats, today} from '../game';
import {replaceState, useStore} from '../store';
import type {State} from '../types';
import {PilotCard} from './Home';

function Stat({label, pts, k}: {label: string; pts: number; k: number}) {
  const lvl = 1 + Math.floor(Math.sqrt(pts / k)), lo = (lvl - 1) ** 2 * k, hi = lvl ** 2 * k;
  return (
    <VStack gap={1}>
      <HStack gap={2} hAlign="between"><Text weight="semibold">{label}</Text><Text className="readout" hasTabularNumbers>LV {lvl}</Text></HStack>
      <ProgressBar label={`${label} progress`} isLabelHidden value={pts - lo} max={hi - lo} />
    </VStack>
  );
}

export function Profile({toast}: {toast: (msg: string) => void}) {
  const s = useStore();
  const t = stats(s);
  const file = useRef<HTMLInputElement>(null);
  const history = s.logs.slice(-15).reverse().map((l, i) => ({
    id: i,
    date: new Date(l.ts).toLocaleDateString(undefined, {month: 'short', day: 'numeric'}),
    mission: `${dayInfo(l.day, s.customs).icon} ${l.type === 'cardio' ? cardioById[l.activity!]?.name : dayInfo(l.day, s.customs).name}`,
    done: l.type === 'cardio' ? `${l.minutes} min` : l.type === 'stretch' ? `${l.stretches?.length ?? 0} stretches` : `${Object.values(l.entries).flat().length} sets`,
    xp: `+${l.xp}`,
  }));

  const exportData = () => {
    const url = URL.createObjectURL(new Blob([JSON.stringify(s, null, 2)], {type: 'application/json'}));
    Object.assign(document.createElement('a'), {href: url, download: `friendly-workout-${today()}.json`}).click();
    URL.revokeObjectURL(url);
  };
  const importData = async (f: File) => {
    try { replaceState({...freshState(), ...(JSON.parse(await f.text()) as State)}); toast('Backup restored'); }
    catch { toast('That file is not a valid backup'); }
  };

  return (
    <VStack gap={4}>
      <PilotCard />
      <HudTitle>Unit stats</HudTitle>
      <Panel tag="SYSTEMS">
        <Stat label="🫸 Push Power" pts={t.push} k={6} />
        <Stat label="🪝 Pull Power" pts={t.pull} k={6} />
        <Stat label="🦵 Leg Power" pts={t.legs} k={6} />
        <Stat label="🛡️ Core Armor" pts={t.core} k={4} />
        <Stat label="❤️ Stamina" pts={t.cardio} k={30} />
        <Stat label="🧘 Mobility" pts={t.mobility} k={8} />
        <Text type="supporting" hasTabularNumbers>{t.workouts} workouts · {t.sets} sets · {t.cardio} cardio min · {t.mobility} stretches · {s.prCount} PRs</Text>
      </Panel>

      <HudTitle id="progress">Progress</HudTitle>
      <ProgressPanel />

      <HudTitle>Badges</HudTitle>
      <Grid columns={{minWidth: 100}} gap={2}>
        {BADGES.map(b => {
          const got = s.badges.includes(b.id);
          return (
            <VStack key={b.id} gap={0.5} hAlign="center" className={`badge ${got ? 'got' : ''}`}>
              <Text className="badge-icon" aria-hidden>{b.icon}</Text>
              <Text weight="semibold" justify="center">{b.name}</Text>
              <Text type="supporting" justify="center">{got ? b.desc : `🔒 ${b.desc}`}</Text>
            </VStack>
          );
        })}
      </Grid>

      <HudTitle>Mission log</HudTitle>
      {history.length
        ? <Table density="compact" data={history} idKey="id" columns={[
            {key: 'date', header: 'Date'}, {key: 'mission', header: 'Mission'}, {key: 'done', header: 'Done'}, {key: 'xp', header: 'XP'}]} />
        : <Text color="secondary">No missions yet.</Text>}

      <HudTitle>Data</HudTitle>
      <HStack gap={2} wrap="wrap">
        <Button label="Export backup" onClick={exportData} />
        <Button label="Import backup" onClick={() => file.current?.click()} />
        <Button variant="destructive" label="Reset everything" onClick={() => { if (confirm('Erase ALL progress, XP and history?')) replaceState(freshState()); }} />
      </HStack>
      <input ref={file} type="file" accept=".json,application/json" hidden onChange={e => { const f = e.target.files?.[0]; if (f) importData(f); e.target.value = ''; }} />
    </VStack>
  );
}
