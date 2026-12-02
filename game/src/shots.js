// The screenshot scenes behind ?shot=start|play|end&seed=N.
// Each one plays the real rules forward from a fresh garden with a fixed
// seed and a scripted gardener, so every frame is what a short game
// really looks like — and the same seed always gives the same frame.
import { createGame } from './state.js';
import { applyTool, buySeed, endDay, refillCan } from './rules.js';
import { mulberry32 } from './random.js';
import { plotRect } from './render.js';

/** Water every bed that holds a crop. */
function waterAll(game) {
  game.tool = 'water';
  for (let i = 0; i < game.plots.length; i += 1) {
    if (game.plots[i].crop) {
      if (game.can <= 0) refillCan(game);
      applyTool(game, i);
    }
  }
}

/** Plant `cropId` in each listed bed, buying seeds as needed. */
function plantBeds(game, cropId, beds) {
  game.tool = 'plant';
  game.seed = cropId;
  for (const bed of beds) {
    if (game.seeds[cropId] <= 0) buySeed(game, cropId);
    applyTool(game, bed);
  }
}

/** Harvest every ripe bed. */
function harvestAll(game) {
  game.tool = 'harvest';
  for (let i = 0; i < game.plots.length; i += 1) applyTool(game, i);
}

/** Harvest only the listed beds. */
function harvestBeds(game, beds) {
  game.tool = 'harvest';
  for (const bed of beds) applyTool(game, bed);
}

/**
 * Set `game` to the named scene and return where the mouse should rest
 * (over a bed, watering can in hand) for the frame.
 */
export function stageShot(name, seed, game) {
  const rng = mulberry32(seed);
  const fresh = createGame();
  Object.assign(game, fresh);
  game.screen = 'play';
  game.tool = 'water';
  // Day 1: a mixed planting — fast, slow and Fair-bound crops together.
  plantBeds(game, 'lettuce', [0, 1]);
  plantBeds(game, 'radish', [2, 3, 6]);
  plantBeds(game, 'carrot', [7, 8]);
  plantBeds(game, 'berry', [12, 13]);
  plantBeds(game, 'melon', [14, 15]);
  plantBeds(game, 'pepper', [18, 19]);
  waterAll(game);
  if (name === 'start') {
    // Early morning, Day 1: fresh sprouts, can in hand.
    const r = plotRect(7);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2, bed: 7 };
  }
  // Grow into Day 4: rain soaks the beds, sprouts become plants.
  endDay(game, rng);
  waterAll(game);
  endDay(game, rng);
  // Late planting, so Day 4 shows sprouts beside ripe crops too.
  plantBeds(game, 'pepper', [20, 21]);
  plantBeds(game, 'melon', [22, 23]);
  waterAll(game);
  endDay(game, rng);
  if (name === 'play') {
    // Day 4, rain: ripe crops, near-ripe melons and fresh sprouts.
    const r = plotRect(13);
    return { x: r.x + r.w / 2, y: r.y + r.h / 2, bed: 13 };
  }
  // Play on to the Fair on Day 8: harvest the early crops, replant,
  // and let the slow ones ripen for double Fair prices.
  harvestAll(game);
  plantBeds(game, 'lettuce', [0, 1]);
  plantBeds(game, 'radish', [2, 3]);
  plantBeds(game, 'berry', [12, 13]);
  plantBeds(game, 'melon', [14, 15]);
  plantBeds(game, 'pepper', [18, 19]);
  waterAll(game);
  endDay(game, rng);
  waterAll(game);
  endDay(game, rng);
  harvestBeds(game, [0, 1, 2, 3]);
  waterAll(game);
  endDay(game, rng);
  waterAll(game);
  endDay(game, rng);
  // Day 8, the Fair: ripe Moonberry and Sunmelon glowing gold.
  const r = plotRect(14);
  return { x: r.x + r.w / 2, y: r.y + r.h / 2, bed: 14 };
}
