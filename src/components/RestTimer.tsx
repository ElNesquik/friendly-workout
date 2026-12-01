import {useEffect, useRef, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {HStack} from '@astryxdesign/core/HStack';
import {StackItem} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {clock} from '../game';

/** Arc gauge with tick marks (cockpit-monitor style). frac = 0..1 remaining. */
function ArcGauge({frac}: {frac: number}) {
  const R = 30, cx = 36, cy = 36, start = 135, sweep = 270; // degrees, gap at the bottom
  const pt = (deg: number, r = R) => {
    const a = (deg * Math.PI) / 180;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = pt(from), [x2, y2] = pt(to);
    return `M ${x1} ${y1} A ${R} ${R} 0 ${to - from > 180 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  const ticks = Array.from({length: 19}, (_, i) => start + (sweep * i) / 18);
  return (
    <svg viewBox="0 0 72 72" className="gauge" aria-hidden>
      {ticks.map((d, i) => {
        const [x1, y1] = pt(d, R + 4), [x2, y2] = pt(d, R + (i % 3 === 0 ? 8 : 6));
        return <line key={i} className="gauge-tick" x1={x1} y1={y1} x2={x2} y2={y2} />;
      })}
      <path className="gauge-track" d={arc(start, start + sweep)} />
      {frac > 0.001 && <path className="gauge-fill" d={arc(start, start + sweep * frac)} />}
    </svg>
  );
}

/** Floating cooldown readout. Vibrates when rest is over, then hides itself. */
export function RestTimer({end, total, onClose}: {end: number; total: number; onClose: () => void}) {
  const [now, setNow] = useState(Date.now());
  const left = Math.max(0, Math.ceil((end - now) / 1000));
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, [end]);
  useEffect(() => {
    if (left > 0) return;
    navigator.vibrate?.([200, 100, 200]);
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [left === 0]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <HStack gap={3} vAlign="center" className="resttimer" role="timer" aria-label={left ? `Rest: ${left} seconds left` : 'Rest over'}>
      <ArcGauge frac={(end - now) / (total * 1000)} />
      <StackItem size="fill">
        <VStack gap={0}>
          <Text type="label" color="secondary">{left ? 'COOLDOWN // REST' : 'STATUS // READY'}</Text>
          <Text className="readout huge" hasTabularNumbers>{left ? clock(left) : 'GO'}</Text>
          <Text type="supporting" hasTabularNumbers>TOTAL_{clock(total)}</Text>
        </VStack>
      </StackItem>
      <Button size="sm" variant="secondary" label="Skip" onClick={onClose} />
    </HStack>
  );
}

// iPhone has no vibration API, so the EMOM timer beeps. Audio must be unlocked by a tap (call unlockAudio from the Start button).
let ac: AudioContext | undefined;
export const unlockAudio = () => { ac ??= new AudioContext(); void ac.resume(); };
function beep(freq: number, sec: number) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
  o.frequency.value = freq;
  g.gain.setValueAtTime(0.3, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + sec);
  o.connect(g).connect(ac.destination);
  o.start(t); o.stop(t + sec);
}

/** Every-minute-on-the-minute: work at the top of each minute, rest for whatever is left. */
export const emomAt = (elapsedMs: number) => ({
  round: Math.floor(elapsedMs / 60000) + 1,
  left: Math.ceil((60000 - (elapsedMs % 60000)) / 1000),
});

export function EmomTimer({start, onStop}: {start: number; onStop: () => void}) {
  const [now, setNow] = useState(Date.now());
  const el = Math.max(0, now - start), {round, left} = emomAt(el);
  const prev = useRef({round, left});
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 200);
    // keep the screen on so the beeps keep coming (iOS 16.4+, Android Chrome)
    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock?.request('screen').then(l => { lock = l; }).catch(() => {});
    return () => { clearInterval(t); void lock?.release(); };
  }, []);
  useEffect(() => {
    if (round !== prev.current.round) { beep(880, 0.5); navigator.vibrate?.(300); }
    else if (left <= 3 && left !== prev.current.left) beep(600, 0.12);
    prev.current = {round, left};
  }, [round, left]);
  return (
    <HStack gap={3} vAlign="center" className="resttimer" role="timer" aria-label={`EMOM round ${round}: ${left} seconds left in this minute`}>
      <ArcGauge frac={left / 60} />
      <StackItem size="fill">
        <VStack gap={0}>
          <Text type="label" color="secondary">{`EMOM // ROUND ${round}`}</Text>
          <Text className="readout huge" hasTabularNumbers>{clock(left)}</Text>
          <Text type="supporting" hasTabularNumbers>TOTAL_{clock(Math.floor(el / 1000))}</Text>
        </VStack>
      </StackItem>
      <Button size="sm" variant="secondary" label="Stop" onClick={onStop} />
    </HStack>
  );
}

// self-check of the minute math
console.assert(emomAt(0).round === 1 && emomAt(0).left === 60 && emomAt(59001).left === 1 && emomAt(60000).round === 2 && emomAt(60000).left === 60, 'emomAt');
