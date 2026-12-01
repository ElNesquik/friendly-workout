import {useEffect, useState} from 'react';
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
