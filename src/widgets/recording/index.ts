import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "recording" wing. Keys are the widget ids used in lesson steps: { type: 'widget', widget: '<id>' } */
export const widgets: WidgetMap = {
  'rec-amp-mic': lazy(() => import('./AmpMic')),
  'rec-double-track': lazy(() => import('./DoubleTrack')),
  'rec-gain-staging-amp': lazy(() => import('./GainStagingAmp')),
  'rec-acoustic-placement': lazy(() => import('./AcousticPlacement')),
  'rec-mic-studio': lazy(() => import('./MicStudio')),
  'rec-comping': lazy(() => import('./Comping')),
  'rec-crossfade-clinic': lazy(() => import('./CrossfadeClinic')),
  'rec-timing': lazy(() => import('./Timing')),
  'rec-pitch-lab': lazy(() => import('./PitchLab')),
  'rec-noise-gate': lazy(() => import('./NoiseGate')),
};
