import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "mixing" wing (the Mix Room). Keys are the widget ids used in lesson steps. */
export const widgets: WidgetMap = {
  'mix-console': lazy(() => import('./Console')),
  'mix-panner': lazy(() => import('./Panner')),
  'mix-eq': lazy(() => import('./EqPlayground')),
  'mix-eq-hunter': lazy(() => import('./EqHunter')),
  'mix-masking': lazy(() => import('./Masking')),
  'mix-compressor': lazy(() => import('./Compressor')),
  'mix-parallel-comp': lazy(() => import('./ParallelComp')),
  'mix-sidechain': lazy(() => import('./Sidechain')),
  'mix-reverb': lazy(() => import('./Reverb')),
  'mix-delay': lazy(() => import('./Delay')),
  'mix-saturation': lazy(() => import('./Saturation')),
  'mix-width': lazy(() => import('./Width')),
  'mix-vocal-chain': lazy(() => import('./VocalChain')),
  'mix-automation': lazy(() => import('./Automation')),
};
