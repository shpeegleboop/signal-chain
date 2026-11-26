import type { WidgetMap } from './types';
import { widgets as physics } from './physics';
import { widgets as studio } from './studio';
import { widgets as recording } from './recording';
import { widgets as music } from './music';
import { widgets as mixing } from './mixing';
import { widgets as mastery } from './mastery';

export const WIDGETS: WidgetMap = { ...physics, ...studio, ...recording, ...music, ...mixing, ...mastery };
