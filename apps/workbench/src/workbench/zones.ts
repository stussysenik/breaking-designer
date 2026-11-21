export type ZoneId = 'stage' | 'controls' | 'state';

export interface Zone {
  /** Order on the surface, left to right. */
  readonly index: string;
  readonly role: string;
  readonly contents: string;
  readonly invariant: string;
}

/** Interactive wireframe labels: role, contents, and the invariant the zone must keep. */
export const ZONES: Readonly<Record<ZoneId, Zone>> = {
  stage: {
    index: '01',
    role: 'Stage',
    contents: 'handles · segments · COM · support',
    invariant: 'U2 · value in handle',
  },
  controls: {
    index: '02',
    role: 'Controls',
    contents: 'world xyz · mass · body · verdict',
    invariant: 'U3 · named cause',
  },
  state: {
    index: '03',
    role: 'State',
    contents: 'counts · keyframes · playhead',
    invariant: 'U4 · total undo',
  },
};

export const ZONE_ORDER: readonly ZoneId[] = ['stage', 'controls', 'state'];
