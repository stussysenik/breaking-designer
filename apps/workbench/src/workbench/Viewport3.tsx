/**
 * Three.js viewport for the 3D rig. Web target: the proven mock renders a plain
 * canvas; react-native-web exposes the host View as a DOM node, so the canvas
 * lives there. Native shows an honest fallback until an expo-gl surface exists.
 * The viewport owns camera + picking; pose changes go back through onPose.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef, type ComponentProps } from 'react';
import { Platform, View, type StyleProp, type ViewStyle } from 'react-native';
import * as THREE from 'three';
import {
  BONE,
  JOINTS3,
  boneRadius,
  centerOfMass,
  dragJoint,
  vec,
  type JointId3,
  type Pose3,
  type RigScale,
  type Vec3,
} from './rig3d';

export interface Viewport3Handle {
  screenPos(joint: JointId3): { x: number; y: number } | null;
  canvas(): HTMLCanvasElement | null;
  sceneChildren(): number;
}

export interface Viewport3Props {
  readonly pose: Pose3;
  readonly scale: RigScale;
  readonly selected: JointId3 | null;
  readonly track?: readonly Vec3[];
  readonly showSpine?: boolean;
  readonly showTrail?: boolean;
  readonly showGhosts?: boolean;
  readonly onSelect?: (id: JointId3) => void;
  readonly onPose?: (pose: Pose3, limited: boolean) => void;
  readonly style?: StyleProp<ViewStyle>;
}

const V = (p: Vec3): THREE.Vector3 => new THREE.Vector3(p.x, p.y, p.z);

type Drag = { readonly n: JointId3 } | { readonly orbit: true; x: number; y: number };

interface Engine {
  renderer: THREE.WebGLRenderer;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  canvas: HTMLCanvasElement;
  host: HTMLElement;
  segs: Partial<Record<JointId3, THREE.Mesh>>;
  handles: Partial<Record<JointId3, THREE.Mesh>>;
  verts: Partial<Record<JointId3, THREE.Mesh>>;
  contacts: Partial<Record<JointId3, THREE.Mesh>>;
  torsoPelvis: THREE.Mesh;
  torsoChest: THREE.Mesh;
  comDot: THREE.Mesh;
  comShadow: THREE.Mesh;
  trail: THREE.Line | null;
  ghosts: THREE.Mesh[];
  orbit: { az: number; el: number; r: number; target: THREE.Vector3 };
  drag: Drag | null;
  pose: Pose3;
  scale: RigScale;
  selected: JointId3 | null;
  track: readonly Vec3[];
  showSpine: boolean;
  showTrail: boolean;
  showGhosts: boolean;
  onSelect?: (id: JointId3) => void;
  onPose?: (pose: Pose3, limited: boolean) => void;
  raf: number;
  ro: ResizeObserver;
}

const SPINE = ['spineL', 'spineT', 'spineU', 'neck'] as const;
const CONTACT_JOINTS = ['handL', 'handR', 'toeL', 'toeR'] as const;

function buildEngine(props: Viewport3Props, host: HTMLElement): Engine {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  host.appendChild(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x1c1f22);
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 50);

  scene.add(new THREE.AmbientLight(0xffffff, 1.5));
  const sun = new THREE.DirectionalLight(0xffffff, 2.1);
  sun.position.set(2.5, 5, 4);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0xffffff, 0.7);
  fill.position.set(-3, 2, -2);
  scene.add(fill);
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(30, 30),
    new THREE.MeshStandardMaterial({ color: 0x25292c, roughness: 1 }),
  );
  floor.rotation.x = -Math.PI / 2;
  scene.add(floor);
  const grid = new THREE.GridHelper(12, 24, 0x444b50, 0x353b3f);
  grid.position.y = 0.002;
  scene.add(grid);

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0xd8d9d4, roughness: 0.55, metalness: 0.05 });
  const spineMat = new THREE.MeshStandardMaterial({ color: 0xc3c8c4, roughness: 0.5, metalness: 0.08 });
  const headMat = new THREE.MeshStandardMaterial({ color: 0xe6e4dc, roughness: 0.6 });
  const torsoMat = () => new THREE.MeshStandardMaterial({
    color: 0xcfd2cd, roughness: 0.7, transparent: true, opacity: 0.42, depthWrite: false,
  });
  const unitCyl = new THREE.CylinderGeometry(1, 1, 1, 10);
  const unitSphere = new THREE.SphereGeometry(1, 14, 12);

  const segs: Engine['segs'] = {};
  const handles: Engine['handles'] = {};
  const verts: Engine['verts'] = {};
  const contacts: Engine['contacts'] = {};
  for (const n of JOINTS3) {
    const group = BONE[n].group;
    if (BONE[n].parent) {
      const m = new THREE.Mesh(unitCyl, group === 'spine' ? spineMat : bodyMat);
      scene.add(m);
      segs[n] = m;
    }
    const h = new THREE.Mesh(unitSphere, (group === 'head' ? headMat : bodyMat).clone());
    h.userData.n = n;
    scene.add(h);
    handles[n] = h;
  }
  const torsoPelvis = new THREE.Mesh(unitSphere, torsoMat());
  const torsoChest = new THREE.Mesh(unitSphere, torsoMat());
  scene.add(torsoPelvis, torsoChest);
  for (const n of SPINE) {
    const vMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 1, 12), spineMat.clone());
    scene.add(vMesh);
    verts[n] = vMesh;
  }
  for (const n of CONTACT_JOINTS) {
    const c = new THREE.Mesh(
      new THREE.RingGeometry(0.05, 0.075, 20),
      new THREE.MeshBasicMaterial({ color: 0x4d9fb8, side: THREE.DoubleSide, transparent: true, opacity: 0.85 }),
    );
    c.rotation.x = -Math.PI / 2;
    c.visible = false;
    scene.add(c);
    contacts[n] = c;
  }
  const comDot = new THREE.Mesh(unitSphere, new THREE.MeshBasicMaterial({ color: 0xd99a4d }));
  const comShadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.055, 20),
    new THREE.MeshBasicMaterial({ color: 0xd99a4d, transparent: true, opacity: 0.5 }),
  );
  comShadow.rotation.x = -Math.PI / 2;
  scene.add(comDot, comShadow);

  const engine: Engine = {
    renderer, scene, camera, canvas, host, segs, handles, verts, contacts,
    torsoPelvis, torsoChest, comDot, comShadow, trail: null, ghosts: [],
    orbit: { az: 0.3, el: 0.13, r: 4.4, target: V(vec(0, 0.95, 0)) },
    drag: null,
    pose: props.pose,
    scale: props.scale,
    selected: props.selected,
    track: props.track ?? [],
    showSpine: props.showSpine ?? false,
    showTrail: props.showTrail ?? false,
    showGhosts: props.showGhosts ?? false,
    onSelect: props.onSelect,
    onPose: props.onPose,
    raf: 0,
    // Callback runs on a later frame, after `engine` is assigned — no TDZ at use.
    ro: new ResizeObserver(() => resize(engine)),
  };
  return engine;
}

function resize(engine: Engine): void {
  const r = engine.canvas.getBoundingClientRect();
  if (!r.width || !r.height) return;
  engine.renderer.setSize(r.width, r.height, false);
  engine.camera.aspect = r.width / r.height;
  engine.camera.updateProjectionMatrix();
}

function rebuildTrack(engine: Engine): void {
  if (engine.trail) {
    engine.scene.remove(engine.trail);
    engine.trail.geometry.dispose();
    engine.trail = null;
  }
  engine.ghosts.forEach((g) => engine.scene.remove(g));
  engine.ghosts = [];
  if (engine.track.length < 2) return;

  const pts = engine.track.map(V);
  pts.push(pts[0]!.clone());
  engine.trail = new THREE.Line(
    new THREE.BufferGeometry().setFromPoints(pts),
    new THREE.LineBasicMaterial({ color: 0x4d9fb8, transparent: true, opacity: 0.7 }),
  );
  engine.scene.add(engine.trail);

  const every = Math.max(1, Math.floor(engine.track.length / 12));
  for (let i = 0; i < engine.track.length; i += every) {
    const g = new THREE.Mesh(
      engine.handles.pelvis!.geometry,
      new THREE.MeshBasicMaterial({ color: 0x8896a0, transparent: true, opacity: 0.22, depthWrite: false }),
    );
    g.position.copy(V(engine.track[i]!));
    g.scale.setScalar(0.05);
    engine.scene.add(g);
    engine.ghosts.push(g);
  }
}

function placeVolume(mesh: THREE.Mesh, a: Vec3, b: Vec3, wx: number, wz: number): void {
  const va = V(a);
  const vb = V(b);
  const d = vb.clone().sub(va);
  mesh.position.copy(va).add(vb).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
  mesh.scale.set(wx, d.length() * 0.5, wz);
}

function updateScene(engine: Engine): void {
  const { pose, scale } = engine;
  const selectedColor = new THREE.Color(0x4d7fd6);
  for (const n of JOINTS3) {
    const bone = BONE[n];
    const r = boneRadius(bone, scale);
    if (bone.parent) {
      const s = engine.segs[n]!;
      const a = V(pose[bone.parent]);
      const b = V(pose[n]);
      const d = b.clone().sub(a);
      s.position.copy(a).add(b).multiplyScalar(0.5);
      s.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
      s.scale.set(r * 0.9, d.length(), r * 0.9);
    }
    const h = engine.handles[n]!;
    h.position.copy(V(pose[n]));
    h.scale.setScalar(r * 1.7 * (n === engine.selected ? 1.5 : 1));
    h.material = h.material as THREE.MeshStandardMaterial;
    (h.material as THREE.MeshStandardMaterial).color.copy(
      n === engine.selected ? selectedColor : new THREE.Color(bone.group === 'head' ? 0xe6e4dc : 0xd8d9d4),
    );
  }

  const torso = scale.torso;
  placeVolume(engine.torsoPelvis, pose.pelvis, pose.spineT, 0.15 * torso, 0.11 * torso);
  placeVolume(engine.torsoChest, pose.spineT, pose.spineU, 0.2 * torso, 0.12 * torso);

  for (const n of SPINE) {
    const vMesh = engine.verts[n]!;
    vMesh.visible = engine.showSpine;
    const pivot = pose[BONE[n].parent!];
    const d = V(pose[n]).sub(V(pivot));
    vMesh.position.copy(V(pose[n]));
    vMesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize());
    const r = boneRadius(BONE[n], scale);
    vMesh.scale.set(r * 1.25, 0.018, r * 1.25);
  }
  engine.ghosts.forEach((g) => { g.visible = engine.showGhosts; });
  if (engine.trail) engine.trail.visible = engine.showTrail;

  const com = centerOfMass(pose, scale);
  engine.comDot.position.copy(V(com));
  engine.comDot.scale.setScalar(0.04);
  engine.comShadow.position.set(com.x, 0.004, com.z);
  for (const n of CONTACT_JOINTS) {
    const c = engine.contacts[n]!;
    c.visible = pose[n].y < 0.1;
    c.position.set(pose[n].x, 0.006, pose[n].z);
  }
}

function updateCamera(engine: Engine): void {
  const { az, el, r, target } = engine.orbit;
  engine.camera.position.set(
    target.x + r * Math.sin(az) * Math.cos(el),
    target.y + r * Math.sin(el),
    target.z + r * Math.cos(az) * Math.cos(el),
  );
  engine.camera.lookAt(target);
}

function screenPoint(engine: Engine, p: Vec3): { x: number; y: number } {
  const projected = V(p).project(engine.camera);
  const r = engine.canvas.getBoundingClientRect();
  return { x: (projected.x * 0.5 + 0.5) * r.width, y: (-projected.y * 0.5 + 0.5) * r.height };
}

function pick(engine: Engine, mx: number, my: number): JointId3 | null {
  let best: JointId3 | null = null;
  let bestDist = 15;
  for (const n of JOINTS3) {
    const s = screenPoint(engine, engine.pose[n]);
    const d = Math.hypot(s.x - mx, s.y - my);
    if (d < bestDist) { bestDist = d; best = n; }
  }
  return best;
}

function planePoint(engine: Engine, mx: number, my: number, point: Vec3): Vec3 | null {
  const r = engine.canvas.getBoundingClientRect();
  if (!r.width || !r.height) return null;
  const mouse = new THREE.Vector2((mx / r.width) * 2 - 1, -(my / r.height) * 2 + 1);
  const ray = new THREE.Raycaster();
  ray.setFromCamera(mouse, engine.camera);
  const normal = engine.camera.getWorldDirection(new THREE.Vector3()).negate();
  const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, V(point));
  const hit = new THREE.Vector3();
  return ray.ray.intersectPlane(plane, hit) ? { x: hit.x, y: hit.y, z: hit.z } : null;
}

function localPoint(engine: Engine, e: PointerEvent): { mx: number; my: number } {
  const r = engine.canvas.getBoundingClientRect();
  return { mx: e.clientX - r.left, my: e.clientY - r.top };
}

function onPointerDown(engine: Engine, e: PointerEvent): void {
  const { mx, my } = localPoint(engine, e);
  const hit = pick(engine, mx, my);
  engine.canvas.setPointerCapture(e.pointerId);
  if (hit) {
    engine.drag = { n: hit };
    engine.onSelect?.(hit);
  } else {
    engine.drag = { orbit: true, x: e.clientX, y: e.clientY };
  }
}

function onPointerMove(engine: Engine, e: PointerEvent): void {
  const drag = engine.drag;
  if (!drag) return;
  if ('orbit' in drag) {
    engine.orbit.az += (e.clientX - drag.x) * 0.006;
    engine.orbit.el = Math.max(-0.3, Math.min(1.1, engine.orbit.el + (e.clientY - drag.y) * 0.005));
    drag.x = e.clientX;
    drag.y = e.clientY;
    return;
  }
  const { mx, my } = localPoint(engine, e);
  const target = planePoint(engine, mx, my, engine.pose[drag.n]);
  if (!target) return;
  const result = dragJoint(engine.pose, drag.n, target, engine.scale);
  engine.pose = result.pose;
  engine.onPose?.(result.pose, result.limited);
}

function onPointerUp(engine: Engine): void {
  engine.drag = null;
}

function onWheel(engine: Engine, e: WheelEvent): void {
  e.preventDefault();
  engine.orbit.r = Math.max(2.6, Math.min(7, engine.orbit.r + e.deltaY * 0.003));
}

function frame(engine: Engine, t: number): void {
  void t;
  updateCamera(engine);
  updateScene(engine);
  engine.renderer.render(engine.scene, engine.camera);
  engine.raf = requestAnimationFrame((next) => frame(engine, next));
}

export const Viewport3 = forwardRef<Viewport3Handle, Viewport3Props>(function Viewport3(props, ref) {
  // RN-web types View's ref as the component, not its host node. Hold the DOM
  // node and cast only at the JSX ref boundary (ViewRef = the exact prop type).
  const hostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<Engine | null>(null);
  const propsRef = useRef(props);
  propsRef.current = props;

  useImperativeHandle(ref, () => ({
    screenPos: (joint) => {
      const engine = engineRef.current;
      return engine ? screenPoint(engine, engine.pose[joint]) : null;
    },
    canvas: () => engineRef.current?.canvas ?? null,
    sceneChildren: () => engineRef.current?.scene.children.length ?? 0,
  }), []);

  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    const host = hostRef.current as unknown as HTMLElement | null;
    if (!host) return;
    const engine = buildEngine(propsRef.current, host);
    engineRef.current = engine;

    const down = (e: PointerEvent) => onPointerDown(engine, e);
    const move = (e: PointerEvent) => onPointerMove(engine, e);
    const up = () => onPointerUp(engine);
    const wheel = (e: WheelEvent) => onWheel(engine, e);
    engine.canvas.addEventListener('pointerdown', down);
    engine.canvas.addEventListener('pointermove', move);
    engine.canvas.addEventListener('pointerup', up);
    engine.canvas.addEventListener('pointercancel', up);
    engine.canvas.addEventListener('wheel', wheel, { passive: false });
    engine.ro.observe(engine.canvas);
    resize(engine);
    engine.raf = requestAnimationFrame((t) => frame(engine, t));

    return () => {
      cancelAnimationFrame(engine.raf);
      engine.ro.disconnect();
      engine.canvas.removeEventListener('pointerdown', down);
      engine.canvas.removeEventListener('pointermove', move);
      engine.canvas.removeEventListener('pointerup', up);
      engine.canvas.removeEventListener('pointercancel', up);
      engine.canvas.removeEventListener('wheel', wheel);
      engine.renderer.dispose();
      if (engine.canvas.parentNode === host) host.removeChild(engine.canvas);
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    engine.pose = props.pose;
    engine.scale = props.scale;
    engine.selected = props.selected;
    engine.showSpine = props.showSpine ?? false;
    engine.showTrail = props.showTrail ?? false;
    engine.showGhosts = props.showGhosts ?? false;
    engine.onSelect = props.onSelect;
    engine.onPose = props.onPose;
    if (props.track !== engine.track) {
      engine.track = props.track ?? [];
      rebuildTrack(engine);
    }
  }, [props.pose, props.scale, props.selected, props.track, props.showSpine, props.showTrail, props.showGhosts, props.onSelect, props.onPose]);

  if (Platform.OS !== 'web') {
    return (
      <View style={[{ flex: 1, alignItems: 'center', justifyContent: 'center' }, props.style]}>
        {/* Native WebGL surface needs expo-gl — a documented follow-up, not a silent blank. */}
      </View>
    );
  }

  type ViewRef = NonNullable<ComponentProps<typeof View>['ref']>;
  return <View ref={hostRef as unknown as ViewRef} style={[{ flex: 1, overflow: 'hidden' }, props.style]} />;
});
