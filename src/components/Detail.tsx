import {Heading} from '@astryxdesign/core/Heading';
import {HStack} from '@astryxdesign/core/HStack';
import {Text} from '@astryxdesign/core/Text';
import {Token} from '@astryxdesign/core/Token';
import {VStack} from '@astryxdesign/core/VStack';
import {EQUIP, MUSCLES} from '../data';
import type {EquipId, Exercise, Muscles} from '../types';
import {BodyMap} from './BodyMap';

export function MuscleTokens({muscles}: {muscles: Muscles}) {
  return (
    <HStack gap={1} wrap="wrap">
      {muscles.primary.map(m => <Token key={m} label={MUSCLES[m]} size="sm" color="orange" />)}
      {muscles.secondary.map(m => <Token key={m} label={MUSCLES[m]} size="sm" color="gray" />)}
    </HStack>
  );
}

interface Teachable { muscles: Muscles; nurse: string; steps: string[]; mistakes: string[]; variants?: Exercise['variants'] }

/** How-to block shared by exercises, stretches and cardio. */
export function Detail({item, equip}: {item: Teachable; equip: EquipId}) {
  return (
    <VStack gap={3}>
      <VStack gap={1} className="mapwrap">
        <BodyMap muscles={item.muscles} />
        <HStack gap={4} hAlign="center">
          <Text type="supporting"><Text type="inherit" className="sw-pri">■</Text> MAIN</Text>
          <Text type="supporting"><Text type="inherit" className="sw-sec">■</Text> HELPING</Text>
        </HStack>
      </VStack>
      <VStack gap={1} className="callout">
        <Text type="label" color="accent">▸ ON SHIFT</Text>
        <Text>{item.nurse}</Text>
      </VStack>
      <Heading level={4} className="sub">How to do it</Heading>
      <VStack gap={2}>
        {item.steps.map((s, i) => (
          <HStack key={i} gap={2} vAlign="start">
            <Text className="readout step-num" hasTabularNumbers>{String(i + 1).padStart(2, '0')}</Text>
            <Text>{s}</Text>
          </HStack>
        ))}
      </VStack>
      <Heading level={4} className="sub">Avoid</Heading>
      <VStack gap={2}>
        {item.mistakes.map((s, i) => (
          <HStack key={i} gap={2} vAlign="start">
            <Text className="readout step-x" aria-hidden>✕</Text>
            <Text>{s}</Text>
          </HStack>
        ))}
      </VStack>
      {item.variants && (
        <>
          <Heading level={4} className="sub">Your equipment options</Heading>
          <VStack gap={2}>
            {(Object.keys(EQUIP) as EquipId[]).map(k => (
              <VStack key={k} gap={0.5} className={`variant ${k === equip ? 'variant-cur' : ''}`}>
                <Text type="supporting">{EQUIP[k].label}{k === equip ? ' · SELECTED' : ''}</Text>
                <Text weight="semibold">{item.variants![k].name}</Text>
                <Text type="supporting" color="primary">{item.variants![k].tip}</Text>
              </VStack>
            ))}
          </VStack>
        </>
      )}
    </VStack>
  );
}
