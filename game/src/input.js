// Mouse and keyboard: tools, seeds, beds, the pond and the End Day button.
import { CROPS, GRID, SEASON_DAYS } from './config.js';
import { createGame } from './state.js';
import { applyTool, buySeed, endDay, refillCan, say } from './rules.js';
import { endDayRect, inBox, plotRect, pondRect, shopBuyRect, shopRowRect, toolRect } from './render.js';
import { playCoins, playDay, playHarvest, playPlant, playWater, unlockAudio } from './audio.js';

/** Which bed, if any, the point (x, y) is over. */
export function bedAt(x, y) {
  for (let i = 0; i < GRID.cols * GRID.rows; i += 1) {
    if (inBox(plotRect(i), x, y)) return i;
  }
  return -1;
}

/** Which seed-shop row, if any, the point is over. */
export function shopRowAt(x, y) {
  for (let k = 0; k < CROPS.length; k += 1) {
    if (inBox(shopRowRect(k), x, y)) return k;
  }
  return -1;
}

/** Which tool button, if any, the point is over. */
export function toolAt(x, y) {
  const tools = ['plant', 'water', 'harvest', 'compost', 'hand'];
  for (let i = 0; i < tools.length; i += 1) {
    if (inBox(toolRect(i), x, y)) return tools[i];
  }
  return null;
}

const TOOL_KEYS = { q: 'plant', w: 'water', e: 'harvest', r: 'compost', t: 'hand' };

/**
 * Wire the canvas up: returns the UI object the renderer reads
 * (mouse position and clock) and the live game object.
 */
export function bindInput(canvas, game, rng) {
  const ui = { mouse: { x: 640, y: 360 }, time: 0 };
  let current = game;

  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function startGame() {
    if (current.screen === 'title') {
      current.screen = 'play';
      say(current, 'Day 1 — plant something, then water it!');
      unlockAudio();
    }
  }

  canvas.addEventListener('mousemove', (event) => {
    const p = canvasPoint(event);
    ui.mouse = p;
    current.hover = bedAt(p.x, p.y);
  });

  canvas.addEventListener('click', (event) => {
    unlockAudio();
    const p = canvasPoint(event);
    ui.mouse = p;
    if (current.screen === 'title') { startGame(); return; }
    if (current.over) return;
    if (inBox(endDayRect(), p.x, p.y)) { finishDay(); return; }
    if (inBox(pondRect(), p.x, p.y)) { refillCan(current); return; }
    const tool = toolAt(p.x, p.y);
    if (tool) { current.tool = tool; say(current, `Tool: ${tool}.`); return; }
    const buy = shopRowAt(p.x, p.y);
    if (buy >= 0) {
      if (inBox(shopBuyRect(buy), p.x, p.y)) {
        if (buySeed(current, CROPS[buy].id)) playCoins();
      } else {
        current.seed = CROPS[buy].id;
        say(current, `${CROPS[buy].name} selected — plant it in an empty bed.`);
      }
      return;
    }
    const bed = bedAt(p.x, p.y);
    if (bed >= 0) {
      const before = current.coins;
      const did = applyTool(current, bed);
      if (did) {
        if (current.tool === 'plant') playPlant();
        else if (current.tool === 'water') playWater();
        else if (current.tool === 'harvest') playHarvest();
        if (current.coins > before) playCoins();
      }
    }
  });

  function finishDay() {
    if (current.over) return;
    endDay(current, rng);
    playDay();
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    const key = event.key.toLowerCase();
    if (key === ' ') { event.preventDefault(); if (current.screen === 'play') finishDay(); return; }
    if (key === 'r' && current.over) { current = createGame(); current.screen = 'play'; return; }
    if (key === 'enter' && current.screen === 'title') { startGame(); return; }
    if (current.screen !== 'play' || current.over) return;
    const crop = CROPS.find((c) => c.key === key);
    if (crop) { current.seed = crop.id; current.tool = 'plant'; say(current, `${crop.name} selected.`); return; }
    if (TOOL_KEYS[key]) { current.tool = TOOL_KEYS[key]; say(current, `Tool: ${current.tool}.`); }
  });

  return {
    ui,
    get game() { return current; },
    set game(next) { current = next; },
  };
}

export { SEASON_DAYS };
