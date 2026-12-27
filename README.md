# MONSOON: FLOODLINE

A cinematic 3D browser-based rescue adventure set in **Varuna City**, a fictional Indian metropolis overwhelmed by a catastrophic monsoon.

> **Development status:** V0.2 cinematic gameplay candidate. The first mission, WakeShift, and the first optional secret are implemented. The remaining missions, expanded city, and full discovery collection are planned.

## The game

Take the helm of an orange-and-white rescue speedboat. Navigate flooded streets, fight changing currents, clear floating obstacles, rescue stranded residents, and deliver emergency supplies to evacuation points.

### Core mechanic: WakeShift

Your boat's wake is more than a visual effect. Use it to push lightweight floating debris, open routes, and interact with the flooded environment. Water currents and changing levels shape how you navigate the city.

### Missions

1. **First Response (implemented)** — learn the controls, rescue stranded residents, and reach the evacuation station.
2. **The Current** — navigate stronger currents and use WakeShift to clear debris while delivering medical supplies.
3. **Last Light** — attempt a more demanding evacuation as the storm intensifies.

### The city

- **Old Town:** narrow market lanes, floating debris, and tightly packed buildings.
- **Riverside:** stronger currents, bridges, and submerged obstacles.
- **High Ground:** rooftops and evacuation points above the flood.

### ASTRA SECRETS

A hidden discovery trail runs beneath the rescue story. Collectible clues gradually reveal a mystery connected to an experimental intelligence project. The full trail and its locations are intentionally not described here.

## Target experience

- Desktop and mobile browsers
- Third-person rescue-boat camera
- Arcade-style boat handling
- Flooded-city exploration and rescue objectives
- Rain, water, lighting, and atmospheric sound
- Mission scoring, replayability, and discoverable secrets

## Technology direction

The V0.2 browser build uses Three.js/WebGL, esbuild, custom arcade boat physics, and responsive HTML/CSS interface controls. Playwright is used for automated walkthroughs.

## Project status

V0.2 adds dusk lighting, procedural audio, a speed-sensitive chase camera and quality settings. First Response is playable from start to evacuation with keyboard or touch. Automated Chrome walkthroughs cover both input modes. Physical phone performance and browser compatibility still need validation. See [changes and QA results](CHANGELOG.md).

### Run locally

With Node.js and npm installed, from the repository root:

```sh
cd game
npm ci
npm run build
```

Open `outputs/Floodline.html` from the repository root in a WebGL-capable browser. The build bundles the runtime into a standalone HTML file. See [game instructions](game/README.md) for controls and existing test commands (Chrome required). No public hosted game URL is available yet.

See:
- [Game design](docs/GAME_DESIGN.md)
- [Development notes](docs/DEVELOPMENT.md)

## Contributing

This is currently a solo competition project. Issues and suggestions are welcome, but please check before opening substantial pull requests.

## License

The repository currently includes an MIT license for project-authored code and documentation. Third-party libraries, fonts, sound, models, textures, and other assets remain subject to their own licenses and attribution requirements. Do not assume the MIT license relicenses third-party material.
