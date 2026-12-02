// The garden's state: one fresh game, and the shapes a plot and a crop take.
import { CROPS, GRID, SEASON_DAYS, START_COINS, CAN_CAPACITY } from './config.js';

export const TOOLS = ['plant', 'water', 'harvest', 'compost', 'hand'];
export const TOOL_LABELS = {
  plant: 'Plant', water: 'Watering can', harvest: 'Harvest basket', compost: 'Compost', hand: 'Hand',
};

/** An empty bed: damp soil, no crop, no grub, no compost. */
export function emptyPlot() {
  return { crop: null, moisture: 35, compost: 0, grub: false };
}

/** A fresh game: coins, seeds, the 24 beds, the can, the calendar and the log. */
export function createGame() {
  const plots = [];
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) plots.push(emptyPlot());
  const seeds = {};
  for (const crop of CROPS) seeds[crop.id] = 2;
  seeds.lettuce = 4;
  const harvest = {};
  for (const crop of CROPS) harvest[crop.id] = 0;
  return {
    screen: 'title',
    day: 1,
    coins: START_COINS,
    seeds,
    harvest,
    earned: 0,
    plots,
    can: CAN_CAPACITY,
    tool: 'plant',
    seed: 'radish',
    hover: -1,
    message: 'Welcome to Sunhollow! Pick a seed, plant it, water it.',
    log: [],
    over: false,
    stars: 0,
    season: SEASON_DAYS,
    grubsCleared: 0,
  };
}

/** The crop definition for an id, or null. */
export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

/** How far along a crop is: 0 sprout, 1 growing, 2 nearly ripe, 3 ripe. */
export function growthStage(plot) {
  if (!plot.crop) return -1;
  const def = cropById(plot.crop.id);
  const ratio = plot.crop.growth / def.days;
  if (ratio >= 1) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.33) return 1;
  return 0;
}

/** True when the crop can be picked today. */
export function isRipe(plot) {
  return plot.crop !== null && growthStage(plot) === 3;
}

/** Coins a ripe crop sells for today (the Fair doubles its favourites). */
export function sellPrice(game, cropId) {
  const def = cropById(cropId);
  if (game.day === 8 && ['berry', 'melon'].includes(cropId)) return def.sell * 2;
  return def.sell;
}
