// Everything the player sees: the top bar, seed shop, beds, calendar, pond and tool belt.
// The beds are the hero — big soil rows in the middle, panels tucked to the sides.
import { CROPS, FAIR_DAY, GRID, PALETTE, RAIN_DAYS, SEASON_DAYS, VIEW, dayEvent } from './config.js';
import { cropById, growthStage, isRipe, sellPrice } from './state.js';
import { drawGrub, drawPlant } from './plants.js';

const LEFT = { x: 8, y: 64, w: 200, h: 564 };
const RIGHT = { x: 1008, y: 64, w: 264, h: 564 };
const PLOT_W = 121;
const PLOT_H = 130;

/** Pixel box of bed `index` (0-23, row by row). */
export function plotRect(index) {
  const col = index % GRID.cols;
  const row = Math.floor(index / GRID.cols);
  return {
    x: GRID.x + col * (PLOT_W + GRID.gap),
    y: GRID.y + row * (PLOT_H + GRID.gap),
    w: PLOT_W, h: PLOT_H,
  };
}

/** Pixel box of seed-shop row `k`. */
export function shopRowRect(k) {
  return { x: LEFT.x + 8, y: 108 + k * 74, w: LEFT.w - 16, h: 66 };
}

/** Pixel box of the BUY button on seed-shop row `k`. */
export function shopBuyRect(k) {
  const r = shopRowRect(k);
  return { x: r.x + r.w - 52, y: r.y + 34, w: 44, h: 24 };
}

/** Pixel box of tool button `i` in the bottom belt. */
export function toolRect(i) {
  return { x: 224 + i * 118, y: 664, w: 110, h: 42 };
}

/** Pixel box of the End Day button. */
export function endDayRect() {
  return { x: 1008, y: 664, w: 264, h: 42 };
}

