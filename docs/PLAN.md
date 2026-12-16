# Drake Academy — Game Design & Development Plan

A pixel-art coding game for a 6-year-old. The player programs a hero with picture blocks
to cross a grid, collect crystals, and free trapped dragons. Every freed dragon joins a
collection (a dragon book) and grows from **child → teen → adult**. Medals reward
milestones.

**Decisions so far:** English UI and voice · touch and mouse both matter (tablet *and*
laptop) · free CC0 tilesets plus AI-made or hand-made dragon sprites · TypeScript + Vite +
Phaser 3 + Preact · Docker for local dev · GitHub Pages hosting · installable offline PWA.

---

## Part 1 — How a 6-year-old learns to code (research summary)

What works, taken from Lightbot, ScratchJr, Code.org Course A/B, Kodable, codeSpark
Academy, Box Island and Robot Turtles:

| Principle | Why it matters at 6 | How Drake Academy applies it |
|---|---|---|
| **Concrete before abstract** | Kids reason about things they can see and move | Every block is a picture of the action the hero performs. No words on blocks. |
| **Relative turns are hard at first** | "Left" depends on which way the hero faces, and that is a real hurdle | The hero has a big visible facing arrow. A "ghost preview" shows where the next block takes him while the child builds. |
| **Plan first, then run** | Separating planning from running *is* programming (unlike a joystick) | The program is built first, then **Play** runs it. Early levels allow "build one block, run, add one more". |
| **Debugging as detective play** | Failure must feel like a puzzle, not a punishment | On a bump the hero says "oops" and wobbles, the guilty block shakes and glows red, and the program is **kept**. No lives, no game over. |
| **Short programs** | Working memory is about 4–6 items | Early levels need 3–6 blocks. Block limits appear only once loops exist. |
| **Discovery through constraint** | Loops make sense when the child *feels* the pain of repetition | The child first solves a long corridor with 8 × "forward", then a later level allows only 4 blocks and the Repeat block appears. |
| **Voice, not text** | Many 6-year-olds can't read fluently | All instructions are spoken (Web Speech API, with recorded clips as an optional upgrade). Text is a secondary layer. |
| **Instant feedback, short sessions** | Attention span is 10–15 minutes | A level takes 1–3 minutes. The world map is the natural place to stop. |
| **Mastery, not speed** | Time pressure causes stress and random clicking | No timers. Stars reward *quality* (all crystals, fewest blocks), never speed. |

### Concept ladder (the curriculum)

Each concept goes through the same 6-step pattern: **Show → Try → Practice →
Challenge → Fix-the-bug → Boss**.

