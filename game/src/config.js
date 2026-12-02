// Sunhollow Garden: every number the rules and the drawing share.
// A hillside garden of 24 beds over one 12-day Sunseason.
export const VIEW = { width: 1280, height: 720 };
export const GRID = { cols: 6, rows: 4, x: 224, y: 76, w: 776, gap: 10 };
export const SEASON_DAYS = 12;
export const START_COINS = 40;
export const CAN_CAPACITY = 12;
export const COMPOST_COST = 3;

// One crop: what it costs, how many watered days it needs, what it sells for.
export const CROPS = [
  { id: 'lettuce', name: 'Cloud Lettuce', cost: 2, days: 1, sell: 5,  key: '1', blurb: 'Ready tomorrow' },
  { id: 'radish',  name: 'Dawn Radish',   cost: 3, days: 2, sell: 8,  key: '2', blurb: 'Quick and pink' },
  { id: 'carrot',  name: 'Star Carrot',   cost: 4, days: 3, sell: 12, key: '3', blurb: 'Sweet at dusk' },
  { id: 'berry',   name: 'Moonberry',     cost: 6, days: 3, sell: 18, key: '4', blurb: 'Fair favourite' },
  { id: 'melon',   name: 'Sunmelon',      cost: 8, days: 4, sell: 24, key: '5', blurb: 'Fair favourite' },
  { id: 'pepper',  name: 'Ember Pepper',  cost: 10, days: 5, sell: 32, key: '6', blurb: 'Slow, worth it' },
];
export const FAIR_CROPS = ['berry', 'melon'];
export const FAIR_DAY = 8;
export const RAIN_DAYS = [4, 5];

// The season's calendar: what each day brings.
export function dayEvent(day) {
  if (day === FAIR_DAY) return { label: 'Sunpetal Fair', kind: 'fair' };
  if (RAIN_DAYS.includes(day)) return { label: 'Free water for all beds', kind: 'rain' };
  if (day === SEASON_DAYS) return { label: 'Last Harvest', kind: 'last' };
  if (day === 1) return { label: 'Planting Day', kind: 'plant' };
  return { label: '', kind: 'sun' };
}

// The garden's own palette: cream paper, moss leaf, terracotta beds, gold sun.
export const PALETTE = {
  paper: '#fff3d6', panel: '#fffaec', ink: '#3a2a1c', muted: '#8a6f52',
  leaf: '#3e7d4e', leafDark: '#2c5c39', leafLight: '#7fb069',
  soil: '#6b4226', soilDark: '#4e2e1a', soilLight: '#8a5a34',
  terra: '#c96f4a', gold: '#e9b44c', sky: '#bfe3dd', plum: '#7a4a6e',
  water: '#4a90c2', ripe: '#e4572e', line: '#d9c39a',
};
