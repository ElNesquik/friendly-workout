import {useRef, useState} from 'react';
import {Collapsible} from '@astryxdesign/core/Collapsible';
import {Grid} from '@astryxdesign/core/Grid';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Selector} from '@astryxdesign/core/Selector';
import {Table} from '@astryxdesign/core/Table';
import {Text} from '@astryxdesign/core/Text';
import {VStack} from '@astryxdesign/core/VStack';
import {DAYS, EXERCISES} from '../data';
import {exById, metricsFor, series} from '../game';
import {update, useStore} from '../store';
import {Panel} from './Panel';

const niceStep = (x: number) => { const e = 10 ** Math.floor(Math.log10(x)), f = x / e; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * e; };
const fmt = (v: number) => v.toLocaleString();
const shortDate = (ts: number) => new Date(ts).toLocaleDateString(undefined, {month: 'short', day: 'numeric'});

/** Single-series line chart: one dot per workout, best dot labeled, crosshair + tooltip on hover/touch. */
function LineChart({pts, unit}: {pts: {ts: number; v: number}[]; unit: string}) {
  const [hover, setHover] = useState<number | null>(null);
  const ref = useRef<SVGSVGElement>(null);
  const W = 340, H = 180, L = 40, R = 14, T = 22, B = 24;
  const vs = pts.map(p => p.v);
  let lo = Math.min(...vs), hi = Math.max(...vs);
  if (lo === hi) { lo -= Math.max(1, lo * 0.1); hi += Math.max(1, hi * 0.1); }
  const step = niceStep((hi - lo) / 4);
  lo = Math.max(0, Math.floor(lo / step) * step); hi = Math.ceil(hi / step) * step;
  const ticks: number[] = []; for (let v = lo; v <= hi + step / 2; v += step) ticks.push(v);
  const x = (i: number) => (pts.length === 1 ? (L + W - R) / 2 : L + (i / (pts.length - 1)) * (W - L - R));
  const y = (v: number) => T + (1 - (v - lo) / (hi - lo)) * (H - T - B);
  const bestI = vs.lastIndexOf(Math.max(...vs)), bx = x(bestI);
  const anchor = bx > W - 50 ? 'end' : bx < L + 30 ? 'start' : 'middle';

  const pick = (clientX: number) => {
    const r = ref.current!.getBoundingClientRect(), vx = ((clientX - r.left) / r.width) * W;
    let i = 0; pts.forEach((_, k) => { if (Math.abs(x(k) - vx) < Math.abs(x(i) - vx)) i = k; });
    setHover(i);
  };
  const tipLeft = hover == null ? 0 : Math.min(Math.max((x(hover) / W) * 100, 15), 85);

  return (
    <div className="chart">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Progress chart, ${pts.length} workouts, best ${fmt(vs[bestI])} ${unit}`}
        onPointerMove={e => pick(e.clientX)} onPointerDown={e => pick(e.clientX)} onPointerLeave={() => setHover(null)}>
        {ticks.map(v => (
          <g key={v}>
            <line className="grid" x1={L} x2={W - R} y1={y(v)} y2={y(v)} />
            <text className="axis" x={L - 6} y={y(v) + 3.5} textAnchor="end">{fmt(v)}</text>
          </g>
        ))}
        <text className="axis" x={x(0)} y={H - 6} textAnchor={pts.length === 1 ? 'middle' : 'start'}>{shortDate(pts[0].ts)}</text>
        {pts.length > 1 && <text className="axis" x={x(pts.length - 1)} y={H - 6} textAnchor="end">{shortDate(pts.at(-1)!.ts)}</text>}
        {hover != null && <line className="xhair" x1={x(hover)} x2={x(hover)} y1={T - 6} y2={H - B} />}
        {pts.length > 1 && <polyline className="line" points={pts.map((p, i) => `${x(i)},${y(p.v)}`).join(' ')} />}
        {pts.map((p, i) => <circle key={i} className={`pt ${i === bestI ? 'best' : ''} ${i === hover ? 'on' : ''}`} cx={x(i)} cy={y(p.v)} r={i === hover ? 6 : i === bestI ? 5 : 4} />)}
        <text className="bestlbl" x={bx} y={y(vs[bestI]) - 10} textAnchor={anchor}>BEST {fmt(vs[bestI])}</text>
      </svg>
      {hover != null && (
        <div className="tip" style={{left: `${tipLeft}%`, top: `${(y(pts[hover].v) / H) * 100}%`}}>
          <b>{fmt(pts[hover].v)} {unit}</b>
          <span>{new Date(pts[hover].ts).toLocaleDateString(undefined, {weekday: 'short', month: 'short', day: 'numeric'})}</span>
        </div>
      )}
    </div>
  );
}

export function ProgressPanel() {
  const s = useStore();
  const have = EXERCISES.filter(e => s.logs.some(l => l.entries[e.id]));
  if (!have.length) return <Panel tag="TELEMETRY // PROGRESS"><Text color="secondary">Finish a workout and your progress charts will show up here.</Text></Panel>;
  const ex = exById[have.some(e => e.id === s.chartEx) ? s.chartEx! : have[0].id];
  const M = metricsFor(ex), mk = M[s.chartMetric] ? s.chartMetric : Object.keys(M)[0], m = M[mk];
  const pts = series(s, ex.id).map(p => ({ts: p.ts, v: p[mk]}));
  const first = pts[0].v, last = pts.at(-1)!.v, best = Math.max(...pts.map(p => p.v)), diff = last - first;
  const pct = first ? Math.round((diff / first) * 100) : 0;
  const tile = (label: string, value: string, sub: string, up = false) => (
    <VStack gap={0.5} className="tile">
      <Text type="supporting">{label}</Text>
      <Text weight="bold" className={`readout big ${up ? 'up' : ''}`} hasTabularNumbers>{value}</Text>
      <Text type="supporting">{sub}</Text>
    </VStack>
  );
  return (
    <Panel tag="TELEMETRY // PROGRESS">
      <Selector label="Exercise" isLabelHidden width="100%" value={ex.id} hasSearch
        onChange={v => update(d => { d.chartEx = v; })}
        options={have.map(e => ({value: e.id, label: `${DAYS[e.day].icon} ${e.name}`}))} />
      <SegmentedControl label="What to chart" value={mk} onChange={v => update(d => { d.chartMetric = v; })} layout="fill" size="sm">
        {Object.entries(M).map(([k, o]) => <SegmentedControlItem key={k} value={k} label={o.label} />)}
      </SegmentedControl>
      <Grid columns={3} gap={2}>
        {tile('Latest', fmt(last), m.unit)}
        {tile('Best', fmt(best), m.unit)}
        {tile('Since start', `${diff > 0 ? '▲ +' : diff < 0 ? '▼ ' : ''}${fmt(diff)}`, pct ? `${pct > 0 ? '+' : ''}${pct}%` : m.unit, diff > 0)}
      </Grid>
      <Text type="supporting">{m.label} ({m.unit}) · each dot is one workout</Text>
      <LineChart pts={pts} unit={m.unit} />
      {pts.length < 2 && <Text type="supporting">Log this exercise again to see your trend line.</Text>}
      <Text type="supporting">{m.help}</Text>
      <Collapsible defaultIsOpen={false} trigger={<Text weight="semibold" color="accent">▸ Data table</Text>}>
        <Table density="compact" data={pts.slice().reverse().map((p, i) => ({id: i, date: new Date(p.ts).toLocaleDateString(), value: fmt(p.v)}))}
          idKey="id" columns={[{key: 'date', header: 'Date'}, {key: 'value', header: `${m.label} (${m.unit})`}]} />
      </Collapsible>
    </Panel>
  );
}
