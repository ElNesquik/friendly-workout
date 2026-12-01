import type {ReactNode} from 'react';
import {Heading} from '@astryxdesign/core/Heading';
import {VStack} from '@astryxdesign/core/VStack';

/** "Training goal // Home" -> "TRAINING_GOAL // HOME": the monitor-label style from the UI references. */
export const hudLabel = (s: string) => s.split(' // ').map(p => p.trim().toUpperCase().replace(/[\s-]+/g, '_')).join(' // ');

/** Wireframe monitor panel: thin frame, corner brackets, tick ruler, HUD tag. tone tints the tag + brackets. */
export function Panel({tag, tone, done, children}: {tag?: string; tone?: 'accent' | 'warn' | 'cool'; done?: boolean; children: ReactNode}) {
  return (
    <VStack gap={3} className={['plate', tone && `plate-${tone}`, done && 'plate-done'].filter(Boolean).join(' ')}>
      {tag && <Heading level={6} className="plate-tag">{hudLabel(tag)}</Heading>}
      {children}
    </VStack>
  );
}

/** Section heading: "// SELECT_MISSION ———". */
export function HudTitle({children, id}: {children: string; id?: string}) {
  return <Heading level={2} className="hud-title" id={id}>{hudLabel(children)}</Heading>;
}
