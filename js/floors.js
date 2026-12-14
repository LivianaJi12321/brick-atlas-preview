// Which photos of a place are built into its landmark. One photo = one floor.
import { groupByFolder } from './folders.js';

export const MAX_FLOORS = 10;

/**
 * photo.onLandmark: true = the user picked it, false = the user left it out, undefined = not decided yet.
 * Picked photos come first; undecided ones fill the floors that are left, taking turns between folders
 * so that every folder can be seen. Returned folder by folder, in the order of the album.
 */
export function floorPhotos(photos, folders) {
  const picked = photos.filter(p => p.onLandmark === true).slice(0, MAX_FLOORS);
  const groups = groupByFolder(photos.filter(p => p.onLandmark === undefined), folders).map(g => g.photos);
  const turns = [];
  for (let i = 0; groups.some(g => i < g.length); i++) for (const g of groups) if (i < g.length) turns.push(g[i]);
  const rest = turns.slice(0, MAX_FLOORS - picked.length);
  const chosen = new Set([...picked, ...rest]);
  return groupByFolder(photos, folders).flatMap(g => g.photos).filter(p => chosen.has(p));
}

const BRICK_COLOURS = ['#d9503f', '#e8943a', '#f2c85b', '#a9d176', '#5f9a55', '#4fa9c6', '#4a86b8',
  '#8b6bb0', '#d9647c', '#e8dfc8', '#a7784a', '#f5f3ec'];

/**
 * Three different random brick colours for a floor: [walls, ledge, details].
 * The photo's id is the seed, so a floor keeps its colours after a reload. The picture itself is not used.
 */
export function randomColours(id) {
  let seed = 2166136261;
  for (const c of id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
  const left = [...BRICK_COLOURS];
  return [0, 1, 2].map(() => {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519) + 1;
    return left.splice(((seed ^ (seed >>> 13)) >>> 0) % left.length, 1)[0];
  });
}
