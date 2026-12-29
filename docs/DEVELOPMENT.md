# Development Notes

## Current phase

V0.4 builds on the V0.3 squash merge 0d9f114. A dependency lockfile was generated during the baseline build and included for reproducibility.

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
3. Use the competition-required model for game development.
4. Build and run tests, including regression checks for the first mission and mobile input.
5. Review the changes and record actual results and remaining limitations before merging.
6. Update instructions and publish a public playable link after release validation.

## Discovery data

floodlineArchive is an eight-bit discovery mask. The first seven bits grant 100 XP each. The last grants 500 and requires all seven. XP and ranks derive from the mask. The original floodline01 flag is read and maintained. floodlinePaint stores the cosmetic wake index independently of floodlineWins.

## Next milestone — V0.5

Profile on real phones, review accessibility, tune difficulty and audio, and persist per-mission best scores.

## Licensing

Project code and original procedural geometry, shaders and Web Audio synthesis are MIT licensed. Three.js 0.160.0 and its Reflector helper are MIT licensed. The standalone build embeds both notices. Fonts are provided by the browser. No external art or recordings are bundled. Development tools are esbuild (MIT) and Playwright (Apache-2.0).
