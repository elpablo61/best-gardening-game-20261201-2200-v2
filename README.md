# Sunhollow Garden

[![Sunhollow Garden](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Rank](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Entries](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200-v2/entries.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)
[![Reward](https://make.fun/badge/best-gardening-game-20261201-2200/elpablo61/best-gardening-game-20261201-2200-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200)

A complete, original gardening game for the **best-gardening-game-20261201-2200** bounty. One hillside garden, 24 beds, six original crops, and a single 12-day Sunseason where every choice matters.

## How it plays

- **Plant** seeds in the beds (Cloud Lettuce, Dawn Radish, Star Carrot, Moonberry, Sunmelon, Ember Pepper) — each ripens on its own schedule, from 1 day to 5.
- **Water** with the can. Damp soil carries between days: watered crops grow, dry crops stall. The pond refills the can free.
- **Compost** a bed and it grows twice as fast while wet, and dries slower.
- **Harvest** ripe crops for coins. Ripe crops glow gold and show their price.
- **Grubs** sneak in overnight and stall a crop until you shoo them with the Hand.
- **The season decides**: rain on Days 4–5 soaks every bed free, and the **Sunpetal Fair on Day 8 pays double** for Moonberry and Sunmelon — plant the slow ones early, or cash in fast.
- **End the day** (Space) and watch the garden grow. The season ends on Day 12 with a star tally.

## Controls

Mouse to plant, water, harvest and pick · `1–6` pick a seed · `Q/W/E/R/T` pick a tool (Plant / Water / Harvest / Compost / Hand) · `Space` ends the day · `R` restarts after the season ends.

## Play it

```sh
node serve.ts
# open http://localhost:8091
```

No build step, no network: `game/index.html` plus its modules under `game/src/` run from any static server.

## Layout

- `game/index.html` — the page and canvas
- `game/src/config.js` — crops, season, palette
- `game/src/state.js` — fresh game, plots, growth stages
- `game/src/rules.js` — planting, watering, harvest, compost, grubs, end of day
- `game/src/plants.js` — how each crop looks at every stage
- `game/src/render.js` — top bar, seed shop, beds, calendar, pond, tool belt
- `game/src/input.js` — mouse and keyboard
- `game/src/audio.js` — synthesised garden sounds (WebAudio, no files)
- `game/src/shots.js` — the three screenshot scenes (`?shot=start|play|end`)
- `game/src/main.js` — boot and frame loop
- `game/src/random.js` — seeded random for deterministic scenes
- `main.ts` — the make.fun entry program (copies `game/` + `screenshots/` to `/output`, writes `dossier.json`)
- `screenshots/` — 1-fair (cover), 2-growth, 3-start, real renders of the game

## License

MIT — see [LICENSE](LICENSE).
