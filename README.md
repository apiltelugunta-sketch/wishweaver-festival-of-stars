# WISHWEAVER: Festival of Stars

An original, atmospheric 2D puzzle game inspired by the Japanese **Tanabata** (Star Festival). You are a Wishweaver: a storm has unraveled the threads that bind the constellations together, and only by re-weaving those golden threads can the villagers' wishes — written on *tanzaku* paper strips — climb to the River of Heaven.

---

## Project Overview

| | |
|---|---|
| **Genre** | Constellation-connection puzzle |
| **Platform** | Web browser (desktop + mobile touch) |
| **Levels** | 3 progressively challenging "festival nights" |
| **Tech** | HTML5 Canvas, TypeScript, React, Vite, Tailwind CSS |
| **Assets** | 100% original and procedurally generated — no external images, audio files, or APIs |

### The Goal

Every level shows a night sky with glowing stars. Faint dotted lines hint at the constellation's true shape. **Drag from star to star** to weave each hinted thread. Weave them all before the timer ends, and let your golden threads pass near the floating wish papers to collect them for bonus points.

---

## Festival Background

Tanabata is celebrated in Japan each summer, honoring Orihime (the weaver star, Vega) and Hikoboshi (the cowherd star, Altair). Separated by the Amanogawa — the Milky Way — the two lovers may meet only on the seventh night of the seventh month. Villagers write wishes on colorful tanzaku and hang them on bamboo, hoping they reach the sky.

*WISHWEAVER* is an affectionate, original tribute: the in-game tutorial tells this story across four illustrated chapters before the first level.

---

## Original Gameplay Mechanics

1. **Thread weaving** — press and hold a star, drag to another, release. Valid connections snap into glowing golden threads (with a sag for an organic, hand-woven feel). Threads not part of the pattern are rejected with a penalty; pre-woven "spirit threads" are permanent.
2. **Wish papers (tanzaku)** — collectibles floating in the field. A wish is collected when a freshly woven thread passes within range of it.
3. **Timer** — each night is timed; at zero the night fails. The last 10 seconds tick audibly and the timer pulses red.
4. **Scoring & stars** — points come from remaining time (+25/s), wishes (+150 each), minus 40 per mistake. Up to 3 stars per level: 1 for finishing, 2 for a strong score and most wishes, 3 for a flawless run (all wishes, score at par).
5. **Progression** — finishing a night unlocks the next. Best scores and stars are saved locally and shown in level select.

### Level Roster

| Night | Title | Threads | Wishes | Time |
|---|---|---|---|---|
| 1 | The First Thread | 7 | 3 | 90s |
| 2 | River of Heaven | 10 | 4 | 120s |
| 3 | Festival of Stars | 18 | 6 | 150s |

---

## Technology Stack

- **Rendering** — HTML5 Canvas 2D with a hand-written renderer: twinkling star fields, a drifting Milky Way band, shooting stars, the sky-river, parallax mountains, a festival town silhouette with flickering windows, torii gate, swaying paper lanterns, and a GPU-friendly additive-blended particle system.
- **Audio** — Web Audio API only. The music-box melody and every sound effect (weave, unweave, wish collect, level complete, failure, clock tick) are synthesized live; there are no audio files.
- **UI** — React + TypeScript, styled with a custom Tailwind/CSS design system (deep indigo night palette, gold accents, Cormorant Garamond display + Zen Maru Gothic body).
- **Build** — Vite. No backend, no paid APIs, no network calls at runtime (fonts aside, which gracefully fall back to system fonts).

---

## Architecture & Project Structure

