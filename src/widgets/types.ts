import type { ComponentType, LazyExoticComponent } from 'react';

/** Widgets receive the `props` object from the lesson step (all optional). */
export type WidgetComponent = ComponentType<Record<string, unknown>> | LazyExoticComponent<ComponentType<any>>;
export type WidgetMap = Record<string, WidgetComponent>;
