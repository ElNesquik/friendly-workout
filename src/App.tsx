import {useEffect, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Dialog, DialogHeader} from '@astryxdesign/core/Dialog';
import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {Tab, TabList} from '@astryxdesign/core/TabList';
import {Text} from '@astryxdesign/core/Text';
import {useToast} from '@astryxdesign/core/Toast';
import {VStack} from '@astryxdesign/core/VStack';
import {EmomTimer, RestTimer, unlockAudio} from './components/RestTimer';
import {dayInfo, finishSession, levelInfo, logCardio, startSession, title} from './game';
import {update, useStore} from './store';
import type {Result, SessionDay} from './types';
import {Builder} from './views/Builder';
import {Cardio} from './views/Cardio';
import {Home} from './views/Home';
import {Library} from './views/Library';
import {Profile} from './views/Profile';
import {Session} from './views/Session';

type View = 'home' | 'session' | 'cardio' | 'library' | 'profile' | 'builder';

export default function App() {
  const s = useStore();
  const [view, setView] = useState<View>(s.session ? 'session' : 'home');
  const [rest, setRest] = useState<{end: number; total: number} | null>(null);
  const [emom, setEmom] = useState<number | null>(null); // start time while the EMOM timer runs
  const [result, setResult] = useState<Result | null>(null);
  const [editId, setEditId] = useState<string | null>(null); // custom workout open in the builder (null = new)
  const showToast = useToast();
  const toast = (body: string) => showToast({body, uniqueID: body});

  // Each screen change is a history entry, so the back arrow, Android's back button and swipe-back all return to the previous screen.
  const go = (v: View) => { if (v !== view) history.pushState({v}, ''); setView(v); window.scrollTo(0, 0); };
  const back = () => (history.state?.v ? history.back() : go('home'));
  useEffect(() => {
    const onPop = (e: PopStateEvent) => { setView((e.state?.v as View) ?? 'home'); window.scrollTo(0, 0); };
    addEventListener('popstate', onPop);
    return () => removeEventListener('popstate', onPop);
  }, []);
  const start = (day: SessionDay) => {
    if (day === 'cardio') { update(d => { d.cardioPick = null; d.sdone = {}; }); return go('cardio'); }
    if (s.session && s.session.day !== day && !confirm(`Abort your unfinished ${dayInfo(s.session.day, s.customs).name} mission?`)) return;
    if (!s.session || s.session.day !== day) update(d => startSession(d, day));
    go('session');
  };
  const done = (r: Result | string) => {
    if (typeof r === 'string') return toast(r);
    setRest(null); setEmom(null); setResult(r); go('profile');
  };
  const chart = (id: string) => {
    update(d => { d.chartEx = id; });
    go('profile');
    requestAnimationFrame(() => document.getElementById('progress')?.scrollIntoView());
  };
  const build = (id: string | null) => { setEditId(id); go('builder'); };
  const tab = view === 'session' || view === 'cardio' || view === 'builder' ? 'home' : view;
  const L = levelInfo(s.xp);

  return (
    <VStack gap={0} className="app">
      <HStack gap={2} vAlign="center" hAlign="between" className="topbar">
        <HStack gap={2} vAlign="center">
          {view === 'home'
            ? <Text className="logo" aria-hidden>◆</Text>
            : <Button variant="ghost" isIconOnly label="Back" className="backbtn" onClick={back}
                icon={<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg>} />}
          <Heading level={1} className="brand">Friendly Workout</Heading>
        </HStack>
        <Text type="supporting" className="readout topstat" hasTabularNumbers>
          PILOT_LV {String(L.lvl).padStart(2, '0')} // STREAK {String(s.streak).padStart(2, '0')}
        </Text>
      </HStack>
      <VStack gap={0} className="hazard" aria-hidden />

      <VStack gap={4} className="page">
        {view === 'home' && <Home onStart={start} onResume={() => go('session')} onBuild={build} />}
        {view === 'builder' && <Builder key={editId ?? 'new'} id={editId} onDone={back} />}
        {view === 'session' && s.session && (
          <Session onRest={sec => { if (!emom) setRest({end: Date.now() + sec * 1000, total: sec}); }} onChart={chart}
            emomOn={!!emom} onEmom={() => { unlockAudio(); setRest(null); setEmom(Date.now()); }}
            onFinish={() => done(update(finishSession))}
            onDiscard={() => { if (confirm('Abort this mission? No XP will be saved.')) { update(d => { d.session = null; d.sdone = {}; }); setRest(null); setEmom(null); go('home'); } }} />
        )}
        {view === 'session' && !s.session && <Home onStart={start} onResume={() => go('session')} onBuild={build} />}
        {view === 'cardio' && <Cardio onBack={() => go('home')} onLog={min => done(update(d => logCardio(d, min)))} />}
        {view === 'library' && <Library onChart={chart} />}
        {view === 'profile' && <Profile toast={toast} />}
      </VStack>

      {rest && <RestTimer key={rest.end} end={rest.end} total={rest.total} onClose={() => setRest(null)} />}
      {emom && <EmomTimer start={emom} onStop={() => setEmom(null)} />}

      <VStack gap={0} className="dock">
        <TabList value={tab} onChange={v => go(v as View)} layout="fill" size="lg">
          <Tab value="home" label="Train" />
          <Tab value="library" label="Database" />
          <Tab value="profile" label="Pilot" />
        </TabList>
      </VStack>

      <Dialog isOpen={!!result} onOpenChange={o => { if (!o) setResult(null); }} width={380}>
        {result && (
          <VStack gap={3} padding={4} hAlign="center">
            <DialogHeader title="MISSION COMPLETE" onOpenChange={o => { if (!o) setResult(null); }} />
            <Text weight="bold" className="readout bigxp" hasTabularNumbers>+{result.xp} XP</Text>
            <VStack gap={1} hAlign="center">
              {result.lines.map(l => <Text key={l} type="supporting" justify="center">{l}</Text>)}
            </VStack>
            {result.badges.map(b => (
              <VStack key={b.id} gap={0.5} hAlign="center" className="badge got pop">
                <Text className="badge-icon" aria-hidden>{b.icon}</Text>
                <Text weight="semibold">Badge unlocked: {b.name}</Text>
                <Text type="supporting">{b.desc} · +30 XP</Text>
              </VStack>
            ))}
            {result.levelUp && (
              <VStack gap={0.5} hAlign="center" className="levelup">
                <Text weight="bold" className="readout">LEVEL UP → {result.levelUp}</Text>
                <Text type="supporting" color="primary">New rank: {title(result.levelUp)}</Text>
              </VStack>
            )}
            <Text type="supporting" justify="center">🔥 Streak: {result.streak} (up to 2 rest days between workouts keeps it alive)</Text>
            <Button variant="primary" width="100%" label="Acknowledged" onClick={() => setResult(null)} />
          </VStack>
        )}
      </Dialog>
    </VStack>
  );
}
