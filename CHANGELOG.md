# Changelog

## V1.0 — Public browser release

- Published the game, mission guide, separate video page, streaming MP4 and English captions. Added signed-out desktop and mobile layout checks.

- Added a production launch check for Chrome, Firefox and WebKit and recorded the [V1.0 readiness review](docs/READINESS.md). Gameplay is unchanged.

## V0.7 — Signal stations and crew

### Follow-up touch fix (merged in #9)

- Clear each driving button on release or interruption and suppress iOS selection and sticky hover on the driving pad.

### Original release

- Replaced floating markers with eight physical landmarks, directional receiver prompts and lights that dim after scanning. Reworked the bridge reveal with a rising projection, orbital rings and a portrait camera. Preserved discovery and score storage.
- Added passenger life jackets, boarding weight shifts, a fixed boarding side and a raised emergency bar. Added three camera response presets and checks for bridge and station obstructions.
- Reduced distant detail and water geometry. Playwright in Chrome passed the nine keyboard routes, Standard touch simulations, eight site checks, portrait reveal and preference persistence. No physical phone FPS or cross-browser certification.

## V0.6.5 — Floodwater and submerged streets

- Added moving waves, angle-dependent reflections, rain rings, wake ridges, propeller churn, shoreline foam and current-driven leaves.
- Added leaning taxis, roof racks, reflectors, floating plank crates, market stalls, trees, dock ladders, tire fenders and painted bridge piers. Adjusted the camera near plane to keep the water in frame at speed.
- Chrome passed all nine keyboard routes, Standard touch emulation and discovery checks. Compared five High views against V0.6. Physical phone frame rates remain unverified.

## V0.6 — Monsoon visual upgrade

- Continuous inflatable hull, outboard, deck hardware and illuminated rescue bar. Articulated pilot and residents, approach gestures, temporary boarding ramp and seated poses.
- Added shadowed crew, stained surfaces, street wiring, streetlight glow, shaped cars, cooler fog, lightning, procedural thunder, impact spray and textured foam. Reduced motion suppresses flashing and skips the boarding transition.
- Chrome passed the campaign and discovery suite, including ramp checks. Compared five controlled views with V0.5. Additional geometry raises rendering cost. Boarding remains a scripted transition, especially at the edge of the interaction radius. Physical device FPS and audio listening remain unverified.

## V0.5 — Gameplay and performance polish

- Added three difficulty choices and separate best scores per mission and mode. Standard retains the original timers and current strength.
- Added adjustable steering, high contrast, reduced motion, keyboard focus outlines, accessible control names and a final 15-second warning. Saved preferences include volume, mute, quality and effect levels.
- Batched moving models, capped render area, reduced menu redraws and paused background play. Added audio limiting and background suspension.
- Chrome passed nine keyboard mission and difficulty combinations, all three Standard touch simulations, eight keyboard discoveries, persistence and render checks. Physical smartphone, listening, cross-browser and public deployment checks remain open.

## V0.4 — Astra Secrets

- Eight signals with field clues, proximity prompts, heading and WakeShift challenges, a journal, four ranks and four cosmetic wakes. The final sequence pauses the mission timer.
- Preserves the original first-signal flag in the same storage context. Repeated scans give no additional XP.
- Playwright on Chrome passed all three missions with keyboard and emulated touch. Accelerated keyboard runs reached all eight signals across restarts. Checked early lockout, duplicate inputs, 1,200 XP, frozen clock, archive persistence, one emulated touch scan and migration. No physical device verification.

## V0.3 — Riverside

- Connected the market loop with a bridge crossing, supply pier, river hospital and new WakeShift obstacles. Added a High Ground communications mast.
- Added The Current and Last Light, mission select, next mission and local completion marks. All missions are available immediately.
- Last Light raises water relative to the city by up to 0.94 m, increases current and rain and reduces visibility. The shoreline collision footprint stays fixed.
- Chrome and Playwright passed all three accelerated keyboard and emulated touch walkthroughs. The Current also passed a keyboard detour around the northern market loop. Verified canal crate displacement, rising water, completion persistence and the existing First Response regressions. Inspected desktop and mobile captures. No physical phone or public hosting verification.

## V0.2 — 27 December 2026

- Added dusk sky, lit windows, facade variations, bow and rescue gear, flotation vests, rain impacts and wake spray.
- Smoothed camera heading and boom movement, widened portrait framing and reduced steering sensitivity at speed.
- Added synthesized rain, motor, collision and interaction sounds with volume and mute.
- Added a CSS pause icon, graphics presets, automatic quality reduction and WebGL fallback.
- Reduced First Response from five minutes to two and added a handling bonus. Retained the first signal storage key and mission sequence.

### Validation

Chrome on macOS with Playwright. Production smoke checks covered startup, Low rendering, audio controls, pause and simulated missing WebGL. Keyboard and emulated touch missions each evacuated three residents, delivered supplies and scored 5,900 in 24 simulated seconds. The accelerated test skips most draws. Assertions cover simultaneous throttle and steering, braking, reverse, collision, WakeShift, interaction gates, timer expiry, resume, replay, discovery suppression and persistence, HUD bounds and browser errors. Inspected portrait and landscape captures.

No physical device benchmark, listening review, hosted deployment check or cross-browser certification yet. The graphics remain stylized. Only First Response and the first discovery are available. The full XP and badge system is pending.

## V0.1

Initial standalone rescue mission, WakeShift and first hidden signal.
