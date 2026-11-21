/**
 * Staging route for the 3D rig port — the live proof of docs/mocks/2026-11-21-rig3d.
 * Owns only UI state; all rig math lives in rig3d.ts / rigFixtures.ts.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Box, Button, Hairline, Text, useTheme } from '@move/design';
import {
  BONE,
  JOINTS3,
  bodyMass,
  centerOfMass,
  dragJoint,
  staticBalance,
  vadd,
  vec,
  type JointId3,
  type Pose3,
  type Vec3,
} from '../src/workbench/rig3d';
import {
  BODY_PRESETS,
  MOVE_NAMES,
  applyBody,
  makePose,
  rigScaleFor,
  sampleWorld,
  WORLD_TRACK,
  type BodyName,
} from '../src/workbench/rigFixtures';
import { Viewport3, type Viewport3Handle } from '../src/workbench/Viewport3';

declare global {
  interface Window {
    __rig3d?: {
      joints: number;
      sceneChildren: number;
      pose: Pose3;
      selected: JointId3 | null;
      current: string;
      body: BodyName;
      height: number;
      support: string;
      holds: boolean;
      com: Vec3;
      playhead: number;
      source: string;
      limited: boolean;
      showTrail: boolean;
      showGhosts: boolean;
      screenPos: (joint: JointId3) => { x: number; y: number } | null;
      sceneCount: () => number;
    };
  }
}

type Source = 'author' | 'video';
const BODY_NAMES = BODY_PRESETS.map((b) => b.name) as readonly BodyName[];
const pad = (v: number) => String(v).padStart(2, '0');
const f2 = (v: number) => v.toFixed(2);

function Cap({ children }: { readonly children: string }) {
  const theme = useTheme();
  return (
    <Text variant="micro" tone="textSubtle" uppercase style={{ paddingVertical: theme.space[2] }}>
      {children}
    </Text>
  );
}

function Row({ k, v, tone = 'text' }: { readonly k: string; readonly v: string; readonly tone?: 'text' | 'accent' | 'textMuted' }) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: theme.space[2], paddingVertical: theme.space[1] }}>
      <Text variant="caption" tone="textSubtle">{k}</Text>
      <Text variant="caption" tone={tone} tabular>{v}</Text>
    </View>
  );
}

function Seg<T extends string>({
  values,
  value,
  onChange,
}: {
  readonly values: readonly T[];
  readonly value: T;
  readonly onChange: (next: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: theme.space[1], flexWrap: 'wrap' }}>
      {values.map((item) => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          onPress={() => onChange(item)}
          style={{
            borderWidth: theme.layout.hairline,
            borderColor: item === value ? theme.colors.accent : theme.colors.border,
            borderRadius: theme.radii.xs,
            paddingHorizontal: theme.space[2],
            paddingVertical: theme.space[1],
          }}
        >
          <Text variant="micro" tone={item === value ? 'accent' : 'textMuted'} uppercase>{item}</Text>
        </Pressable>
      ))}
    </View>
  );
}

function Toggle({
  label,
  value,
  onChange,
}: {
  readonly label: string;
  readonly value: boolean;
  readonly onChange: (next: boolean) => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space[2], paddingVertical: theme.space[1] }}
    >
      <View style={{ width: 12, height: 12, borderWidth: theme.layout.hairline, borderColor: theme.colors.borderStrong, alignItems: 'center', justifyContent: 'center' }}>
        {value ? <View style={{ width: 6, height: 6, backgroundColor: theme.colors.accent }} /> : null}
      </View>
      <Text variant="caption" tone="textMuted">{label}</Text>
    </Pressable>
  );
}

export default function Rig3dStage() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const wide = width >= 1024;

  const viewportRef = useRef<Viewport3Handle>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [pose, setPose] = useState<Pose3>(() => makePose('Handstand'));
  const [current, setCurrent] = useState('Handstand');
  const [selected, setSelected] = useState<JointId3 | null>(null);
  const [body, setBody] = useState<BodyName>('Athletic');
  const [height, setHeight] = useState(1);
  const [source, setSource] = useState<Source>('author');
  const [playhead, setPlayhead] = useState(0.42);
  const [playing, setPlaying] = useState(false);
  const [showSpine, setShowSpine] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [showGhosts, setShowGhosts] = useState(false);
  const [limited, setLimited] = useState(false);
  const [trackWidth, setTrackWidth] = useState(600);

  const scale = useMemo(() => rigScaleFor(body, height), [body, height]);
  const balance = useMemo(() => staticBalance(pose, scale), [pose, scale]);
  const com = useMemo(() => centerOfMass(pose, scale), [pose, scale]);
  const selectedBone = selected ? BONE[selected] : null;

  const onPose = useCallback((next: Pose3, hitLimit: boolean) => {
    setPose(next);
    setLimited(hitLimit);
  }, []);
  const onSelect = useCallback((id: JointId3) => setSelected(id), []);

  const chooseBody = useCallback(
    (next: BodyName) => {
      setPose((p) => applyBody(p, next, height));
      setBody(next);
    },
    [height],
  );
  const chooseHeight = useCallback(
    (next: number) => {
      const clamped = Math.max(0.85, Math.min(1.15, next));
      setPose((p) => applyBody(p, body, clamped));
      setHeight(clamped);
    },
    [body],
  );
  const chooseMove = useCallback(
    (name: string) => {
      setPose(applyBody(makePose(name), body, height));
      setCurrent(name);
      setSelected(null);
      setLimited(false);
      setSource('author');
      setPlaying(false);
    },
    [body, height],
  );

  const nudge = useCallback(
    (joint: JointId3, delta: Vec3) => {
      setPose((p) => dragJoint(p, joint, vadd(p[joint], delta), scale).pose);
    },
    [scale],
  );

  const firstEdit = useCallback(
    (kind: 'hand' | 'spine' | 'video') => {
      if (kind === 'video') {
        setSource('video');
        setPlayhead(0);
        setPlaying(true);
        return;
      }
      const joint: JointId3 = kind === 'hand' ? 'handR' : 'spineU';
      const delta = kind === 'hand' ? vec(0.14, 0.18, 0.08) : vec(0.12, -0.06, 0.1);
      setSelected(joint);
      setPose((p) => dragJoint(p, joint, vadd(p[joint], delta), scale).pose);
    },
    [scale],
  );

  // Playback advances the playhead; the video source re-samples the world clip.
  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      // The first rAF timestamp can precede performance.now(); never step backwards.
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000));
      last = now;
      setPlayhead((p) => (p + dt / 4) % 1);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  useEffect(() => {
    if (source === 'video') setPose(sampleWorld(playhead));
  }, [source, playhead]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === ' ') {
        e.preventDefault();
        setPlaying((p) => !p);
        return;
      }
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        chooseBody(BODY_NAMES[Number(e.key) - 1]!);
        return;
      }
      if (!selected) return;
      const s = 0.04;
      const delta =
        e.key === 'ArrowLeft' ? vec(-s, 0, 0)
        : e.key === 'ArrowRight' ? vec(s, 0, 0)
        : e.key === 'ArrowUp' ? vec(0, s, 0)
        : e.key === 'ArrowDown' ? vec(0, -s, 0)
        : null;
      if (delta) {
        e.preventDefault();
        nudge(selected, delta);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected, chooseBody, nudge]);

  useEffect(() => {
    window.__rig3d = {
      joints: JOINTS3.length,
      sceneChildren: viewportRef.current?.sceneChildren() ?? 0,
      pose,
      selected,
      current,
      body,
      height,
      support: balance.support,
      holds: balance.holds,
      com,
      playhead,
      source,
      limited,
      showTrail,
      showGhosts,
      screenPos: (joint) => viewportRef.current?.screenPos(joint) ?? null,
      sceneCount: () => viewportRef.current?.sceneChildren() ?? 0,
    };
  }, [pose, selected, current, body, height, balance, com, playhead, source, limited, showTrail, showGhosts]);

  const stage = (
    <View style={{ flex: 1, minHeight: 0, borderWidth: theme.layout.hairline, borderColor: theme.colors.border, borderRadius: theme.radii.xs, overflow: 'hidden' }}>
      <Viewport3
        ref={viewportRef}
        pose={pose}
        scale={scale}
        selected={selected}
        track={WORLD_TRACK}
        showSpine={showSpine}
        showTrail={showTrail}
        showGhosts={showGhosts}
        onSelect={onSelect}
        onPose={onPose}
      />
      <View style={{ position: 'absolute', left: theme.space[3], top: theme.space[2] }} pointerEvents="none">
        <Text variant="micro" tone="textSubtle" uppercase>Support</Text>
        <Text variant="title" style={{ color: '#d8dbdd' }}>{balance.support}</Text>
        <Text variant="caption" style={{ color: '#a8afb4' }} tabular>
          CoM {f2(com.x)} · {f2(com.z)}
        </Text>
      </View>
      {limited ? (
        <View style={{ position: 'absolute', left: 0, right: 0, top: theme.space[2], alignItems: 'center' }} pointerEvents="none">
          <Text variant="micro" tone="accent" uppercase>vertebra past limit</Text>
        </View>
      ) : null}
      <View style={{ position: 'absolute', left: theme.space[3], bottom: theme.space[2] }} pointerEvents="none">
        <Text variant="micro" uppercase style={{ color: '#8d959b' }}>procedural fixture · not mocap</Text>
      </View>
      <View style={{ position: 'absolute', right: theme.space[3], bottom: theme.space[2] }} pointerEvents="none">
        <Text variant="micro" style={{ color: '#8d959b' }}>drag joint · space: orbit · wheel: zoom</Text>
        <Text variant="micro" style={{ color: '#8d959b' }}>arrows: nudge · space: play · 1/2/3: body</Text>
      </View>
    </View>
  );

  const left = (
    <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: theme.space[1] }}>
      <Cap>Body shape</Cap>
      <Seg values={BODY_NAMES} value={body} onChange={chooseBody} />
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: theme.space[2] }}>
        <Text variant="caption" tone="textSubtle">Height</Text>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: theme.space[2] }}>
          <Button label="−" variant="quiet" onPress={() => chooseHeight(height - 0.05)} />
          <Text variant="caption" tabular>{Math.round(height * 100)}%</Text>
          <Button label="+" variant="quiet" onPress={() => chooseHeight(height + 0.05)} />
        </View>
      </View>
      <Hairline />
      <Cap>Spine</Cap>
      <Toggle label="Vertebrae" value={showSpine} onChange={setShowSpine} />
      <Toggle label="Ghost poses" value={showGhosts} onChange={setShowGhosts} />
      <Toggle label="World trail" value={showTrail} onChange={setShowTrail} />
      <Hairline />
      <Cap>Motion source</Cap>
      <Seg values={['author', 'video'] as const} value={source} onChange={setSource} />
      <Text variant="micro" tone="textSubtle" style={{ paddingVertical: theme.space[1] }}>
        {source === 'video' ? 'Fixture sequence drives world coordinates' : 'Authored pose · no estimator'}
      </Text>
      <Hairline />
      <Cap>Moves</Cap>
      {MOVE_NAMES.map((name, i) => (
        <Pressable key={name} onPress={() => chooseMove(name)} style={{ paddingVertical: theme.space[1] }}>
          <Text variant="caption" tone={name === current ? 'accent' : 'textMuted'}>
            {name} <Text variant="micro" tone="textSubtle">{pad(i + 1)}</Text>
          </Text>
        </Pressable>
      ))}
      <Hairline />
      <Cap>First edit</Cap>
      <Button label="Drag the right hand" variant="outline" onPress={() => firstEdit('hand')} />
      <Button label="Bend the upper spine" variant="outline" onPress={() => firstEdit('spine')} />
      <Button label="Derive from video" variant="outline" onPress={() => firstEdit('video')} />
    </ScrollView>
  );

  const inspector = (
    <ScrollView showsVerticalScrollIndicator={false} style={{ flex: 1 }} contentContainerStyle={{ gap: theme.space[1] }}>
      <Cap>Inspector</Cap>
      <Row k="Selected" v={selected ?? '—'} tone="accent" />
      <Row k="World xyz" v={selected ? `${f2(pose[selected].x)} ${f2(pose[selected].y)} ${f2(pose[selected].z)}` : '—'} />
      <Row k="Segment" v={selectedBone?.parent ? `${bodyMass(selectedBone, scale).toFixed(1)} kg` : 'root'} />
      <Row k="Mass" v={selectedBone ? `${bodyMass(selectedBone, scale).toFixed(1)} kg` : '—'} />
      <Row k="Support" v={balance.support} />
      <Row k="Stability" v={balance.holds ? 'holds' : 'slips'} tone={balance.holds ? 'text' : 'accent'} />
      <Row k="Body" v={`${body} · ${Math.round(height * 100)}%`} />
      <Hairline />
      <Cap>Joints & vertebrae</Cap>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: theme.space[1] }}>
        {JOINTS3.map((n) => (
          <Pressable
            key={n}
            accessibilityRole="button"
            accessibilityState={{ selected: n === selected }}
            onPress={() => setSelected(n)}
            style={{
              borderWidth: theme.layout.hairline,
              borderColor: n === selected ? theme.colors.accent : theme.colors.border,
              borderRadius: theme.radii.xs,
              paddingHorizontal: theme.space[1],
              paddingVertical: 2,
            }}
          >
            <Text variant="micro" tone={n === selected ? 'accent' : 'textSubtle'}>{n}</Text>
          </Pressable>
        ))}
      </View>
      <Hairline />
      <Cap>World track · root x / z</Cap>
      <Text variant="caption" tabular>
        t={f2(playhead)} · x {f2(pose.pelvis.x)} · z {f2(pose.pelvis.z)}
      </Text>
      <Text variant="micro" tone="textSubtle">
        {source === 'video' ? 'sample sequence' : 'authored fixture'}
      </Text>
    </ScrollView>
  );

  const timeline = (
    <View style={{ gap: theme.space[2] }}>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.space[3] }}>
        <Text variant="micro" tone="textSubtle" uppercase>Playhead</Text>
        <Text variant="label" tabular>{f2(playhead)}</Text>
        <View style={{ flex: 1 }} />
        <Button label={playing ? 'Pause' : 'Play'} variant="outline" onPress={() => setPlaying((p) => !p)} />
        <Button label="Reset" variant="quiet" onPress={() => { setPlaying(false); setPlayhead(0.42); }} />
      </View>
      <Pressable
        ref={trackRef as unknown as ComponentProps<typeof Pressable>['ref']}
        accessibilityRole="slider"
        accessibilityValue={{ min: 0, max: 1, now: playhead }}
        onLayout={(e) => setTrackWidth(e.nativeEvent.layout.width)}
        onPress={(e) => {
          // RN-web omits locationX on press; read the real DOM rect instead.
          const rect = trackRef.current?.getBoundingClientRect();
          const raw = rect && rect.width
            ? (e.nativeEvent.pageX - rect.left) / rect.width
            : e.nativeEvent.locationX / (trackWidth || 1);
          const next = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
          setPlaying(false);
          setPlayhead(next);
        }}
        style={{ height: 16, justifyContent: 'center' }}
      >
        <View style={{ height: theme.layout.hairline, backgroundColor: theme.colors.border }} />
        {[0, 0.18, 0.36, 0.54, 0.72, 0.9].map((k) => (
          <View key={k} style={{ position: 'absolute', left: `${k * 100}%`, width: 4, height: 4, backgroundColor: theme.colors.borderStrong }} />
        ))}
        <View style={{ position: 'absolute', left: `${playhead * 100}%`, width: 2, height: 16, backgroundColor: theme.colors.accent }} />
      </Pressable>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="micro" tone="textSubtle" tabular>0.00</Text>
        <Text variant="micro" tone="textSubtle" tabular>1.00</Text>
      </View>
    </View>
  );

  const pageStyle = {
    backgroundColor: theme.colors.canvas,
    paddingHorizontal: wide ? theme.space[6] : theme.space[4],
    paddingBottom: Math.max(insets.bottom, theme.space[4]),
  };

  const header = (
    <View style={{ paddingTop: theme.space[3], gap: theme.space[2] }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text variant="micro" tone="textSubtle" uppercase>Rig 3D · staging</Text>
        <Text variant="micro" tone="textSubtle" uppercase>source · {source === 'video' ? 'video → world' : 'author'}</Text>
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: theme.space[3] }}>
        <Text variant="heading">{current}</Text>
        <Text variant="caption" tone="textMuted">{JOINTS3.length} joints · {pad(JOINTS3.length)}</Text>
        <View style={{ flex: 1 }} />
        <Text variant="micro" tone={balance.holds ? 'text' : 'accent'} uppercase>{balance.holds ? 'holds' : 'slips'}</Text>
      </View>
      <Hairline />
    </View>
  );

  if (wide) {
    return (
      <View style={[{ flex: 1 }, pageStyle]}>
        {header}
        <View style={{ flex: 1, minHeight: 0, flexDirection: 'row', gap: theme.space[3], paddingVertical: theme.space[3] }}>
          <View style={{ width: 200, minHeight: 0 }}>{left}</View>
          <Hairline vertical />
          <View style={{ flex: 6, minHeight: 0 }}>{stage}</View>
          <Hairline vertical />
          <View style={{ width: 232, minHeight: 0 }}>{inspector}</View>
        </View>
        <View style={{ borderTopWidth: theme.layout.hairline, borderColor: theme.colors.border, paddingTop: theme.space[2] }}>
          {timeline}
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[{ flexGrow: 1 }, pageStyle]}>
      {header}
      <Box gap={3} style={{ paddingTop: theme.space[3] }}>
        <View style={{ height: 420 }}>{stage}</View>
        {left}
        {inspector}
        <View style={{ borderTopWidth: theme.layout.hairline, borderColor: theme.colors.border, paddingTop: theme.space[2] }}>
          {timeline}
        </View>
      </Box>
    </ScrollView>
  );
}