/** Pixel box of the pond in the right panel. */
export function pondRect() {
  return { x: RIGHT.x + 8, y: 500, w: RIGHT.w - 16, h: 52 };
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function inBox(b, x, y) {
  return x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h;
}

/** A soft panel with a thin outline. */
function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

/** A gold coin, drawn. */
function drawCoin(ctx, x, y, r) {
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#b98a2e';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#8a6a1c';
  ctx.font = `bold ${Math.round(r * 1.1)}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('c', x, y + 1);
}

/** A water drop, drawn. */
function drawDrop(ctx, x, y, s, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - s);
  ctx.quadraticCurveTo(x + s * 0.85, y + s * 0.2, x, y + s * 0.85);
  ctx.quadraticCurveTo(x - s * 0.85, y + s * 0.2, x, y - s);
  ctx.fill();
}

/** The watering can, drawn in the player's hand at the mouse. */
export function drawWateringCan(ctx, x, y, tilt) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, -16, -12, 30, 24, 7);
  ctx.fill();
  ctx.fillStyle = '#3a739e';
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.lineTo(30, -16);
  ctx.lineTo(33, -12);
  ctx.lineTo(15, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a739e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(-16, 0, 9, Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.fillStyle = '#7fb069';
  ctx.fillRect(-12, -16, 12, 4);
  ctx.restore();
  drawDrop(ctx, x + 34, y - 6, 4, '#4a90c2');
  drawDrop(ctx, x + 40, y + 2, 3, '#7fb8dd');
}

/** One bed: soil, moisture strip, compost flecks, its crop, its grub. */
function drawPlot(ctx, game, index, time, mouse) {
  const r = plotRect(index);
  const plot = game.plots[index];
  const hovered = game.hover === index;
  ctx.fillStyle = hovered ? '#7d5230' : PALETTE.soil;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.fillStyle = PALETTE.soilDark;
  for (let row = 0; row < 3; row += 1) {
    ctx.beginPath();
    ctx.ellipse(r.x + 18 + row * 40, r.y + 26 + row * 34, 22, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Moisture strip along the bottom: blue when damp, pale when thirsty.
  const mw = (r.w - 16) * (plot.moisture / 100);
  ctx.fillStyle = '#3a2a1c';
  roundRect(ctx, r.x + 8, r.y + r.h - 14, r.w - 16, 8, 4);
  ctx.fill();
  ctx.fillStyle = plot.moisture >= 25 ? '#4a90c2' : '#c9a06a';
  if (mw > 4) { roundRect(ctx, r.x + 8, r.y + r.h - 14, mw, 8, 4); ctx.fill(); }
  if (plot.compost > 0) {
    ctx.fillStyle = '#e9b44c';
    for (let i = 0; i < plot.compost; i += 1) {
      ctx.beginPath();
      ctx.arc(r.x + 16 + i * 12, r.y + 12, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  if (plot.crop) {
    const stage = growthStage(plot);
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h - 26;
    if (stage === 3) {
      ctx.strokeStyle = '#e9b44c';
      ctx.lineWidth = 2.5;
      roundRect(ctx, r.x + 3, r.y + 3, r.w - 6, r.h - 6, 8);
      ctx.stroke();
    }
    drawPlant(ctx, plot.crop.id, stage, cx, cy, time / 900 + index);
    if (plot.grub) drawGrub(ctx, cx + 18, cy - 4);
    if (plot.moisture < 25 && stage < 3) {
      ctx.fillStyle = '#fff3d6';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('thirsty!', r.x + 10, r.y + 18);
    }
    if (stage === 3) {
      const label = `READY ${sellPrice(game, plot.crop.id)}c`;
      ctx.font = 'bold 11px sans-serif';
      const tw = ctx.measureText(label).width;
      ctx.fillStyle = '#fff3d6';
      roundRect(ctx, cx - tw / 2 - 5, r.y + 6, tw + 10, 16, 7);
      ctx.fill();
      ctx.fillStyle = '#3a2a1c';
      ctx.textAlign = 'center';
      ctx.fillText(label, cx, r.y + 18);
    }
  } else {
    ctx.fillStyle = 'rgba(255,243,214,0.55)';
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('empty bed', r.x + r.w / 2, r.y + r.h / 2);
  }
  if (hovered) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    roundRect(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
  }
  void mouse;
}

/** The top bar: title, day and season, coins, water. */
function drawTopBar(ctx, game) {
  ctx.fillStyle = PALETTE.leafDark;
  ctx.fillRect(0, 0, VIEW.width, 56);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('Sunhollow Garden', 16, 30);
  const ev = dayEvent(game.day);
  ctx.font = '15px sans-serif';
  ctx.textAlign = 'center';
  const weather = RAIN_DAYS.includes(game.day) ? 'Rain' : game.day === FAIR_DAY ? 'Fair day' : 'Sunny';
  ctx.fillText(`Day ${game.day} of ${SEASON_DAYS}  ·  Sunseason  ·  ${weather}${ev.label ? ' — ' + ev.label : ''}`, 640, 30);
  ctx.textAlign = 'left';
  drawCoin(ctx, 1022, 29, 11);
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 17px sans-serif';
  ctx.fillText(`${game.coins} coins`, 1038, 30);
  drawDrop(ctx, 1152, 26, 9, '#7fb8dd');
  ctx.fillText(`${game.can}/12 water`, 1166, 30);
}

/** The seed shop: six crops, price, days, stock, BUY. */
function drawSeedShop(ctx, game) {
  panel(ctx, LEFT.x, LEFT.y, LEFT.w, LEFT.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('Seed shop', LEFT.x + 10, LEFT.y + 24);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px sans-serif';
  ctx.fillText('Click a row to pick it,', LEFT.x + 10, LEFT.y + 42);
  ctx.fillText('BUY for one more seed.', LEFT.x + 10, LEFT.y + 58);
  CROPS.forEach((crop, k) => {
    const r = shopRowRect(k);
    const selected = game.seed === crop.id;
    ctx.fillStyle = selected ? '#f7e3ac' : '#fffdf4';
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.gold : PALETTE.line;
    ctx.lineWidth = selected ? 2.5 : 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px sans-serif';
    ctx.fillText(`${crop.key}. ${crop.name}`, r.x + 8, r.y + 18);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '12px sans-serif';
    const price = sellPrice(game, crop.id);
    const fair = price !== crop.sell ? ' · Fair x2' : '';
    ctx.fillText(`${crop.days}d · sells ${price}c${fair} · x${game.seeds[crop.id]}`, r.x + 8, r.y + 34);
    ctx.fillText(crop.blurb, r.x + 8, r.y + 50);
    ctx.fillStyle = game.coins >= crop.cost ? PALETTE.leaf : '#b09a7e';
    const buy = shopBuyRect(k);
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    ctx.fillStyle = '#fff3d6';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`BUY ${crop.cost}c`, buy.x + buy.w / 2, buy.y + 16);
    ctx.textAlign = 'left';
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '12px sans-serif';
  ctx.fillText('Tip: plant slow crops early —', LEFT.x + 10, LEFT.y + LEFT.h - 26);
  ctx.fillText('the Fair on Day 8 doubles prices.', LEFT.x + 10, LEFT.y + LEFT.h - 10);
}

/** The season calendar, harvest basket and pond. */
function drawRightPanel(ctx, game) {
  panel(ctx, RIGHT.x, RIGHT.y, RIGHT.w, RIGHT.h);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('Season calendar', RIGHT.x + 10, RIGHT.y + 24);
  const cw = 78;
  const ch = 44;
  for (let d = 1; d <= SEASON_DAYS; d += 1) {
    const col = (d - 1) % 3;
    const row = Math.floor((d - 1) / 3);
    const x = RIGHT.x + 10 + col * (cw + 6);
    const y = RIGHT.y + 36 + row * (ch + 6);
    const ev = dayEvent(d);
    ctx.fillStyle = d === game.day ? '#f7e3ac' : ev.kind === 'rain' ? '#dceef7' : ev.kind === 'fair' ? '#fbeecb' : '#fffdf4';
    roundRect(ctx, x, y, cw, ch, 8);
    ctx.fill();
    ctx.strokeStyle = d === game.day ? PALETTE.gold : PALETTE.line;
    ctx.lineWidth = d === game.day ? 2.5 : 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`Day ${d}`, x + cw / 2, y + 17);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '11px sans-serif';
    ctx.fillText(ev.kind === 'rain' ? 'Rain' : ev.kind === 'fair' ? 'FAIR x2' : ev.kind === 'last' ? 'Last day' : 'Sunny', x + cw / 2, y + 33);
  }
  ctx.textAlign = 'left';
  const hy = RIGHT.y + 36 + 4 * 50 + 8;
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('Harvest basket', RIGHT.x + 10, hy);
  ctx.font = '12px sans-serif';
  let line = 0;
  let total = 0;
  for (const crop of CROPS) {
    const n = game.harvest[crop.id];
    total += n;
    if (n > 0) {
      ctx.fillStyle = PALETTE.ink;
      ctx.fillText(`${crop.name}  x${n}`, RIGHT.x + 10, hy + 20 + line * 16);
      line += 1;
    }
  }
  if (total === 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText('Nothing picked yet — ripe crops', RIGHT.x + 10, hy + 20);
    ctx.fillText('glow gold. Pick them!', RIGHT.x + 10, hy + 36);
  }
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`Earned this season: ${game.earned} coins`, RIGHT.x + 10, hy + 20 + Math.max(line, 2) * 16 + 6);
  const pond = pondRect();
  ctx.fillStyle = '#4a90c2';
  roundRect(ctx, pond.x, pond.y, pond.w, pond.h, 10);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Pond — click to refill the can', pond.x + pond.w / 2, pond.y + 21);
  ctx.font = '12px sans-serif';
  ctx.fillText('Free spring water, always.', pond.x + pond.w / 2, pond.y + 40);
  ctx.textAlign = 'left';
}

/** The bottom belt: five tools and the End Day button. */
function drawBottomBar(ctx, game) {
  const labels = [
    ['Q Plant', 'plant'], ['W Water', 'water'], ['E Harvest', 'harvest'], ['R Compost', 'compost'], ['T Hand', 'hand'],
  ];
  const names = { plant: 'Plant', water: 'Water', harvest: 'Harvest', compost: 'Compost', hand: 'Hand' };
  labels.forEach(([label, tool], i) => {
    const r = toolRect(i);
    const active = game.tool === tool;
    ctx.fillStyle = active ? '#f7e3ac' : PALETTE.panel;
    roundRect(ctx, r.x, r.y, r.w, r.h, 9);
    ctx.fill();
    ctx.strokeStyle = active ? PALETTE.gold : PALETTE.line;
    ctx.lineWidth = active ? 2.5 : 1;
    ctx.stroke();
    ctx.fillStyle = PALETTE.ink;
    ctx.font = 'bold 13px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, r.x + r.w / 2, r.y + 26);
    void names;
  });
  const end = endDayRect();
  ctx.fillStyle = game.over ? '#b09a7e' : PALETTE.terra;
  roundRect(ctx, end.x, end.y, end.w, end.h, 9);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 15px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(game.over ? 'Season over' : 'End Day  (Space)', end.x + end.w / 2, end.y + 27);
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'italic 13px sans-serif';
  ctx.fillText(game.message, 224, 652);
}

/** The title screen over the garden. */
function drawTitle(ctx, game) {
  ctx.fillStyle = 'rgba(58,42,28,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 340, 110, 600, 470);
  ctx.fillStyle = PALETTE.ink;
  ctx.textAlign = 'center';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText('Sunhollow Garden', 640, 175);
  ctx.font = '16px sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('A hillside garden, one 12-day Sunseason, and your two hands.', 640, 205);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '15px sans-serif';
  const lines = [
    'Plant seeds in the beds, water them, and pick them ripe.',
    'Water and compost carry between days — damp soil grows,',
    'dry soil stalls. Rain on Days 4–5 soaks every bed free.',
    'The Sunpetal Fair on Day 8 pays DOUBLE for Moonberry',
    'and Sunmelon: plant the slow ones early, or cash in fast.',
    'Grubs nibble overnight — shoo them with the Hand.',
  ];
  lines.forEach((line, i) => ctx.fillText(line, 640, 245 + i * 24));
  ctx.fillStyle = PALETTE.terra;
  roundRect(ctx, 490, 410, 300, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Click to start gardening', 640, 443);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px sans-serif';
  ctx.fillText('Mouse to plant, water & pick  ·  1–6 seeds  ·  Q/W/E/R/T tools  ·  Space ends the day', 640, 500);
  ctx.fillText('Keys: 1–6 pick a seed, Q/W/E/R/T pick a tool, Space ends the day, R restarts.', 640, 524);
  ctx.textAlign = 'left';
  void game;
}

/** The season-over screen: stars, earnings and the basket. */
function drawSeasonOver(ctx, game) {
  ctx.fillStyle = 'rgba(58,42,28,0.45)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  panel(ctx, 380, 130, 520, 430);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText('The Sunseason ends', 640, 190);
  ctx.font = '28px sans-serif';
  ctx.fillStyle = PALETTE.gold;
  ctx.fillText('★'.repeat(Math.max(1, game.stars)) + '☆'.repeat(3 - Math.max(1, game.stars)), 640, 232);
  ctx.fillStyle = PALETTE.ink;
  ctx.font = '17px sans-serif';
  ctx.fillText(`You earned ${game.earned} coins in 12 days.`, 640, 272);
  ctx.fillText(`Grubs shooed: ${game.grubsCleared}  ·  Crops still standing: ${game.plots.filter((p) => p.crop).length}`, 640, 300);
  const best = [...CROPS].sort((a, b) => game.harvest[b.id] - game.harvest[a.id])[0];
  ctx.fillText(`Best crop: ${best.name} x${game.harvest[best.id]}`, 640, 328);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px sans-serif';
  ctx.fillText('Plant slow crops early next season — the Fair rewards patience.', 640, 360);
  ctx.fillStyle = PALETTE.terra;
  roundRect(ctx, 490, 400, 300, 52, 12);
  ctx.fill();
  ctx.fillStyle = '#fff3d6';
  ctx.font = 'bold 19px sans-serif';
  ctx.fillText('Play again  (R)', 640, 433);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px sans-serif';
  ctx.fillText('3 stars at 260 coins · 2 stars at 170 · 1 star at 90', 640, 500);
  ctx.textAlign = 'left';
}

/** Draw the whole game for this frame. */
export function drawGame(ctx, game, ui) {
  ctx.fillStyle = PALETTE.paper;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#d8ecc9';
  ctx.fillRect(216, 64, 792, 564);
  drawTopBar(ctx, game);
  drawSeedShop(ctx, game);
  for (let i = 0; i < game.plots.length; i += 1) drawPlot(ctx, game, i, ui.time, ui.mouse);
  drawRightPanel(ctx, game);
  drawBottomBar(ctx, game);
  if (game.tool === 'water' && game.screen === 'play' && !game.over) {
    drawWateringCan(ctx, ui.mouse.x + 6, ui.mouse.y - 8, -0.35);
  }
  if (game.screen === 'title') drawTitle(ctx, game);
  if (game.over) drawSeasonOver(ctx, game);
}

export { inBox, LEFT, RIGHT };
