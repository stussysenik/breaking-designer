import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Text as SvgText } from 'react-native-svg';
import { focusRing, readInteractionState, Text, useTheme } from '@move/design';
import {
  BONES,
  EDITABLE_JOINTS,
  LIMITS,
  centerOfMass,
  jointPoints,
  violations,
  type JointId,
  type Pose,
} from './figure';

/** The viewBox is the stage's ground truth; the screen scales it, never rewrites it. */
const VIEW = { x: 80, y: 0, w: 240, h: 500 } as const;
const FLOOR_Y = 478;
const TARGET = 44;

export interface StageProps {
  readonly pose: Pose;
  readonly selected: JointId | null;
  readonly onSelect: (id: JointId) => void;
}

function formatAngle(value: number): string {
  const rounded = Math.round(value);
  return `${rounded > 0 ? '+' : ''}${rounded}°`;
}

export function Stage({ pose, selected, onSelect }: StageProps) {
  const theme = useTheme();
  const [box, setBox] = useState({ w: 0, h: 0 });

  const points = jointPoints(pose);
  const bad = violations(pose);
  const com = centerOfMass(points);
  const scale = Math.min(box.w / VIEW.w, box.h / VIEW.h, 1.5);
  const originX = (box.w - VIEW.w * scale) / 2;
  const originY = (box.h - VIEW.h * scale) / 2;

  const project = (x: number, y: number) => ({
    left: originX + (x - VIEW.x) * scale,
    top: originY + (y - VIEW.y) * scale,
  });

  const onLayout = (event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBox({ w: width, h: height });
  };

  const annotated = selected ? points[selected] : null;
  const selectedAt = selected ? project(annotated?.x ?? 0, annotated?.y ?? 0) : null;

  return (
    <View style={{ flex: 1 }} onLayout={onLayout}>
      <Svg
        width="100%"
        height="100%"
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        preserveAspectRatio="xMidYMid meet"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        <Line
          x1={VIEW.x + 10}
          y1={FLOOR_Y}
          x2={VIEW.x + VIEW.w - 10}
          y2={FLOOR_Y}
          stroke={theme.colors.border}
          strokeWidth={1}
        />

        {BONES.map(([a, b]) => (
          <Line
            key={`${a}-${b}`}
            x1={points[a].x}
            y1={points[a].y}
            x2={points[b].x}
            y2={points[b].y}
            stroke={theme.colors.text}
            strokeWidth={6}
            strokeLinecap="round"
          />
        ))}

        {/* Support: the segment between contacts, drawn where it actually acts. */}
        <Line
          x1={points.ankleL.x}
          y1={FLOOR_Y - 2}
          x2={points.ankleR.x}
          y2={FLOOR_Y - 2}
          stroke={theme.colors.text}
          strokeWidth={3}
          strokeLinecap="butt"
        />
        {[points.ankleL.x, points.ankleR.x].map((x) => (
          <Line
            key={x}
            x1={x}
            y1={FLOOR_Y - 7}
            x2={x}
            y2={FLOOR_Y + 3}
            stroke={theme.colors.text}
            strokeWidth={1}
          />
        ))}

        <Circle cx={points.head.x} cy={points.head.y} r={22} fill={theme.colors.canvas} stroke={theme.colors.text} strokeWidth={2} />

        {(['wristL', 'wristR', 'ankleL', 'ankleR'] as const).map((id) => (
          <Circle key={id} cx={points[id].x} cy={points[id].y} r={3.5} fill={theme.colors.text} />
        ))}

        {EDITABLE_JOINTS.map((id) => {
          const point = points[id];
          const over = bad.some((item) => item.id === id);
          const active = selected === id;
          const tone = active || over ? theme.colors.accent : theme.colors.text;
          return (
            <Circle
              key={id}
              cx={point.x}
              cy={point.y}
              r={active ? 8 : 5}
              fill={active ? theme.colors.accent : theme.colors.canvas}
              stroke={tone}
              strokeWidth={active ? 0 : 2}
            />
          );
        })}

        {/* Centre of mass: mass-weighted centroid, marked as a cross, not a dot. */}
        <Line x1={com.x - 6} y1={com.y} x2={com.x + 6} y2={com.y} stroke={theme.colors.textMuted} strokeWidth={1} />
        <Line x1={com.x} y1={com.y - 6} x2={com.x} y2={com.y + 6} stroke={theme.colors.textMuted} strokeWidth={1} />
        <SvgText x={com.x + 10} y={com.y + 3} fontSize={10} fill={theme.colors.textMuted}>
          COM
        </SvgText>
      </Svg>

      {EDITABLE_JOINTS.map((id) => {
        const point = project(points[id].x, points[id].y);
        const limit = LIMITS[id];
        const over = bad.find((item) => item.id === id);
        return (
          <Pressable
            key={id}
            accessibilityRole="button"
            accessibilityLabel={`${limit.label}, ${formatAngle(pose[id])}, range ${limit.min} to ${limit.max} degrees, ${limit.massKg} kilograms`}
            accessibilityState={{ selected: selected === id }}
            onPress={() => onSelect(id)}
            style={(state) => [
              {
                position: 'absolute',
                width: TARGET,
                height: TARGET,
                borderRadius: TARGET / 2,
                left: point.left - TARGET / 2,
                top: point.top - TARGET / 2,
                opacity: readInteractionState(state).hovered ? 0.72 : 1,
              },
              focusRing(theme, readInteractionState(state).focused),
            ]}
          />
        );
      })}

      {selected && selectedAt ? (
        <View
          pointerEvents="none"
          style={{
            position: 'absolute',
            ...(selectedAt.left < box.w / 2
              ? { right: box.w - selectedAt.left + 12 }
              : { left: selectedAt.left + 12 }),
            top: selectedAt.top - 28,
            paddingHorizontal: theme.space[1],
            backgroundColor: theme.colors.canvas,
          }}
        >
          <Text variant="label" tone={bad.some((i) => i.id === selected) ? 'accent' : 'text'} tabular>
            {formatAngle(pose[selected])}
          </Text>
        </View>
      ) : null}
    </View>
  );
}
