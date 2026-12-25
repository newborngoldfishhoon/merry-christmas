export type SceneId =
  | 'midnight'
  | 'entrance'
  | 'delivery'
  | 'greeting'
  | 'departure';

export interface ChapterInfo {
  id: SceneId;
  label: string;
  start: number;
  end: number;
}

/**
 * Total cinematic experience duration in seconds (~68s):
 * Smooth, continuous single-world camera & character choreography.
 */
export const TOTAL_DURATION = 68;

export const CHAPTERS: ChapterInfo[] = [
  { id: 'midnight', label: 'Midnight Magic', start: 0, end: 13 },
  { id: 'entrance', label: "Santa's Arrival", start: 13, end: 27 },
  { id: 'delivery', label: 'Gift Delivery', start: 27, end: 37.2 },
  { id: 'greeting', label: 'Merry Christmas', start: 37.2, end: 56 },
  { id: 'departure', label: 'Magical Departure', start: 56, end: 68 },
];

export function getSceneAtTime(t: number): ChapterInfo {
  for (const ch of CHAPTERS) {
    if (t < ch.end) return ch;
  }
  return CHAPTERS[CHAPTERS.length - 1];
}

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * t * (t * (t * 6 - 15) + 10);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}
