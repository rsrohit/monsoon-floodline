# Development Notes

## Current phase

V0.1 is the first playable prototype. The original source archive's eight files live under `game/`, unchanged. A dependency lockfile was generated during the baseline build and included for reproducibility.

The source of truth is the GitHub repository; use it for future development rather than passing ZIP files between conversations.

## Build

From the repository root:

```sh
cd game
npm ci
npm run build
```

The standalone output is `../outputs/Floodline.html` relative to the game directory. The existing scripts `npm test`, `node test.cjs`, and `node extra.cjs` use Playwright and require Google Chrome. These scripts are timed walkthroughs and screenshots, not a comprehensive assertion-based test suite.

## Current layout

```text
game/
  game.js              # Three.js scene, boat controls, physics, objectives, secrets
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

## Next milestone: V0.2

Improve the cinematic visual direction, camera, boat feel, scoring and touch experience. Add sound and robust WebGL fallback where feasible; preserve existing mission behavior and discovery persistence. Strengthen Playwright tests with assertions and assess actual device performance.

Later milestones expand the city, add the remaining rescue missions, complete the optional discovery trail, and prepare the public competition build. The early clues remain cryptic; the final ASTRA CORE reveal is unmistakable.

## Licensing

Project-authored code is MIT licensed. Preserve third-party license notices and credit any new assets. Do not commit credentials, dependency directories or temporary build/test artifacts.
