import type { Lesson, Module, RoomId } from './types';
import m00 from './modules/m00';
import m01 from './modules/m01';
import m02 from './modules/m02';
import m03 from './modules/m03';
import m04 from './modules/m04';
import m05 from './modules/m05';
import m06 from './modules/m06';
import m07 from './modules/m07';
import m08 from './modules/m08';
import m09 from './modules/m09';
import m10 from './modules/m10';
import m11 from './modules/m11';
import m12 from './modules/m12';
import m13 from './modules/m13';
import m14 from './modules/m14';
import m15 from './modules/m15';
import m16 from './modules/m16';
import m17 from './modules/m17';

export const MODULES: Module[] = [m00, m01, m02, m03, m04, m05, m06, m07, m08, m09, m10, m11, m12, m13, m14, m15, m16, m17];

export const moduleById = (id: string) => MODULES.find((m) => m.id === id);

export function findLesson(lessonId: string): { module: Module; lesson: Lesson; index: number } | undefined {
  for (const module of MODULES) {
    const index = module.lessons.findIndex((l) => l.id === lessonId);
    if (index >= 0) return { module, lesson: module.lessons[index], index };
  }
  return undefined;
}

export interface Room {
  id: RoomId;
  name: string;
  floor: number;
  blurb: string;
  color: string;
}

/** The Studio Building, top floor first */
export const ROOMS: Room[] = [
  { id: 'mastering', name: 'The Mastering Suite', floor: 8, blurb: 'Top floor. Loudness, limiting, release-ready masters.', color: '#ff3d8b' },
  { id: 'mix', name: 'The Mix Room', floor: 7, blurb: 'Balance, EQ, compression, space. The flagship.', color: '#ffb547' },
  { id: 'beatlab', name: 'The Beat Lab', floor: 6, blurb: 'MIDI, synths, drums, theory and arrangement.', color: '#8b5cf6' },
  { id: 'control', name: 'The Control Room', floor: 5, blurb: 'DAWs and editing.', color: '#ff3d8b' },
  { id: 'live', name: 'The Live Room', floor: 4, blurb: 'Recording guitar and vocals.', color: '#ff8a1f' },
  { id: 'gear', name: 'The Gear Room', floor: 3, blurb: 'Mics, interfaces, headphones, rooms.', color: '#fb923c' },
  { id: 'physics', name: 'The Physics Lab', floor: 2, blurb: 'What sound is, and how it becomes numbers.', color: '#35e0ff' },
  { id: 'lounge', name: 'The Listening Lounge', floor: 1, blurb: 'Daily ear training.', color: '#5dff9e' },
  { id: 'label', name: 'The Label Office', floor: 1, blurb: 'Releasing, rights and finishing songs.', color: '#9b6bff' },
  { id: 'lobby', name: 'The Lobby', floor: 0, blurb: 'Start here: the signal chain and your computer.', color: '#ffb547' },
];
