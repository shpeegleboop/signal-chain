import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "physics" wing. Keys are the widget ids used in lesson steps: { type: 'widget', widget: '<id>' } */
export const widgets: WidgetMap = {
  'physics-patchbay': lazy(() => import('./Patchbay')),
  'physics-oscillator': lazy(() => import('./Oscillator')),
  'physics-harmonics': lazy(() => import('./Harmonics')),
  'physics-phase': lazy(() => import('./Phase')),
  'physics-envelope': lazy(() => import('./Envelope')),
  'physics-db-ladder': lazy(() => import('./DbLadder')),
  'physics-sampling': lazy(() => import('./Sampling')),
  'physics-clip-meter': lazy(() => import('./ClipMeter')),
  'physics-latency': lazy(() => import('./Latency')),
};
