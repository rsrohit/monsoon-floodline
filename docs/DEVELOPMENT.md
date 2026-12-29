# Development Notes

## Current phase

V0.7 builds on the merged V0.6.5 source at 65a4a6d. A dependency lockfile was generated during the baseline build and included for reproducibility.

The source of truth is the GitHub repository; use it for future development rather than passing ZIP files between conversations.

## Build

From the repository root:

```sh
cd game
npm ci
npm run build
```

The standalone output is `../outputs/Floodline.html` relative to the game directory. The existing scripts `npm test`, `node test.cjs`, and `node extra.cjs` use Playwright and require Google Chrome. Run npm test for production smoke checks and deterministic assertions against a separate QA.html. The QA build exposes a state reader and permits drawing to be skipped during accelerated simulation. Never deploy QA.html. The two older standalone scripts remain supplemental captures and logs. Set GAME_URL to an existing hosted page to run the production smoke check against that URL. The deterministic mission tests always use local QA.html.

## Current layout

```text
game/
  game.js              # Three.js scene, boat controls, physics, objectives, secrets
  astra.js             # discoveries, archive, rewards and core sequence
  preferences.js       # settings, difficulty and local records
  models.js            # local-space procedural models and crew joints
  flood.js             # water mesh, contact map, crate foam, floating leaves and market props
  storm.js             # weathered surfaces, lights and particle effects
  capture.cjs          # controlled production screenshots
  stations.js          # physical signal landmarks, light strips and labels
  missions.js          # dock coordinates, ordered routes, timers and canal flow
  sound.js             # Web Audio effects and mixer
  shell.html           # menus, HUD, touch controls
  build.cjs            # standalone HTML bundle
  route.cjs            # deterministic keyboard walkthrough
  test.cjs             # desktop/mobile screenshots
  extra.cjs            # discovery and touch checks
  package.json
  package-lock.json
  README.md
docs/
  GAME_DESIGN.md
  DEVELOPMENT.md
```

## Baseline validation

- Dependencies installed; standalone HTML built successfully.
- Chromium keyboard walkthrough completed First Response with three residents evacuated and the medical kit delivered.
- An accelerated Chromium run validated crate movement via WakeShift, first secret persistence, pause/resume, restart, and timeout.
- Emulated mobile touch acceleration and desktop, portrait and landscape screenshots were checked.
- Real-device FPS, a full touch mission walkthrough, and cross-browser compatibility are not yet verified.

## Development workflow

1. Read the current repository and design notes before changing the game.
2. Develop in a branch for each milestone; keep Git's history as the rollback mechanism.
3. Build in ChatGPT with an available model. See the [challenge terms](https://www.astragamechallenge.com/terms) for entry requirements.
4. Build and run tests, including regression checks for the first mission and mobile input.
5. Review the changes and record actual results and remaining limitations before merging.
6. Update instructions and publish a public playable link after release validation.

## Discovery data

floodlineArchive is an eight-bit discovery mask. The first seven bits grant 100 XP each. The last grants 500 and requires all seven. XP and ranks derive from the mask. The original floodline01 flag is read and maintained. floodlinePaint stores the cosmetic wake index independently of floodlineWins.

## V0.5 validation

floodlineRecords stores the highest completed score for each difficulty and mission index. floodlineSettings stores player preferences. Neither affects the discovery mask. Chrome checks both storage and gameplay using the QA build. At 1600 × 1000 the title scene measured 188 High and 94 Low draw calls after batching, down from 455 and 228 in the pre-batching V0.5 build. These are single-frame renderer counts, not physical device benchmarks.

## V0.6 visual validation

Run npm run build and node capture.cjs after in game/. The script runs the production HTML using timed keyboard inputs and a controlled frame clock. Five 1200 × 750 JPEGs go in outputs/. To compare another revision, run the same capture script against that build with a different suffix. Use High quality and a clean Chrome profile for both.

The title scene at 1600 × 1000 now measures 279 draw calls on High and 134 on Low. These are rendering counts only. Physical phone testing is outstanding. The crew and boat are original procedural meshes. Three.js RoundedBoxGeometry and BufferGeometryUtils are covered by the bundled MIT notice.

## V0.6.5 floodwater pass

High uses a displaced grid and a planar reflection pass. Low uses a coarser grid and tinted fallback. The shoreline texture records static footprints. Movable crates carry independent foam patches. Wave displacement and lightweight drifting litter are visual effects. The original 2D collision and WakeShift simulation is unchanged.

Chrome title scene at 1600 × 1000 measured 306 draws and 483,246 triangles on High and 147 draws and 200,472 triangles on Low. Recheck on physical phones before release. Use node capture.cjs v065 after building for the five High reference views.

## V0.7 validation

Receiver coordinates in astra.js define the scannable water zones. The corresponding equipment in stations.js sits on adjacent banks or bridge infrastructure. The index order is shared with the saved discovery mask. Keep this order stable.

Chrome title scene at 1600 × 1000 measured 194 draws and 354,846 triangles on High and 75 draws and 126,484 triangles on Low. Static facade batches use spatial culling. Distant decorations, signs and crates are hidden beyond quality-dependent thresholds. These counts do not measure physical phone FPS.

## Next milestone — V1.0

Review official challenge rules and attribution, test on hardware and across browsers, listen to the mix, deploy only the production HTML and run the hosted smoke test before submission.

## Licensing

Project code and original procedural geometry, shaders and Web Audio synthesis are MIT licensed. Three.js 0.160.0 and its Reflector helper are MIT licensed. The standalone build embeds both notices. Fonts are provided by the browser. No external art or recordings are bundled. Development tools are esbuild (MIT) and Playwright (Apache-2.0).
