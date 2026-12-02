// Sunhollow Garden: boot the canvas, run the frame loop, stage screenshots.
// ?shot=start|play|end&seed=N renders one fixed scene instead of the title.
import { VIEW } from './config.js';
import { createGame } from './state.js';
import { drawGame } from './render.js';
import { bindInput } from './input.js';
import { stageShot } from './shots.js';
import { mulberry32 } from './random.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seed = Number(params.get('seed') || 7);

let game = createGame();
const rng = mulberry32(seed);
const bound = bindInput(canvas, game, rng);
game = bound.game;

let mouse = { x: 640, y: 360 };
if (shot) {
  // A screenshot scene: stage it, park the mouse over a bed with the can,
  // and draw one frame at once so a headless screenshot catches it.
  const staged = stageShot(shot, seed, game);
  mouse = { x: staged.x, y: staged.y };
  bound.ui.mouse = mouse;
  game.hover = staged.bed;
  drawGame(ctx, game, { mouse, time: 0 });
} else {
  const status = document.getElementById('status');
  /** One frame: advance the clock and draw. */
  function frame(time) {
    bound.ui.time = time;
    const current = bound.game;
    drawGame(ctx, current, bound.ui);
    if (status) status.textContent = current.message;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