```
├── index.html                  # Entry page (title, meta, favicon)
├── src/
│   ├── main.tsx                # React bootstrap
│   ├── App.tsx                 # Screen router + save-state management
│   ├── index.css               # Full design system / theme
│   ├── components/             # UI screens
│   │   ├── MainMenu.tsx        # Title screen: play, instructions, credits, sound
│   │   ├── Instructions.tsx    # Detailed how-to-play rules
│   │   ├── Credits.tsx         # Credits + Tanabata background
│   │   ├── Tutorial.tsx        # 4-chapter interactive story tutorial
│   │   ├── LevelSelect.tsx     # Night picker with stars & best scores
│   │   └── GameScreen.tsx      # Canvas host, HUD, pause/result overlays
│   └── game/                   # Engine (framework-agnostic, no React)
│       ├── types.ts            # Shared types (levels, stars, results)
│       ├── levels.ts           # Level definitions (pure data)
│       ├── engine.ts           # Game loop, input, puzzle logic, HUD state
│       ├── renderer.ts         # Sky background, stars, threads, tanzaku, lanterns
│       ├── particles.ts        # Particle system (bursts, sparkles)
│       ├── audio.ts            # Procedural music + SFX engine
│       └── storage.ts          # localStorage save/load, scoring, star rating
```

**Key design decisions**

- The engine (`src/game/`) is plain TypeScript classes with zero React dependencies; React only hosts the canvas and draws the HUD/overlays. This keeps the 60 fps loop out of React's reconciliation.
- Levels are pure data (`levels.ts`): normalized 0–100 coordinates, so they scale to any screen size with letterboxed aspect preservation.
- The engine communicates upward through callbacks (`onHudUpdate`, `onFinish`) — a one-way data flow.

---

## Installation & Execution

Requires Node.js 18+.

```bash
npm install     # install dependencies
npm run dev     # start the dev server (shows a local URL)
npm run build   # production build into dist/
npm run preview # serve the production build locally
```

Or simply open the project in [Bolt](https://bolt.new) — the preview runs automatically.

---

## Controls

| Action | Desktop | Mobile / Touch |
|---|---|---|
| Weave a thread | Hold left mouse button on a star, drag to another, release | Touch a star, slide to another, lift |
| Pause / resume | `Esc` or `P`, or the pause button | Pause button |
| Restart level | `R`, or "Restart Night" in the pause menu | Pause → Restart Night |
| Navigate menus | Mouse | Tap |

---

## Screenshots Section

> *Screenshots to be captured from the running game:*
>
> 1. **Title screen** — glowing gold logotype over the night sky, bamboo decorations, menu buttons.
> 2. **Tutorial** — the four-chapter Tanabata story cards.
> 3. **Level 1 gameplay** — the HUD (timer, thread pips, wish counter), dotted target threads, golden woven threads, tanzaku papers.
> 4. **Success screen** — star rating pop, score breakdown, "Next Night" button.

*(Add your own captures here after running the game.)*

---

## External Asset Credits

- **Everything in-game is original and generated in code**: artwork (canvas primitives and gradients), music and sound (Web Audio synthesis), names, story and level design.
- **Fonts** — [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) and [Zen Maru Gothic](https://fonts.google.com/specimen/Zen+Maru+Gothic) via Google Fonts (SIL Open Font License).
- No stock images, no third-party libraries beyond React/Vite/Tailwind tooling, no external APIs.

---

## Testing Information

Manual test pass performed before release:

- **Menus** — every button navigates; sound/music toggles persist across reloads; "Reset Saved Progress" wipes stars and unlock state.
- **Tutorial** — all four chapters reachable, Previous/Next/Skip/Begin all work.
- **Level 1** — completed by weaving all 7 threads; wish collection verified (thread passing near tanzaku); wrong-thread and pre-woven-thread rejection verified; timer expiry shows the failure screen; restart mid-level works.
- **Level 2 & 3** — completed end-to-end; star ratings (1–3) verified against score thresholds; "Next Night" advances and unlocks the next level in level select.
- **Persistence** — stars, best scores, and unlocks survive a full page reload.
- **Audio** — music starts on first interaction (browser autoplay policy), SFX fire on weave/wish/complete/fail/tick, toggles mute immediately.
- **Responsive** — verified layouts from 360 px wide phones through desktop; canvas re-lays out on window resize; touch dragging works on touch devices.
- **Performance** — steady 60 fps with the full particle load; background is regenerated only on resize.
- **Console** — no errors or warnings during a full play session.

### Automated checks

```bash
npm run typecheck   # TypeScript, strict
npm run lint        # ESLint
npm run build       # production bundle must compile cleanly
```

---

## License

Released under the MIT License — see [LICENSE](./LICENSE).
