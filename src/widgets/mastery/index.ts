import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "mastery" wing. Keys are the widget ids used in lesson steps: { type: 'widget', widget: '<id>' } */
export const widgets: WidgetMap = {
  'ear-trainer': lazy(() => import('./EarTrainer')),
  'mastery-daw-anatomy': lazy(() => import('./DawAnatomy')),
  'mastery-routing-puzzle': lazy(() => import('./RoutingPuzzle')),
  'mastery-daw-quiz': lazy(() => import('./DawQuiz')),
  'mastery-loudness-war': lazy(() => import('./LoudnessWar')),
  'mastery-lufs-meter': lazy(() => import('./LufsMeter')),
  'mastery-master-chain': lazy(() => import('./MasterChain')),
  'mastery-royalty-flow': lazy(() => import('./RoyaltyFlow')),
};
