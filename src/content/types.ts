/**
 * SIGNAL PATH content model. Lessons are DATA: a module is a list of lessons, a lesson is a
 * list of steps. The lesson renderer (src/lessons) turns steps into UI.
 *
 * Markdown: `body`/`md` fields support Markdown (bold, italics, lists, `code`, links, ### headings,
 * > quotes). Wrap glossary terms like [[compression]] or [[Q|Q factor]] (term|display text) to get a
 * hover card — the term must exist in a glossary (src/content/glossary/*).
 */

export type DawId =
  | 'bandlab' | 'reaper' | 'garageband' | 'logic' | 'ableton'
  | 'fl' | 'studiopro' | 'cubase' | 'protools' | 'bitwig';

export const DAW_NAMES: Record<DawId, string> = {
  bandlab: 'BandLab',
  reaper: 'REAPER',
  garageband: 'GarageBand',
  logic: 'Logic Pro',
  ableton: 'Ableton Live',
  fl: 'FL Studio',
  studiopro: 'Fender Studio Pro',
  cubase: 'Cubase',
  protools: 'Pro Tools',
  bitwig: 'Bitwig Studio',
};

export interface QuizQuestion {
  q: string;
  choices: string[];
  /** index into choices */
  answer: number;
  explain: string;
}

export type Step =
  /** Prose. Optional title shown as a small heading. */
  | { type: 'text'; title?: string; body: string }
  /** Highlighted box */
  | { type: 'callout'; tone: 'tip' | 'warning' | 'myth' | 'pro' | 'forum' | 'history'; title: string; body: string }
  /** An interactive widget from the widget registry */
  | { type: 'widget'; widget: string; props?: Record<string, unknown>; title?: string; caption?: string }
  /** Multiple-choice quiz (one or more questions) */
  | { type: 'quiz'; title?: string; questions: QuizQuestion[] }
  /** Data table */
  | { type: 'table'; title?: string; headers: string[]; rows: string[][]; caption?: string }
  /** Big numbers worth memorizing */
  | { type: 'keyNumbers'; title?: string; items: { label: string; value: string; note?: string }[] }
  /** DAW-specific instructions — rendered for the learner's chosen DAW, others in tabs */
  | { type: 'daw'; title?: string; intro?: string; steps: Partial<Record<DawId, string[]>> }
  /** Interactive checklist (state saved) */
  | { type: 'checklist'; title?: string; items: string[] }
  /** Real-world task to do in their own studio */
  | { type: 'assignment'; title: string; body: string }
  /** Two-column comparison */
  | { type: 'compare'; title?: string; left: { title: string; body: string }; right: { title: string; body: string } }
  /** Ordered procedure */
  | { type: 'steps'; title?: string; items: { title: string; body: string }[] };

export interface Lesson {
  /** globally unique, kebab-case, e.g. "m13-eq-basics" */
  id: string;
  title: string;
  /** one-sentence hook shown on cards */
  summary: string;
  minutes: number;
  xp: number;
  level: 'beginner' | 'intermediate' | 'advanced';
  objectives: string[];
  steps: Step[];
}

export type RoomId =
  | 'lobby' | 'physics' | 'gear' | 'control' | 'live' | 'beatlab' | 'mix' | 'mastering' | 'lounge' | 'label';

export interface Module {
  /** "m00".."m17" */
  id: string;
  /** e.g. "M13" */
  code: string;
  title: string;
  tagline: string;
  room: RoomId;
  /** accent color (hex) */
  color: string;
  /** a single emoji or short glyph used as the module icon */
  icon: string;
  lessons: Lesson[];
}

export interface GlossaryTerm {
  /** lowercase key used in [[key]] references */
  key: string;
  term: string;
  short: string;
  /** optional longer explanation (markdown) */
  long?: string;
  related?: string[];
  category?: 'acoustics' | 'digital' | 'gear' | 'recording' | 'daw' | 'editing' | 'midi' | 'theory' | 'mixing' | 'mastering' | 'business';
}

export interface GearCard {
  id: string;
  name: string;
  kind: 'microphone' | 'interface' | 'headphones' | 'monitors' | 'processor' | 'instrument' | 'software' | 'accessory' | 'legend';
  era?: string;
  priceTier?: '$' | '$$' | '$$$' | '$$$$';
  blurb: string;
  why: string;
  /** "use this today" — the free or affordable way to get the sound/function */
  todayAlternative?: string;
  tags?: string[];
}
