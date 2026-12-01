import type {MuscleId, Muscles} from '../types';

/** Front + back silhouette with the worked muscles lit up. */
export function BodyMap({muscles}: {muscles: Muscles}) {
  const c = (m: MuscleId) => (muscles.primary.includes(m) ? 'bm-pri' : muscles.secondary.includes(m) ? 'bm-sec' : 'bm-off');
  const pair = (m: MuscleId, cx: number, mid: number, cy: number, rx: number, ry: number) => (
    <>
      <ellipse className={c(m)} cx={cx} cy={cy} rx={rx} ry={ry} />
      <ellipse className={c(m)} cx={2 * mid - cx} cy={cy} rx={rx} ry={ry} />
    </>
  );
  const base = (cx: number) => (
    <>
      <circle className="bm-base" cx={cx} cy={12} r={8} />
      <rect className="bm-base" x={cx - 3} y={19} width={6} height={6} />
      <ellipse className="bm-base" cx={cx} cy={82} rx={12} ry={6} />
    </>
  );
  return (
    <svg viewBox="0 0 200 170" className="bodymap" role="img"
      aria-label={`Muscles worked. Main: ${muscles.primary.join(', ')}. Helping: ${muscles.secondary.join(', ') || 'none'}.`}>
      {base(50)}
      {pair('sideDelts', 31, 50, 33, 4, 6)}{pair('frontDelts', 37, 50, 35, 5, 6)}{pair('chest', 44, 50, 41, 7, 6)}
      {pair('biceps', 31, 50, 50, 4, 9)}{pair('forearms', 28, 50, 70, 3.5, 10)}
      <rect className={c('abs')} x={44} y={48} width={12} height={28} rx={3} />
      {pair('obliques', 39, 50, 62, 3, 10)}{pair('quads', 44, 50, 102, 6, 17)}{pair('calves', 44, 50, 136, 4, 12)}
      {base(150)}
      {pair('upperBack', 143, 150, 43, 5, 5)}
      <polygon className={c('traps')} points="150,20 163,31 150,46 137,31" />
      {pair('sideDelts', 129, 150, 33, 4, 6)}{pair('rearDelts', 136, 150, 36, 5, 5.5)}
      <polygon className={c('lats')} points="139,47 146,49 146,68 140,64 136,52" />
      <polygon className={c('lats')} points="161,47 154,49 154,68 160,64 164,52" />
      {pair('triceps', 131, 150, 50, 4, 9)}{pair('forearms', 128, 150, 70, 3.5, 10)}
      <rect className={c('lowerBack')} x={146} y={56} width={8} height={20} rx={3} />
      {pair('glutes', 144, 150, 84, 7, 8)}{pair('hamstrings', 144, 150, 106, 5.5, 15)}{pair('calves', 144, 150, 136, 4.5, 12)}
      <text x={50} y={164}>FRONT_VIEW</text><text x={150} y={164}>REAR_VIEW</text>
      {/* scan targeting markers */}
      {[[22, 30], [78, 30], [122, 30], [178, 30], [22, 120], [78, 120], [122, 120], [178, 120]].map(([x, y]) => (
        <g key={`${x}-${y}`} className="bm-target">
          <circle cx={x} cy={y} r={4} />
          <line x1={x - 7} y1={y} x2={x + 7} y2={y} />
          <line x1={x} y1={y - 7} x2={x} y2={y + 7} />
        </g>
      ))}
    </svg>
  );
}
