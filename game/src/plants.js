// How each crop looks at every stage, drawn with canvas shapes only.
// Stage 0 sprout, 1 growing, 2 nearly ripe, 3 ripe and ready to pick.
import { PALETTE } from './config.js';

/** A single leaf, tilted by `lean`, in `color`. */
function leaf(ctx, x, y, len, lean, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(0, -len / 2, len * 0.28, len / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A round fruit or berry. */
function fruit(ctx, x, y, r, color, shine = '#fff8e0') {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = shine;
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.3, r * 0.28, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw `cropId` at `stage`, centred at (x, y) — y is the soil line. */
export function drawPlant(ctx, cropId, stage, x, y, sway) {
  const w = Math.sin(sway) * 2;
  ctx.save();
  ctx.translate(w, 0);
  if (stage === 0) {
    // Two baby leaves, whatever the crop.
    leaf(ctx, x - 4, y - 4, 12, -0.5, '#7fb069');
    leaf(ctx, x + 4, y - 4, 12, 0.5, '#5c9a5e');
    ctx.restore();
    return;
  }
  if (cropId === 'lettuce') {
    const r = stage === 3 ? 22 : stage === 2 ? 17 : 12;
    ctx.fillStyle = stage === 3 ? '#bfe3a0' : '#8fc97e';
    for (let i = 0; i < 5; i += 1) {
      const a = -Math.PI / 2 + (i - 2) * 0.5;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * r * 0.55, y - 6 - Math.sin(a) * r * 0.4, r * 0.42, r * 0.55, a * 0.3, 0, Math.PI * 2);
      ctx.fill();
    }
    if (stage === 3) fruit(ctx, x, y - 8, 6, '#eef7d8');
  } else if (cropId === 'radish') {
    leaf(ctx, x - 6, y - 10, 18, -0.6, '#3e7d4e');
    leaf(ctx, x + 6, y - 10, 18, 0.6, '#5c9a5e');
    leaf(ctx, x, y - 14, 20, 0, '#2c5c39');
    const r = stage === 3 ? 13 : stage === 2 ? 9 : 5;
    ctx.fillStyle = '#e4576b';
    ctx.beginPath();
    ctx.arc(x, y - 2, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff0f0';
    ctx.beginPath();
    ctx.arc(x, y + r * 0.45, r * 0.7, 0, Math.PI);
    ctx.fill();
  } else if (cropId === 'carrot') {
    leaf(ctx, x - 7, y - 14, 20, -0.7, '#3e7d4e');
    leaf(ctx, x + 7, y - 14, 20, 0.7, '#5c9a5e');
    leaf(ctx, x, y - 18, 22, 0, '#7fb069');
    const h = stage === 3 ? 16 : stage === 2 ? 11 : 6;
    ctx.fillStyle = '#ef8f3c';
    ctx.beginPath();
    ctx.moveTo(x - 7, y - 2);
    ctx.lineTo(x + 7, y - 2);
    ctx.lineTo(x, y - 2 + h);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#ffd9a0';
    ctx.fillRect(x - 6, y, 12, 2);
  } else if (cropId === 'berry') {
    ctx.strokeStyle = '#2c5c39';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 8, y - 16, x - 4, y - 26);
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8, y - 16, x + 5, y - 26);
    ctx.stroke();
    leaf(ctx, x - 6, y - 12, 14, -0.9, '#3e7d4e');
    leaf(ctx, x + 6, y - 12, 14, 0.9, '#5c9a5e');
    const n = stage === 3 ? 5 : stage === 2 ? 3 : 1;
    const spots = [[-6, -26], [4, -28], [0, -20], [-2, -30], [8, -22]];
    for (let i = 0; i < n; i += 1) fruit(ctx, x + spots[i][0], y + spots[i][1], stage === 3 ? 6 : 4.5, '#7a4a9e', '#c9a7e0');
  } else if (cropId === 'melon') {
    leaf(ctx, x - 12, y - 8, 20, -0.8, '#3e7d4e');
    leaf(ctx, x + 12, y - 8, 20, 0.8, '#5c9a5e');
    leaf(ctx, x, y - 14, 22, 0, '#2c5c39');
    if (stage >= 2) {
      fruit(ctx, x + 10, y - 4, stage === 3 ? 12 : 8, '#e9b44c');
      ctx.strokeStyle = '#b98a2e';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x + 10, y - 4, stage === 3 ? 8 : 5, 0.4, Math.PI - 0.4);
      ctx.stroke();
    }
    if (stage === 3) fruit(ctx, x - 12, y - 2, 8, '#f2cd6b');
  } else if (cropId === 'pepper') {
    ctx.strokeStyle = '#2c5c39';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 24);
    ctx.stroke();
    leaf(ctx, x - 8, y - 12, 16, -0.8, '#3e7d4e');
    leaf(ctx, x + 8, y - 12, 16, 0.8, '#5c9a5e');
    const n = stage === 3 ? 3 : stage === 2 ? 2 : 0;
    const spots = [[-9, -6], [9, -8], [0, -4]];
    for (let i = 0; i < n; i += 1) {
      ctx.fillStyle = stage === 3 ? '#e4572e' : '#d97b4a';
      ctx.beginPath();
      ctx.ellipse(x + spots[i][0], y + spots[i][1], 5, 8, spots[i][0] * 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

/** A grub nibbling a crop: a brown blob with angry eyes. */
export function drawGrub(ctx, x, y) {
  ctx.fillStyle = '#8a5a34';
  ctx.beginPath();
  ctx.ellipse(x, y - 6, 9, 6, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a2a1c';
  ctx.beginPath();
  ctx.arc(x + 5, y - 8, 1.6, 0, Math.PI * 2);
  ctx.arc(x + 5, y - 4, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e4572e';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('!', x + 12, y - 16);
}
export { PALETTE };
