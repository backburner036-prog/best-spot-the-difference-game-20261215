# best-spot-the-difference-game-20261215

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/backburner036-prog/best-spot-the-difference-game-20261215/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/backburner036-prog/best-spot-the-difference-game-20261215/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Dua Cermin Nusantara — 12 Scenes, 108 Differences, One Archipelago Hunt.**
Two near-identical pictures of the Indonesian archipelago stand side by side —
Borobudur at dawn, Bali's rice terraces, a batik market, the prau harbour,
Lake Toba, a wayang night stage, Komodo shore, Bromo's ash sea, Prambanan,
Raja Ampat, Toraja roofs and Malioboro's lamps. Ring every difference on
either picture: 7 to 11 per scene, 108 in all, hidden six ways (vanished,
recoloured, shifted, resized, lamp toggled, turned round). Three finds in a
row strike the **Cermin Gong** — its echo lights the quarter of the scene
where one last difference hides and the clock gains 10 seconds.

## Run it

```sh
python3 -m http.server 8080 --directory game
# then open http://localhost:8080 in a desktop browser
```

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>

## How to play

- Click a difference on **either** picture: gold rings mark it on both, and
  the counter at the top drops. A wrong click costs 5 seconds (Classic and
  Expert) and breaks your streak.
- **Arrow keys / WASD** move the loupe, **Tab** swaps panels, **Enter/Space**
  marks. **H** spends a hint (white ring, -60), **N** next scene, **R** retry,
  **P** pause, **M** mute, **Esc** back to the map.
- Three difficulties: Relaxed (no clock, 5 hints), Classic (scene clock,
  3 hints), Expert (short clock, 2 hints, tighter mark).
- Finish scenes to unlock the next, earn up to 3 stars each, and fill the
  codex of twelve postcards. Progress saves in your browser.
- Every scene is painted by code on canvas — no image files, no network.
  Sound is synthesized gamelan: pentatonic pings that climb with your streak.

## Layout

- `game/` — the playable game, static files (`index.html` + `src/*.js`,
  one job per file: scenes, props, paint, differences, state, hud,
  screens, input, audio, main).
- `screenshots/` — four real renders of the game (cover first).
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the
  output directory and writes `dossier.json` via `vendor/makefun-game.ts`.
