import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "studio" wing. Keys are the widget ids used in lesson steps: { type: 'widget', widget: '<id>' } */
export const widgets: WidgetMap = {
  'studio-interface-explorer': lazy(() => import('./InterfaceExplorer')),
  'studio-polar': lazy(() => import('./PolarPattern')),
  'studio-proximity': lazy(() => import('./Proximity')),
  'studio-build-a-studio': lazy(() => import('./BuildAStudio')),
  'studio-pc-picker': lazy(() => import('./PcPicker')),
  'studio-room-sim': lazy(() => import('./RoomSim')),
  'studio-cable-id': lazy(() => import('./CableId')),
  'studio-crackle-doctor': lazy(() => import('./CrackleDoctor')),
};
