# Drake Academy

A pixel-art coding game for young children (around 6 and up). Snap picture blocks together to guide a hero across a grid, collect crystals and rescue trapped dragons. Every rescued dragon joins the **Dragon Book**, where each form (baby, teen, adult) is its own card to discover. Crystals buy helmets, swords, shields and capes in the **Hero Shop**; bronze → crystal **medals** mark levels completed, and **achievements** reward milestones. Plays in English, Ukrainian and Polish (Russian can be switched on in the Parents area), with a generated soundtrack for every level.

- No reading needed: blocks are pictures, the wise owl speaks every instruction.
- No timers, lives or game over. A mistake keeps the program and highlights the block that went wrong.
- Works on tablets (touch) and laptops (mouse). Installable as an offline PWA.
- First-time tutorial: a pointing hand shows the home screen (hero, medals, Dragon Book, shop, trophies), the map and how to build the first program. Parents can replay it from the Parents area.
- Story Book: stars open 20 short, true stories from the history of programming (Ada Lovelace, the first bug, the robot turtle, the Moon landing code...), each with a pixel picture. The owl reads them aloud.
- Blocks can be tapped or dragged; a dragged block lands in the nearest gap of the row under the finger, and a new block dropped anywhere outside the palette is still added.

See [docs/PLAN.md](docs/PLAN.md) for the full game design and curriculum.

## What it teaches

| World | Concept |
|---|---|
| 🌼 Ember Meadow | Sequences, relative turns, first bug fixing |
| ⛰️ Rocky Hills | Actions (jump, hit) and dragon powers |
| 💎 Crystal Caves | Repeat loops, block limits |
| ⚙️ Iron Forge | Nested loops, choosing the right helper dragon |
| ⚡ Storm Tower | Procedures ("spells") |
| 🌙 Shadow Swamp | If-sensors and repeat-until |
| 🌈 Rainbow Peak | Everything together |

Plus 12 dragon **trials** (unlock adult forms) and a **level maker**.

## Development (Docker only, no local Node needed)

```bash
make install     # npm install inside the container
make dev         # http://localhost:5173/drake-academy/  (hot reload)
make test        # unit tests + checks that every level is solvable
make build       # production build into dist/
make preview     # production build with service worker on http://localhost:4173/drake-academy/
make https       # same over HTTPS on port 8443, to install the PWA on a tablet over your LAN
make e2e         # Playwright end-to-end tests (tablet + desktop)
make sprites     # render all sprites to tools/out/*.png for review
make icons       # regenerate PWA icons from the pixel art
```

To install on a tablet during development, run `make https` and open `https://<your-computer-LAN-IP>:8443/drake-academy/`. Caddy uses a local certificate authority, so accept the warning once (or trust Caddy's root certificate).

## Deploying

Pushing to `main` runs `.github/workflows/deploy.yml`: typecheck → tests → build → GitHub Pages. In the repository settings set **Pages → Source** to **GitHub Actions** once.

## Project layout

```
src/core/       pure game logic: rules, interpreter, stars, progression (unit tested)
src/content/    dragons, achievements, medals, shop, worlds and all levels (ASCII maps + reference solutions)
src/i18n/       UI strings (en/uk/pl) and translated game content; `npx tsx tools/dump-content.ts` lists content keys
src/art/        pixel art drawn in code (dragons, hero, tiles), works in browser and Node
src/game/       Phaser scene that animates the board
src/ui/         Preact screens and the block editor
src/save/       save format (IndexedDB), migrations, export/import
tools/          sprite preview and icon generation
tests/e2e/      Playwright tests
```

### Adding a level

Add an entry to a file in `src/content/levels/`. The map legend is documented in `src/core/level.ts`. Every level needs a `solution` in the small program text format (`3(F R) J ?hole(J) U(F) S`) and a `par` equal to its size. `make test` checks that the solution rescues the dragon and collects every crystal.

## Parents area

Hold the 🔒 Parents button on the title screen for 3 seconds: progress per concept, play time, voice and sound settings, break reminders, multiple players, save export/import and an "unlock all levels" switch.
