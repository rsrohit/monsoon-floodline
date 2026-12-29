# MONSOON: FLOODLINE

[Public game page](https://rsrohit.github.io/monsoon-floodline/) · [Play directly](https://rsrohit.github.io/monsoon-floodline/play/) · [Gameplay video](https://rsrohit.github.io/monsoon-floodline/demo/) · [Direct MP4](https://rsrohit.github.io/monsoon-floodline/demo/first-response.mp4)

[Competition pitch and description](docs/SUBMISSION.md) · [Release validation](docs/READINESS.md)

A cinematic 3D browser-based rescue adventure set in **Varuna City**, a fictional Indian metropolis overwhelmed by a catastrophic monsoon.

> **V1.0** — Three playable missions, an interconnected canal and eight optional discoveries. Mission wins persist locally where storage is available.

## The game

Take the helm of an orange-and-white rescue speedboat. Navigate flooded streets, fight changing currents, clear floating obstacles, rescue stranded residents, and deliver emergency supplies to evacuation points.

### Core mechanic: WakeShift

Your boat's wake is more than a visual effect. Use it to push lightweight floating debris, open routes, and interact with the flooded environment. Water currents and changing levels shape how you navigate the city.

Select **Options** on the title screen to choose Relaxed, Standard or Expert. Each mission keeps a separate local best for each difficulty. Adjust steering, motion, HUD contrast and alert volume on the title or pause screen.

V0.7 places the eight signals at physical landmarks. Use Options to adjust camera follow speed. V0.6.5 added animated floodwater, foam around obstacles, leaning vehicles and detailed landings. V0.6 introduced articulated crew, an inflatable rescue boat, a boarding ramp and storm effects. Select High for reflections and dynamic shadows. Reduced motion disables lightning flashes and the emergency light pulse.

### Missions

1. **First Response (implemented)** — learn the controls, rescue stranded residents, and reach the evacuation station.
2. **The Current (implemented)** — navigate stronger currents and use WakeShift to clear debris while delivering medical supplies.
3. **Last Light (implemented)** — attempt a more demanding evacuation as the storm intensifies.

### The city

- **Old Town:** narrow market lanes, floating debris, and tightly packed buildings.
- **Riverside:** a westward current, bridge piers and floating obstacles.
- **High Ground:** rooftops and evacuation points above the flood.

### ASTRA SECRETS

Open Signals on the menu or pause screen for clues and wake customization. Press Q or tap the detector to scan nearby signals. A hidden discovery trail runs beneath the rescue story. Collectible clues gradually reveal a mystery connected to an experimental intelligence project. The full trail and its locations are intentionally not described here.

## Target experience

- Desktop and mobile browsers
- Third-person rescue-boat camera
- Arcade-style boat handling
- Flooded-city exploration and rescue objectives
- Rain, water, lighting, and atmospheric sound
- Mission scoring, replayability, and discoverable secrets

## Technology direction

The V1.0 browser build uses Three.js/WebGL, esbuild, custom arcade boat physics, and responsive HTML/CSS interface controls. Playwright is used for automated walkthroughs.

## Project status

Choose any mission or advance after each win. Take the Riverside shortcut under the bridge or follow the Old Town loop. High Ground serves as the final shelter. Automated Chrome walkthroughs cover both input modes. Physical phone performance and browser compatibility still need validation. See [changes and QA results](CHANGELOG.md).

### Run locally

With Node.js and npm installed, from the repository root:

```sh
cd game
npm ci
npm run build
```

Open `outputs/Floodline.html` from the repository root in a WebGL-capable browser. The build bundles the runtime into a standalone HTML file. See [game instructions](game/README.md) for controls and existing test commands (Chrome required). Run `node site.cjs` from `game/` after building to assemble the static site in `outputs/site/`. Only that directory belongs on the gh-pages branch. Run `node check-site.cjs` to test the published pages.

See:
- [Game design](docs/GAME_DESIGN.md)
- [Development notes](docs/DEVELOPMENT.md)

## Contributing

This is currently a solo competition project. Issues and suggestions are welcome, but please check before opening substantial pull requests.

## License

The repository currently includes an MIT license for project-authored code and documentation. Third-party libraries, fonts, sound, models, textures, and other assets remain subject to their own licenses and attribution requirements. Do not assume the MIT license relicenses third-party material.
