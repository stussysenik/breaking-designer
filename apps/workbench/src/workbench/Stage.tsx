import { useState } from 'react';
import { Pressable, View, type LayoutChangeEvent } from 'react-native';
import Svg, { Circle, Line, Rect, Text as SvgText } from 'react-native-svg';
import { focusRing, readInteractionState, Text, useTheme } from '@move/design';
import {
  BONES,
  EDITABLE_JOINTS,
  FLOOR_Y,
  LIMITS,
  centerOfMass,
  contacts,
  jointPoints,
  violations,
  type JointId,
  type Pose,
} from './figure';

/** The viewBox is the stage's ground truth; the screen scales it, never rewrites it. */
const VIEW = { x: 80, y: 0, w: 240, h: 500 } as const;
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
  const grounded = contacts(points);
  const supportLabel =
    grounded.length === 2
      ? 'Support · both feet'
      : grounded.length === 1
        ? `Support · ${grounded[0] === 'L' ? 'left' : 'right'} foot`
        : 'Support · none';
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
    <View style={{ flex: 1, minHeight: 0 }}>
      <View style={{ flex: 1, minHeight: 0 }} onLayout={onLayout}>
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

        {/* Support: drawn only where a foot is actually on the floor. */}
        {grounded.length === 2 ? (
          <Line
            x1={points.ankleL.x}
            y1={FLOOR_Y - 2}
            x2={points.ankleR.x}
            y2={FLOOR_Y - 2}
            stroke={theme.colors.text}
            strokeWidth={3}
            strokeLinecap="butt"
          />
        ) : null}
        {grounded.map((side) => {
          const x = side === 'L' ? points.ankleL.x : points.ankleR.x;
          return (
            <Line
              key={side}
              x1={x - (grounded.length === 1 ? 12 : 0)}
              y1={FLOOR_Y - 2}
              x2={x + (grounded.length === 1 ? 12 : 0)}
              y2={FLOOR_Y - 2}
              stroke={theme.colors.text}
              strokeWidth={3}
            />
          );
        })}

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
        <Line x1={com.x - 6} y1={com.y} x2={com.x + 6} y2={com.y} stroke={theme.colors.textMuted} strokeWidth={1.2} />
        <Line x1={com.x} y1={com.y - 6} x2={com.x} y2={com.y + 6} stroke={theme.colors.textMuted} strokeWidth={1.2} />
        <Rect x={com.x + 7} y={com.y - 13} width={28} height={13} fill={theme.colors.canvas} />
        <SvgText x={com.x + 9} y={com.y - 3} fontSize={10} fill={theme.colors.textMuted}>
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

      <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.space[2], paddingTop: theme.space[1] }}>
        <Text variant="micro" tone="textSubtle" uppercase>
          COM · mass centroid
        </Text>
        <Text variant="micro" tone="textSubtle" uppercase>
          {supportLabel}
        </Text>
      </View>
    </View>
  );
}
