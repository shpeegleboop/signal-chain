import type { GlossaryTerm } from '../types';
import core from './core';
import physics from './physics';
import studio from './studio';
import recording from './recording';
import music from './music';
import mixing from './mixing';
import mastery from './mastery';

const all: GlossaryTerm[] = [...core, ...physics, ...studio, ...recording, ...music, ...mixing, ...mastery];

/** Merged glossary, first definition of a key wins */
export const GLOSSARY: Record<string, GlossaryTerm> = {};
for (const t of all) {
  const k = t.key.toLowerCase();
  if (!GLOSSARY[k]) GLOSSARY[k] = t;
}
export const GLOSSARY_LIST = Object.values(GLOSSARY).sort((a, b) => a.term.localeCompare(b.term));
export const lookupTerm = (key: string) => GLOSSARY[key.toLowerCase()];
