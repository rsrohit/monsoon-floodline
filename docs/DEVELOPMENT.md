# Development Notes

## Current phase

The repository is established and the game concept is documented. The playable implementation is being developed separately in the Astra game-building environment. The exact source layout, build tool, and runtime dependencies will be recorded here once the generated project is available for review.

## Intended implementation direction

- Browser-first 3D rendering, with Three.js/WebGL under consideration
- Custom arcade-style boat movement and collision response
- Lightweight water surface and wake interactions
- Modular city geometry and mission scripting
- HTML/CSS interface and responsive touch controls
- Web Audio API for sound, subject to asset licensing

These are design directions, not a statement that these systems are already implemented.

## Planned source organization

The following is a target organization, not a claim that these directories currently exist:

```text
src/
  core/          # game lifecycle, scene setup, shared systems
  environment/   # city, water, weather, lighting
  physics/       # boat handling, currents, collisions, wake forces
  missions/      # objectives, checkpoints, mission state
  secrets/       # hidden discoveries and collection state
  achievements/  # milestones and rewards
  controls/      # keyboard, pointer, and touch input
  ui/            # HUD, menus, mission briefings, results
public/
  assets/        # licensed project assets
docs/
  GAME_DESIGN.md
  DEVELOPMENT.md
```

## Development workflow

1. Generate the playable project in the Astra environment.
2. Export or retrieve the actual source files.
3. Review dependencies, asset origins, and license compatibility.
4. Run the project locally and verify the documented commands.
5. Test desktop and mobile input, mission completion, restart, and performance.
6. Commit the real source and update this document with verified setup instructions.

## Quality checklist

- [ ] Fresh install and documented start command work
- [ ] No missing runtime assets
- [ ] No console errors during a full mission
- [ ] Mission can be completed and restarted
- [ ] Boat remains controllable near walls and debris
- [ ] WakeShift behaves consistently
- [ ] Touch controls work on a mobile viewport
- [ ] UI remains readable at supported sizes
- [ ] Secret progress persists as intended
- [ ] Third-party assets and dependencies are credited
