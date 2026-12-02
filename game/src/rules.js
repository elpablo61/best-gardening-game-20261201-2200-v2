// The garden's rules: planting, watering, harvesting, compost, grubs, and the day.
// Water and soil carry between days: moisture falls slowly, compost stays until harvest.
import { CAN_CAPACITY, COMPOST_COST, CROPS, FAIR_DAY, RAIN_DAYS, SEASON_DAYS } from './config.js';
import { cropById, isRipe, sellPrice } from './state.js';

/** Write a line to the game's message log (newest first, kept short). */
export function say(game, text) {
  game.message = text;
  game.log.unshift(text);
  if (game.log.length > 4) game.log.length = 4;
}

/** Plant the selected seed in an empty bed. */
export function plantSeed(game, index) {
  const plot = game.plots[index];
  if (!plot || plot.crop) return false;
  if (game.seeds[game.seed] <= 0) { say(game, `No ${cropById(game.seed).name} seeds left — buy more in the shop.`); return false; }
  game.seeds[game.seed] -= 1;
  plot.crop = { id: game.seed, growth: 0 };
  plot.moisture = Math.max(plot.moisture, 30);
  say(game, `Planted ${cropById(game.seed).name}. Water it so it grows!`);
  return true;
}

/** Pour the can on a bed: +55 moisture, one splash of water. */
export function waterPlot(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  if (game.can <= 0) { say(game, 'The can is empty — click the pond to refill it.'); return false; }
  game.can -= 1;
  plot.moisture = Math.min(100, plot.moisture + 55);
  say(game, 'Splashed! Damp soil carries into tomorrow.');
  return true;
}

/** Pick a ripe crop: coins now, one more in the harvest basket. */
export function harvestPlot(game, index) {
  const plot = game.plots[index];
  if (!plot || !isRipe(plot)) return false;
  const price = sellPrice(game, plot.crop.id);
  const def = cropById(plot.crop.id);
  game.coins += price;
  game.earned += price;
  game.harvest[plot.crop.id] += 1;
  plot.crop = null;
  plot.moisture = Math.max(10, plot.moisture - 10);
  plot.compost = Math.max(0, plot.compost - 1);
  say(game, `Harvested ${def.name} for ${price} coins${game.day === FAIR_DAY ? ' — Fair price!' : ''}.`);
  return true;
}

/** Spread compost on a bed: it feeds the next crop and holds water longer. */
export function compostPlot(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  if (game.coins < COMPOST_COST) { say(game, `Compost costs ${COMPOST_COST} coins.`); return false; }
  if (plot.compost >= 2) { say(game, 'That bed is rich enough already.'); return false; }
  game.coins -= COMPOST_COST;
  plot.compost += 1;
  plot.moisture = Math.min(100, plot.moisture + 15);
  say(game, 'Compost spread — this bed will grow faster.');
  return true;
}

/** Shoo a grub off a crop with the hand. */
export function shooGrub(game, index) {
  const plot = game.plots[index];
  if (!plot || !plot.grub) return false;
  plot.grub = false;
  game.grubsCleared += 1;
  say(game, 'Grub shooed! The crop can grow again.');
  return true;
}

/** Buy one seed of a crop from the shop. */
export function buySeed(game, cropId) {
  const def = cropById(cropId);
  if (!def) return false;
  if (game.coins < def.cost) { say(game, `Not enough coins for ${def.name} seeds.`); return false; }
  game.coins -= def.cost;
  game.seeds[cropId] += 1;
  game.seed = cropId;
  say(game, `Bought ${def.name} seed. Plant it with the trowel.`);
  return true;
}

/** Apply the tool in hand to a bed. Returns true when something happened. */
export function applyTool(game, index) {
  const plot = game.plots[index];
  if (!plot) return false;
  if (plot.grub && game.tool !== 'hand') {
    say(game, 'A grub is nibbling this crop — use the Hand to shoo it first!');
    return false;
  }
  if (game.tool === 'plant') return plantSeed(game, index);
  if (game.tool === 'water') return waterPlot(game, index);
  if (game.tool === 'harvest') return harvestPlot(game, index);
  if (game.tool === 'compost') return compostPlot(game, index);
  return shooGrub(game, index);
}

/** Refill the watering can at the pond. */
export function refillCan(game) {
  if (game.can >= CAN_CAPACITY) { say(game, 'The can is already full.'); return false; }
  game.can = CAN_CAPACITY;
  say(game, 'Can refilled at the pond — cold spring water.');
  return true;
}

/**
 * End the day: crops grow on damp soil, soil dries, rain soaks the beds,
 * a grub may arrive, and the season's calendar turns.
 */
export function endDay(game, rng) {
  if (game.over) return;
  const raining = RAIN_DAYS.includes(game.day);
  for (const plot of game.plots) {
    if (raining) plot.moisture = 90;
    if (plot.crop) {
      if (plot.grub) {
        // A nibbled crop stalls for the day.
      } else if (plot.moisture >= 25) {
        // One day of growth; a wet, composted bed grows twice as fast.
        let gain = 1;
        if (plot.moisture >= 65 && plot.compost > 0) gain += 1;
        plot.crop.growth = Math.min(cropById(plot.crop.id).days, plot.crop.growth + gain);
      }
    }
    const dry = plot.compost > 0 ? 18 : 30;
    plot.moisture = Math.max(0, plot.moisture - (raining ? 0 : dry));
  }
  // One grub may sneak in overnight, on a growing crop.
  if (rng() < 0.3) {
    const growing = game.plots.map((p, i) => (p.crop && !p.grub ? i : -1)).filter((i) => i >= 0);
    if (growing.length > 0) {
      const target = growing[Math.floor(rng() * growing.length)];
      game.plots[target].grub = true;
    }
  }
  game.can = Math.min(CAN_CAPACITY, game.can + 4);
  game.day += 1;
  if (game.day > SEASON_DAYS) {
    game.over = true;
    game.stars = game.earned >= 260 ? 3 : game.earned >= 170 ? 2 : game.earned >= 90 ? 1 : 0;
    say(game, `Season over! You earned ${game.earned} coins.`);
  } else if (game.day === FAIR_DAY) {
    say(game, 'The Sunpetal Fair is today — Moonberry and Sunmelon pay DOUBLE!');
  } else if (RAIN_DAYS.includes(game.day)) {
    say(game, 'Rain today — every bed is soaked, no watering needed.');
  } else {
    say(game, `Day ${game.day} of ${SEASON_DAYS}. The garden wakes up.`);
  }
}

/** Coins still growing in the beds, for the season tally. */
export function standingValue(game) {
  let total = 0;
  for (const plot of game.plots) {
    if (plot.crop) total += cropById(plot.crop.id).sell;
  }
  return total;
}

export { CROPS };
