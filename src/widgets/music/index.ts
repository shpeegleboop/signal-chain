import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "music" wing. Keys are the widget ids used in lesson steps: { type: 'widget', widget: '<id>' } */
export const widgets: WidgetMap = {
  'music-step-sequencer': lazy(() => import('./StepSequencer')),
  'music-piano-roll': lazy(() => import('./PianoRoll')),
  'music-synth-builder': lazy(() => import('./SynthBuilder')),
  'music-fretboard': lazy(() => import('./Fretboard')),
  'music-chord-wheel': lazy(() => import('./ChordWheel')),
  'music-progression-builder': lazy(() => import('./ProgressionBuilder')),
  'music-backing-track': lazy(() => import('./BackingTrack')),
  'music-arrangement-lab': lazy(() => import('./ArrangementLab')),
  'music-velocity-painter': lazy(() => import('./VelocityPainter')),
};
