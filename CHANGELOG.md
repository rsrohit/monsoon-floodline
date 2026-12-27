# Changelog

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
