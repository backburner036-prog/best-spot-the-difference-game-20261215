# Dua Cermin Nusantara — 12 Scenes, 108 Differences, One Archipelago Hunt

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/backburner036-prog/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/backburner036-prog/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Two mirrors of the Indonesian archipelago hang side by side — but the
right-hand mirror lies. A spot-the-difference hunt across **12 scenes and
108 differences**, every picture painted by canvas code: no image files,
no audio files, no network requests, no build step.

![Borobudur at dawn, three differences found, four to go](screenshots/01-cover.png)

## The hunt

- **12 postcard scenes** — Borobudur at dawn, Bali rice terraces and split
  gate, a Solo batik market, Sunda Kelapa prau harbour, Lake Toba, a wayang
  shadow stage, Komodo Island, Mount Bromo, Prambanan spires, Raja Ampat
  karsts, Toraja saddle roofs, Malioboro at night. Difference counts climb
  7 → 11 per scene (108 total), ~34 seeded props per picture.
- **Six ways the mirror lies** — a prop vanishes, is recoloured, shifted,
  resized, its lamp toggles, or it flips. Differences live inside the scene
  props (lanterns, kites, prau sails, market umbrellas, gamelan gongs),
  never as floating stickers.
- **Cermin Gong** — three finds in a row strike the gong: its echo lights
  the quadrant hiding one remaining difference and grants +10 seconds.
- **Real stakes** — wrong click: −5s, −40 points, streak broken. Hint ring:
  −60 points. Score 100 + streak bonus per find, time bonus on completion,
  1–3 stars per scene, sequential unlocks, progress saved in localStorage.
- **Three difficulties** — Relaxed (no timer, 5 hints), Classic (150s,
  3 hints), Expert (95s, 2 hints, tighter click radius).
- **Map + Codex** — a 12-card archipelago map with live thumbnails and
  stars, plus a postcard codex gallery with the legend of the six lies.
- **Synthesized gamelan** — WebAudio pentatonic ladder that climbs with
  your streak, inharmonic gong bloom, win/lose phrases. Zero audio files.

## Controls

Mouse click marks a difference in either mirror. Keyboard: arrows/WASD move
the brass loupe, Tab swaps mirror, Enter/Space marks, H hint, N next scene,
R retry, P pause, M mute, Esc map, C codex.

## Run it

Open `game/index.html` in any desktop browser — it plays fully offline.
Deterministic staging hooks: `?shot=cover|map|codex|expert` renders the
screenshot scenes; `?autotest=1` plays the game against itself (scene and
difference counts, find/miss/hint/gong mechanics, keyboard, timer expiry,
all screens) and reports `AUTOTEST PASS n checks` on the page.

## Structure

One job per file under `game/src/`: `scenes.js` (catalogue + palettes),
`props.js` (seeded scatter + prop painters), `paint.js` (12 landmark
silhouettes + panel painter), `differences.js` (the six mutations),
`state.js` (hunt rules, Cermin Gong, save), `hud.js` (counter/timer/gong
meter), `screens.js` (map, codex, overlays), `input.js` (mouse + loupe),
`audio.js` (gamelan synth), `main.js` (loop, shot hooks, autotest).

`main.ts` (Node 22, standard library only) hands the entry in: it copies
`game/` and `screenshots/` to `MAKEFUN_OUTPUT_DIR` (or `/output`), clears
only the output's previous contents, normalises permissions, and writes
`dossier.json` via the vendored `vendor/makefun-game.ts`.

## License

MIT — see [LICENSE](LICENSE).
