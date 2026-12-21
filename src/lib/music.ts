/*
 * Background music for animated invites and video invites. All four tracks
 * are original, composed in code for Nimantran (scripts/compose-music.py), so
 * couples can post their video anywhere without copyright claims. To use a
 * licensed track instead, drop an .m4a in public/music and add it here.
 */
import type { Tradition } from './templates/languages';

export type Track = { id: string; name: string; note: string; traditions: Tradition[] };

export const TRACKS: Track[] = [
  { id: 'shehnai-mangal', name: 'Shehnai mangal', note: 'Shehnai in raag Yaman, with tanpura and tabla', traditions: ['hindu', 'jain', 'buddhist'] },
  { id: 'dhol-baraat', name: 'Dhol baraat', note: 'Dhol and tumbi, for a lively baraat mood', traditions: ['sikh'] },
  { id: 'sufi-harmonium', name: 'Sufi harmonium', note: 'Harmonium and daf, gentle and soulful', traditions: ['muslim'] },
  { id: 'soft-piano', name: 'Soft piano', note: 'Piano and strings, calm and elegant', traditions: ['christian', 'parsi', 'other'] },
];

export const isTrackId = (s: unknown): s is string => TRACKS.some((t) => t.id === s);
export const musicUrl = (id: string) => `/music/${id}.m4a`;

/**
 * The track an invite plays: the couple's choice, 'none' for silence, else
 * the one that suits the wedding's tradition.
 */
export function trackFor(choice: string | undefined, tradition: Tradition): Track | null {
  if (choice === 'none') return null;
  return TRACKS.find((t) => t.id === choice) ?? TRACKS.find((t) => t.traditions.includes(tradition)) ?? TRACKS[0];
}
