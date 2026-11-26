import { lazy } from 'react';
import type { WidgetMap } from '../types';

/** Widgets for the "recording" wing. Keys are the widget ids used in lesson steps: { type: 'widget', widget: '<id>' } */
export const widgets: WidgetMap = {};

// keep the lazy import referenced so the pattern is obvious to contributors
void lazy;