1. **Sequencing**: forward only, then forward plus turns.
2. **Actions**: jump (over holes and spikes), hit (crates, small rocks), auto-collect crystals.
3. **Superpower**: a companion dragon's element ability solves a special obstacle.
4. **Debugging**: a ready-made broken program; find the wrong block.
5. **Loops**: `Repeat ×N` with a number badge, nested loops later.
6. **Procedures**: a "Dragon Spell" row where you define a sequence once and cast it many times (like Lightbot's P1).
7. **Conditionals**: sensor blocks (`if 🪨 ahead → hit`), colored tiles, then `repeat until 🐉`.
8. *(Stretch, age 7+)*: counters/accumulators ("collect 5 shards to open the bridge") and simple events.

---

## Part 2 — Game design

### 2.1 Core loop

```
World map → pick level → [optional: pick companion dragon] → build program → ▶ Play
   ↑                                                                     │
   │          success: stars + crystals → RESCUE animation → dragon book │
   └──────────── medals / new tier reveal ←──────────────────────────────┘
                 fail: hero wobbles, bad block highlighted → edit → ▶ again
```

### 2.2 The grid and the hero

- Top-down pixel grid of 32×32 tiles, scaled up by an integer factor (no blur). Boards are 5×5 early and up to 10×8 later.
- The hero (a young dragon-keeper apprentice) has 4 facing directions and a big arrow under his feet.
- **Tiles:** grass/floor, wall/tree (blocks movement), hole (needs jump), spikes (jump or steel shield), water, lava, ice block, crate, boulder, colored tiles (for conditionals), switch and gate.
- **Pickups:** crystals (the main currency), coins, rare **dragon eggs/shards** (hidden bonus).
- **Goal:** a trapped dragon (ice block, cage, vine knot, amber, crystal prison). The level ends when the hero reaches it and uses **Hit** or **Power** on the trap.

### 2.3 Blocks (all icon-only, at least 64 px, color-coded by category)

| Block | Icon | Unlocks in | Behavior |
|---|---|---|---|
| Forward | ⬆️ footprints | W1 | Move 1 tile. Bumping a wall stops the run. |
| Turn left / right | ↶ ↷ | W1 | Rotate 90° in place. |
| Jump | 🦘 arc | W2 | Move 2 tiles over a hole or spikes. |
| Hit | 👊 | W2 | Break a crate or small rock in front. |
| Power | ✨ (in the companion's color) | W2 | The companion dragon's element ability on the tile in front. |
| Repeat ×N | 🔁 container | W3 | Tap the badge to cycle 2…9. Holds other blocks. |
| Spell | 📜 | W5 | Runs the Spell row. |
| If-sensor | 👁️ + tile icon → action | W6 | `if [🪨] ahead → [👊]`, `if on [🟥] → [↷]`. |
| Repeat until | 🔁🐉 | W6 | Loop until the hero reaches the dragon (or a step cap). |

**Editor interaction (works for both touch and mouse):**
- **Tap** a palette block to append it at the cursor. This is the default and easiest for small fingers.
- **Drag** to insert at a position. Drag a block back to the palette or to the trash to delete it.
- The program is a **horizontal strip that wraps**. A loop is a bracket with its contents inside.
- Buttons: ▶ Play, ⏯ Step (one block at a time), ⏩ Speed, ↺ Reset hero, 🗑 Clear.
- The currently running block is highlighted, and the hero's path is drawn as dotted footprints.

### 2.4 Dragons and the collection (the Pokémon Smile-style hook)

The idea borrowed from Pokémon Smile: *something cute is trapped, your effort frees it, it
joins a book of silhouettes you want to fill, and familiar friends come back and grow.*

**Every level ends with a rescue.**
- If the dragon is **new**, there is a big reveal: the trap cracks in 3 taps, the silhouette fills with color, it says its name, and a **new card** goes in the book.
- If the dragon is **already known**, it gains a ❤️ friendship point.
  - 3 ❤️ → evolves to **Teen** (evolution animation, new card art, bigger stats).
  - 6 ❤️ plus completing its **Mastery Level** (a bonus level that needs its power) → **Adult**.
- Undiscovered dragons and tiers show as **dark silhouettes** with "?". This gradual discovery drives replay.
- *(Optional)* a rare **Shiny** color variant has about a 1 in 20 chance when replaying a level with 3 stars.

**Dragon card:** pixel portrait (child/teen/adult), name, element badge, power, stats
shown as 1–5 stars (Strength, Speed, Magic, Size), favorite snack, home, a fun fact, and a
"Talk" button where the dragon says one spoken line.

**Starting roster (12 elements × 3 tiers = 36 cards, plus 1 legendary):**

| Dragon | Element | Superpower (✨ Power block) | Trap it's found in |
|---|---|---|---|
| Ember | Fire | Melt ice block | Ice cube |
| Splash | Water | Put out fire / cool lava | Dry fountain |
| Mudge | Earth | Fill a hole (make ground) | Rock cage |
| Fern | Nature | Grow a vine bridge over water | Thorn knot |
| Pebble | Stone | Smash a boulder | Rubble pile |
| Rivet | Steel | Shield: walk safely over spikes | Iron cage |
| Onyx | Obsidian | Walk on lava | Cooled lava shell |
| Frost | Ice | Freeze water into a path | Melting snowball |
| Zap | Storm | Power a switch, open gates | Storm cloud |
| Gust | Wind | Push a crate 2 tiles / clear fog | Whirlwind bottle |
| Prism | Crystal | Light dark tiles, reveal a hidden path | Crystal prison |
| Umbra | Shadow | Walk through ghost walls | Shadow bubble |
| ★ Aurora | Rainbow (legendary) | Any power | Final boss tower |

**Companion choice:** from W2 on, a level can show a "which dragon helps?" picker before it
starts. The Power block uses the chosen dragon's ability. This makes the collection
*useful*: you rescue Frost, and now the water levels are solvable.

### 2.5 Medals (achievements)

Medals are shown on a shelf and each gets a short celebration. A few examples:

| Medal | Condition | Teaches / rewards |
|---|---|---|
| First Steps | Finish level 1 | Onboarding |
| Turn Master | Finish World 1 | Turns |
| Bug Hunter I/II/III | Fix 3/10/25 broken programs | Debugging |
| Loop Wizard | Solve 5 levels using Repeat | Loops |
| Tiny Code | Hit the block limit (par) in 10 levels | Optimization |
| Spell Caster | Use a Spell 3 times in one level | Procedures |
| Clever Dragon | Solve a level with an If block | Conditionals |
| Crystal Hoarder | Collect 100 / 500 / 1000 crystals | Exploration |
| Dragon Friend | Rescue 6 / 12 dragons | Collection |
| All Grown Up | Raise your first adult | Collection |
| Explorer | Find a hidden egg | Curiosity |

Avoid pressure mechanics: no streak loss, no daily FOMO. "Welcome back" gifts are fine.

**Stars per level (0–3):** ⭐ rescued the dragon · ⭐ collected every crystal · ⭐ used
at most the par number of blocks. The level always counts as complete with 1 star.

### 2.6 Worlds (initial campaign, about 70 levels)

| World | Theme | New concept | Levels | Dragons met |
|---|---|---|---|---|
| W1 Ember Meadow | Grass, flowers | Sequencing, turns | 12 | Ember (starter), Fern |
| W2 Rocky Hills | Cliffs, crates | Jump, hit, Power, first debug levels | 12 | Pebble, Mudge |
| W3 Crystal Caves | Glowing caves | Repeat ×N, block limits | 12 | Prism, Frost |
| W4 Iron Forge | Lava, metal | Nested loops, companion choice | 10 | Rivet, Onyx |
| W5 Storm Tower | Clouds, gates | Spells (procedures) | 10 | Zap, Gust |
| W6 Shadow Swamp | Fog, water | If-sensors, repeat until | 10 | Umbra, Splash |
| Finale | Rainbow peak | Everything | 1 boss | Aurora |
| Mastery | per dragon | Element puzzles (unlock Adult) | 12 | — |

Difficulty within a world rises in a saw-tooth: a new idea, then easy practice, then
harder, then a gentle rest level, then the boss.

### 2.7 Help system (never stuck, never frustrated)

- After 2 failed runs: the next correct block in the palette softly pulses.
- After 4 failed runs: a "Show me" button plays a ghost hero walking the right path (not the code).
- After 6: "Build it together" places the solution blocks one at a time with the child.
- The **wise owl** mentor speaks short instructions on the first run of each new concept.

### 2.8 Parent area

Kept behind a "hold the button for 3 seconds" gate:
- Progress per concept, time played, stars, medals.
- Settings: voice on/off, music, speech speed, break reminder (after N minutes or levels).
- Save **export/import** as a JSON file (also protects progress if the browser clears storage).
- Dev and test switches: unlock all levels, reset progress, multiple child profiles.

---

## Part 3 — Technical architecture

### 3.1 Stack

| Concern | Choice | Reason |
|---|---|---|
| Language | TypeScript (strict) | Safe refactoring of game logic |
| Build | Vite | Fast HMR, simple GitHub Pages build |
| Game board rendering | **Phaser 3** | Sprites, tweens, tilemaps, pixel-perfect scaling, input |
| Menus, editor, collection UI | **Preact** + CSS (DOM overlay) | Crisp UI at any size, easy drag-and-drop, accessible, small (≈4 KB) |
| Drag & drop | Custom pointer events (or `@dnd-kit/dom`) | One code path for mouse and touch |
| State | Small signal store (`@preact/signals`) | Reactive UI without Redux |
| Persistence | IndexedDB via `idb-keyval`, plus `navigator.storage.persist()` | Survives the PWA lifecycle; JSON export as backup |
| Audio | Howler.js; SFX made with jsfxr; CC0 chiptune music | Small, works on iOS |
| Voice | Web Speech API (`speechSynthesis`), with optional pre-recorded MP3s | Zero cost now; can be replaced by better recordings later |
| PWA | `vite-plugin-pwa` (Workbox) | Manifest, precache, update prompt |
| Tests | Vitest (core logic), Playwright (E2E) | Both run in Docker |
| Lint | ESLint + Prettier | — |
| Level editing | Tiled (`.tmj`) **or** ASCII maps in JSON | ASCII is enough at first; Tiled later for bigger maps |

### 3.2 Architecture: a pure core, rendering on top

The key design rule: **the game rules and the interpreter are pure TypeScript with no
Phaser or DOM.** That keeps them unit-testable, and each level's solution can be checked
automatically in CI.

```
src/
  core/                 ← pure TS, 100% unit tested
    world.ts            grid, tiles, entities, hero state
    rules.ts            step(world, action) → { world, events[] }
    program.ts          block AST types
    interpreter.ts      run(program, world) → trace[]  (generator, step cap 300)
    stars.ts            star and par evaluation
    progression.ts      hearts, tiers, unlocks, medals evaluation
  content/
    levels/w1/*.json    level definitions
    dragons.ts          roster: names, elements, powers, stats, lines
    medals.ts
  game/                 ← Phaser
    BoardScene.ts       renders world, plays a trace as animations
    RescueScene.ts      trap break and reveal
    sprites/            atlas loading, animations
  ui/                   ← Preact
    editor/             palette, program strip, loop brackets, drag-drop
    screens/            Title, WorldMap, Level, DragonBook, Medals, Parent
    audio.ts, voice.ts
  save/                 IndexedDB store, migrations, export/import
  main.ts
public/
  assets/ (tilesets, dragon sprite sheets, sfx, music), icons/, manifest via plugin
tools/
  validate-levels.ts    runs each level's reference solution; checks par
```

**Interpreter design**
- The program is a tree: `Block = Move | Left | Right | Jump | Hit | Power | Repeat{n, body} | CallSpell | If{sensor, then} | Until{goal, body}`.
- `run()` walks the tree, produces `TraceStep { blockId, action, worldAfter, events }`, and stops on `bump | fall | hurt | goal | stepCap`.
- The Phaser scene **plays the trace back** (animation), and the UI highlights `blockId`. Step mode simply advances one trace entry.
- Infinite loops are impossible: the step cap shows a friendly message ("the hero got dizzy").

**Level JSON (example)**
```json
{
  "id": "w1-04", "world": 1, "size": [6, 5],
  "map": [
    "######",
    "#H..c#",
    "#.##.#",
    "#..c.D",
    "######"
  ],
  "hero": { "facing": "E" },
  "dragon": { "id": "fern", "trap": "thorns" },
  "palette": ["forward", "left", "right"],
  "par": 7,
  "maxBlocks": null,
  "intro": "voice/w1-04.mp3",
  "startProgram": null,
  "solution": ["forward","forward","forward","right","forward","forward","left","forward"]
}
```
Legend: `H` hero, `D` dragon trap, `c` crystal, `#` wall. Debug levels set `startProgram`
to a broken program.

### 3.3 Responsive layout (tablet and laptop)

- Landscape-first: board on the left (about 60%), editor on the right or bottom. Portrait falls back to board on top and editor below.
- Board scaling uses integer zoom (×2/×3/×4) to fit, with `image-rendering: pixelated`.
- Touch targets are at least 64 CSS px. No hover-only behavior. Pinch zoom and double-tap zoom are disabled in game.
- Pointer events everywhere (one code path for mouse, touch and pen).

### 3.4 PWA and GitHub Pages

- `vite.config.ts`: `base: '/drake-academy/'` (repo-name path on Pages).
- Manifest: name "Drake Academy", `display: "fullscreen"` (falls back to standalone), `orientation: "landscape"`, theme color, icons 192/512 plus a maskable icon.
- Workbox **precaches everything** (game assets are small, around 5–15 MB) so the game works fully offline.
- `registerType: 'prompt'`: a "New dragons arrived! Update?" toast. Never auto-reload mid-level.
- iOS: `apple-touch-icon`, `apple-mobile-web-app-capable`, splash screens; audio unlocks on the first tap.
- **Deploy:** GitHub Actions workflow on push to `main`: install → lint → typecheck → test → `validate-levels` → build → `actions/upload-pages-artifact` → `actions/deploy-pages`. Set Pages source to "GitHub Actions" in the repo settings.

### 3.5 Docker for local development

```
docker/
  Dockerfile            node:22-alpine, pnpm via corepack
docker-compose.yml
  dev      → vite dev server, 0.0.0.0:5173, source bind-mounted, node_modules in a named volume
  test     → vitest --watch
  e2e      → mcr.microsoft.com/playwright image, runs against dev or preview
  preview  → vite build && vite preview (production + service worker)
  https    → Caddy with internal TLS in front of preview, for testing on a real tablet over LAN
Makefile   → make dev | test | e2e | build | preview | https | shell
```

Why the `https` service: service workers and PWA install only work on `localhost` or over
HTTPS. To install the game on the tablet during development, open
`https://<laptop-LAN-IP>:8443` and trust Caddy's local CA once (or use a `mkcert` cert).
Vite HMR in Docker needs `server.watch.usePolling` on some hosts. This will be set in
the config.

### 3.6 Art and audio pipeline

- **Tiles and props:** Kenney's CC0 packs (e.g. "Tiny Town", "Tiny Dungeon", 16×16 → scaled) or similar CC0 sets on itch.io. Keep one palette (for example a 32-color palette such as Endesga 32 / PICO-8 extended) so mixed assets look coherent.
- **Dragons:** 12 species × 3 tiers × (idle 2–4 frames plus a happy animation). Draw or generate them at 32×32 (child), 40×40 (teen), 48×48 (adult), then clean them up in Aseprite or LibreSprite to snap to the palette. AI output must be hand-fixed to real pixels; generators rarely produce clean pixel grids.
- Sprite sheets are packed into an atlas (free-tex-packer CLI) as part of the build.
- `CREDITS.md` lists every asset and its license.
- Placeholders first (colored squares with element emoji) so code never waits for art.

---

## Part 4 — Development roadmap

Each phase ends with a **playtest with your son**: watch silently, note where he hesitates,
and change the design before building more. This matters more than any other part of the plan.

### Phase 0 — Foundation (≈ 2–3 evenings)
- [ ] Vite + TS + Preact + Phaser scaffold, ESLint/Prettier, strict TS
- [ ] Docker: Dockerfile, compose (`dev`, `test`, `preview`, `https`), Makefile
- [ ] `vite-plugin-pwa` with manifest and placeholder icons; installable "Hello dragon" page
- [ ] GitHub Actions → GitHub Pages deploy; confirm install on the tablet
- **Done when:** the empty app installs as a PWA from the Pages URL and works offline.

### Phase 1 — Core vertical slice (≈ 1–2 weeks)
- [ ] `core/`: world model, rules (move, turn, bump), interpreter with trace; unit tests
- [ ] BoardScene: tilemap, hero sprite with 4 directions, trace playback with tweens
- [ ] Editor v1: palette (forward/left/right), tap-to-append, delete, Play, Reset
- [ ] Running-block highlight, bump feedback (wobble and red block)
- [ ] Level loader (ASCII JSON) plus 6 W1 levels; `validate-levels` script in CI
- [ ] Simple rescue: tap the trap 3× → dragon appears
- **Playtest 1:** can he finish 6 levels with only a spoken intro? Does relative turning confuse him? (If yes, add the ghost preview arrow in Phase 2.)

### Phase 2 — Feel and feedback (≈ 1 week)
- [ ] Drag-and-drop insert/reorder, Step mode, speed toggle, footprint path
- [ ] Voice narration (Web Speech) plus the owl mentor's first-time tips
- [ ] SFX and music, juicy animations (squash/stretch, sparkles, screen shake on bump)
- [ ] Help system (pulse → show me → build together)
- [ ] Responsive layout for tablet landscape/portrait and laptop

### Phase 3 — Meta game: collection, medals, save (≈ 1–2 weeks)
- [ ] Save system (IndexedDB, versioned schema, migrations, export/import)
- [ ] World map with level nodes, stars, locked/unlocked states
- [ ] Dragon roster data, Dragon Book screen with silhouettes and cards, hearts → teen evolution
- [ ] Rescue reveal scene (new dragon vs. heart gained vs. evolution)
- [ ] Medals engine (event-driven checks) plus the medal shelf
- [ ] Stars and par evaluation, crystal counter
- **Playtest 2:** does he *want* to replay levels to fill the book? Is the reveal exciting enough?

### Phase 4 — World 1 and 2 content (≈ 1–2 weeks)
- [ ] Jump, Hit, Power blocks; holes, spikes, crates, boulders, ice
- [ ] Companion picker; Ember's and Pebble's powers
- [ ] Debug-level type (preset broken program)
- [ ] 24 levels total, plus the first real dragon art for 4 dragons
- **Milestone: v0.1 "Meadow & Hills"**, playable daily by your son.

### Phase 5 — Loops (World 3–4) (≈ 2 weeks)
- [ ] Repeat container block in the editor (nesting, badge tap-to-cycle, drag into/out of a bracket)
- [ ] Interpreter: repeat, nested repeat; highlight the loop iteration ("2 of 4" on the badge)
- [ ] `maxBlocks` limit UI (empty slots shown as sockets)
- [ ] 22 levels, 4 dragons, mastery levels for the first dragons → adult tier
- **Milestone: v0.2.**

### Phase 6 — Spells (World 5) (≈ 1–2 weeks)
- [ ] A second "Spell" program row and a Call block; highlight that jumps between rows
- [ ] 10 levels, Zap and Gust
- **Milestone: v0.3.**

### Phase 7 — Conditionals (World 6) and finale (≈ 2 weeks)
- [ ] Sensor blocks (`if X ahead / on X tile → action`), `repeat until dragon`
- [ ] Colored tiles, fog, ghost walls; 10 levels; Umbra and Splash; Aurora boss
- **Milestone: v1.0.**

### Phase 8 — Polish and nice-to-haves (ongoing)
- [ ] Parent area dashboard, multiple profiles, break reminders
- [ ] Shiny variants, hidden eggs, hats or cosmetics for the hero
- [ ] **Level maker for the kid** (place tiles, hide a dragon, then dad has to solve it); great for creativity
- [ ] Recorded voice lines, localization structure (i18n keys from the start, so adding Ukrainian later is cheap)
- [ ] Accessibility pass (color-blind safe: every color also has an icon)

**Rough total:** about 10–14 weeks of evenings to v1.0. A playable v0.1 in about 4–5 weeks.

---

## Part 5 — Risks and mitigations

| Risk | Mitigation |
|---|---|
| Drag-and-drop is fiddly on a tablet for small fingers | Tap-to-append is the primary interaction, drag is secondary; large hit areas; magnetic snapping |
| Relative turning frustrates him | Ghost preview arrow; optional "rotate the board with the hero" view; more turn-only practice levels |
| Too little art slows content | Placeholder-first pipeline; art added per milestone; CC0 tiles |
| iOS clears PWA storage / audio quirks | Install to home screen, `storage.persist()`, JSON export; audio unlocked on the first tap |
| Levels become unsolvable after rule changes | Reference solution per level, validated in CI |
| Reward loop becomes "grindy" | Hearts come from *new* levels faster than replays; no streak punishment; short sessions |

---

## Open questions for later

1. Hero identity: boy apprentice, customizable avatar, or a dragon itself? (Your son could choose.)
2. Should crystals buy something (hero hats, dragon snacks that speed up evolution), or stay a score?
3. Do you want a sibling/second-profile mode from day one?

---

## Implementation status (2026-12-15)

All phases (0–8) are implemented. Differences from the plan above:

- **Art is drawn in code** (`src/art/`) instead of using CC0 packs, so there are no third-party assets or licenses yet. Dragons share 3 body templates (baby/teen/adult), recolored per element. Hand-drawn sprites can replace them later without code changes.
- **Content:** 12 + 12 + 10 + 10 + 10 + 10 campaign levels, 1 finale, and 12 dragon trials (77 levels). Every level has a reference solution that is checked in CI.
- **Rescue rule:** the hero rescues a dragon by walking into, hitting or using a power on its trap. Every level ends with a rescue. A known dragon gains a heart (first clear, or a better star score on replay). 3 hearts make a teen, and 6 hearts plus the dragon's trial make an adult. Aurora (legendary) grows as other dragons become adults.
- **Voice** uses the browser's speech synthesis; recorded voice lines are not done yet.
- **Lint:** strict TypeScript (`tsc --noEmit`) is the lint step; ESLint/Prettier were not added.
- **Not done yet:** hand-drawn art, recorded audio.

### Update 2 (2026-12-15)

- **Dragon Book** shows every form (baby, teen, adult) as a separate card: 39 to discover. Undiscovered forms are silhouettes with a spoken hint (hearts needed, trial).
- **Languages:** English, Ukrainian and Polish for the UI and all game content (levels, owl lines, dragon facts). The language is picked with flags on the first screen or in Parents settings, and the browser language is the default. Russian is also available, but only from the Parents language menu (no flag on the first screen, never picked automatically). Speech uses a voice for the chosen language; Parents shows a warning if the device has none. Tests check that every key and placeholder is translated.
- **Obstacles:** each world mixes 3–6 obstacle styles (trees, pines, bushes, hills, stumps, rocks, cliffs, cacti, stalagmites, glowing mushrooms, barrels, anvils, clouds, statues, reeds, toadstools...).
- **Hero Shop:** crystals are now a wallet. A level pays its new crystals plus 3 for every new star. They buy 18 items in 4 slots (head, weapon, shield, cape), drawn on the hero in all 4 directions. Old saves get the crystals they would have earned, and an old hat becomes an owned helmet.
- **Achievements** (renamed from medals; 29 including new shop and book ones). **Medals** are now bronze/silver/gold/platinum/crystal for 5/15/30/50/all levels completed.
- **Home screen** (after picking a player): the hero in their gear with the latest dragon, a big Play button, the medal shelf with progress to the next medal, and buttons for the Book, Shop, Achievements and Maker.
- **Soundtrack:** every level has its own procedurally composed chiptune. The world sets the style (scale, tempo, instruments, groove) and the level id seeds the melody and chords. Menus have their own theme.
- **Missing voices:** if the device has no speech voice for the chosen language, the owl shows text only instead of reading with a foreign accent, and a "For grown-ups" window explains how to add a voice on that device (iPad/iPhone, Android, Mac, Windows, Linux). It appears once per language, never during a level, and can be reopened from Parents → Settings.
