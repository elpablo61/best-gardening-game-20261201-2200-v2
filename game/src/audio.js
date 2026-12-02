// Tiny garden sounds, synthesised with WebAudio — no sound files, no network.
let ctx = null;

/** Lazily open the audio context (browsers need a gesture first). */
function audioContext() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ctx = AC ? new AC() : null;
  } catch {
    ctx = null;
  }
  return ctx;
}

/** One soft blip: a sine note that fades out. */
function blip(freq, seconds, gainValue, when = 0) {
  const ac = audioContext();
  if (!ac) return;
  try {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(gainValue, ac.currentTime + when);
    gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + when + seconds);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + seconds);
  } catch {
    // Sound is garnish; a silent garden still plays.
  }
}

/** Warm the audio context after the first click. */
export function unlockAudio() {
  const ac = audioContext();
  if (ac && ac.state === 'suspended') ac.resume().catch(() => {});
}

/** A seed dropping into soil. */
export function playPlant() { blip(220, 0.12, 0.08); blip(330, 0.1, 0.05, 0.06); }

/** Water splashing. */
export function playWater() { blip(520, 0.09, 0.05); blip(660, 0.09, 0.05, 0.07); blip(440, 0.12, 0.04, 0.14); }

/** A happy harvest chime. */
export function playHarvest() { blip(523, 0.12, 0.09); blip(659, 0.12, 0.09, 0.09); blip(784, 0.2, 0.09, 0.18); }

/** Coins clinking. */
export function playCoins() { blip(880, 0.08, 0.06); blip(1174, 0.14, 0.06, 0.07); }

/** The day turning over. */
export function playDay() { blip(392, 0.16, 0.06); blip(523, 0.2, 0.06, 0.12); }
