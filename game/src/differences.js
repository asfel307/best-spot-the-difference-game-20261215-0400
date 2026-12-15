// differences.js - the three levels and their hidden differences.
// Each difference has an id (the scene painters check it to draw the changed
// version on the right picture), a center point in panel-local coordinates, a
// generous click radius, and a friendly label shown when it is found. One
// difference (the kitchen curtains) also has an alternate point, because the
// changed object appears in two places and clicking either should count.

import { drawParkScene } from './scenes-park.js';
import { drawBeachScene } from './scenes-beach.js';
import { drawKitchenScene } from './scenes-kitchen.js';

export const LEVELS = [
  {
    id: 'sunny-park',
    name: 'Sunny Park Picnic',
    subtitle: 'Level 1 - a lazy afternoon in the park',
    timeLimitSeconds: 90,
    hintCount: 3,
    drawScene: drawParkScene,
    differences: [
      { id: 'kite-color', x: 398, y: 116, radius: 48, label: 'The kite changed color' },
      { id: 'tree-apple', x: 138, y: 232, radius: 38, label: 'An apple vanished from the tree' },
      { id: 'lamp-lit', x: 458, y: 262, radius: 42, label: 'The park lamp switched on' },
      { id: 'duck-missing', x: 498, y: 494, radius: 44, label: 'A duck left the pond' },
      { id: 'flower-color', x: 272, y: 502, radius: 48, label: 'The front flowers changed color' },
    ],
  },
  {
    id: 'seaside-market',
    name: 'Seaside Market Morning',
    subtitle: 'Level 2 - ice cream, sails and a lighthouse',
    timeLimitSeconds: 120,
    hintCount: 3,
    drawScene: drawBeachScene,
    differences: [
      { id: 'lighthouse-stripe', x: 524, y: 214, radius: 44, label: 'The lighthouse stripe changed color' },
      { id: 'sail-color', x: 170, y: 230, radius: 46, label: 'The boat sail changed color' },
      { id: 'coconut-missing', x: 96, y: 200, radius: 40, label: 'A coconut vanished from the palm' },
      { id: 'umbrella-color', x: 238, y: 318, radius: 58, label: 'The beach umbrella changed color' },
      { id: 'surfboard-shift', x: 388, y: 420, radius: 52, label: 'The surfboard moved' },
      { id: 'crab-missing', x: 338, y: 500, radius: 46, label: 'The crab left the sand' },
      { id: 'ball-size', x: 146, y: 512, radius: 48, label: 'The beach ball grew bigger' },
    ],
  },
  {
    id: 'cozy-kitchen',
    name: 'Cozy Kitchen Tea Time',
    subtitle: 'Level 3 - tea, cake and one very patient cat',
    timeLimitSeconds: 150,
    hintCount: 3,
    drawScene: drawKitchenScene,
    differences: [
      {
        id: 'curtain-color', x: 58, y: 142, radius: 52,
        alternateX: 178, alternateY: 142, label: 'The curtains changed color',
      },
      { id: 'clock-hands', x: 300, y: 96, radius: 46, label: 'The clock shows a different time' },
      { id: 'jar-missing', x: 514, y: 124, radius: 42, label: 'A jar vanished from the shelf' },
      { id: 'pan-missing', x: 340, y: 206, radius: 44, label: 'A hanging pan vanished' },
      { id: 'magnet-color', x: 524, y: 286, radius: 42, label: 'The star magnet changed color' },
      { id: 'banana-missing', x: 156, y: 388, radius: 44, label: 'The banana left the fruit bowl' },
      { id: 'cup-color', x: 238, y: 418, radius: 40, label: 'The teacup changed color' },
      { id: 'candle-missing', x: 392, y: 352, radius: 44, label: 'A cake candle vanished' },
      { id: 'cat-bow', x: 104, y: 476, radius: 44, label: "The cat's bow changed color" },
    ],
  },
];

/** The set of difference ids the right-hand picture is painted with. */
export function changedDifferenceIds(level) {
  return new Set(level.differences.map((difference) => difference.id));
}

/** Differences in this level that the player has not found yet. */
export function remainingDifferences(level, foundIds) {
  return level.differences.filter((difference) => !foundIds.has(difference.id));
}

/** How many differences are still hiding in this level. */
export function remainingDifferenceCount(level, foundIds) {
  return remainingDifferences(level, foundIds).length;
}

/**
 * Find the unfound difference nearest to a panel-local click point, or null
 * when the click missed every difference (a wrong click). Already-found
 * differences are ignored, so clicking a marked ring again is not punished
 * as a miss by the caller, which checks found markers separately.
 */
export function findDifferenceAt(level, foundIds, localX, localY) {
  let bestMatch = null;
  let bestDistance = Infinity;
  for (const difference of level.differences) {
    if (foundIds.has(difference.id)) continue;
    const points = [{ x: difference.x, y: difference.y }];
    if (difference.alternateX !== undefined) {
      points.push({ x: difference.alternateX, y: difference.alternateY });
    }
    for (const point of points) {
      const distance = Math.hypot(localX - point.x, localY - point.y);
      if (distance <= difference.radius && distance < bestDistance) {
        bestMatch = difference;
        bestDistance = distance;
      }
    }
  }
  return bestMatch;
}

/** True when the click landed on an already-found difference marker. */
export function clickedFoundDifference(level, foundIds, localX, localY) {
  for (const difference of level.differences) {
    if (!foundIds.has(difference.id)) continue;
    const points = [{ x: difference.x, y: difference.y }];
    if (difference.alternateX !== undefined) {
      points.push({ x: difference.alternateX, y: difference.alternateY });
    }
    for (const point of points) {
      if (Math.hypot(localX - point.x, localY - point.y) <= difference.radius) return true;
    }
  }
  return false;
}
