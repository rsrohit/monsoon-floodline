# MONSOON: FLOODLINE | V1.0 readiness review

29 December 2026 · V0.7 · main at [4b51889](https://github.com/rsrohit/monsoon-floodline/commit/4b51889f274589005fc8c0ee9e7d50a88af98f05) after PR #7

**Ready for a release candidate. Hold competition submission.** The game passed local checks. No public playable URL was documented or verified. Preserve the current missions and focus on delivery.

## Evidence

- A clean dependency install and production build reproduced the previous V0.7 download exactly. The standalone HTML is 584,179 bytes. SHA-256 is `c4cde381a559e000b9bad684ba3cbe04de418ad7b7000733acc2b5d6f7dfb8a7`.
- Chrome passed keyboard routes for all three missions at all three difficulties and emulated touch routes on Standard. Checks included collision, WakeShift, timeout, restart, scoring, alternate navigation, eight discoveries, saved progress and migration. Accelerated walkthroughs use a QA build that skips much of the rendering.
- The production file served over local HTTP passed in fresh desktop contexts in Chrome 159.0.8154.113, Firefox 162.0.1 and Playwright WebKit 27.2. Each opened the briefing, launched the boat, paused and resumed with the timer advancing. No page exceptions or failed requests were observed. Full Firefox and WebKit missions remain untested.
- One sampled frame used 194 draw calls on High and 75 on Low. These counts cannot establish phone frame rates. WebKit automation does not establish iPhone Safari performance.
- The build embeds the project and Three.js MIT notices. Keep both intact. Retain creation history and review rights and branding before entry.

## Release checklist

1. Put device requirements alongside the launch controls or on the playable page. Suggested copy is “Requires a WebGL browser and keyboard or touch controls. Choose Low in Options if the game stutters.” The README describes WebGL, but the start screen omits it.
2. On an actual Android phone and iPhone, play through a rescue, turn while accelerating, stop and board, rotate, background and resume, then finish and replay. Check that prompts stay visible and listen for the engine, weather and rescue cues at normal and muted levels. Record device, browser and any sustained slowdown. These are project quality checks.
3. Deploy only the production HTML as the public game page. Keep QA.html private. In a signed-out browser on a separate network, open the exact HTTPS link, complete a round and replay. Confirm no installation, login or payment is needed. Check a phone too. Keep the URL live during judging.
4. Confirm solo registration, Indian residency, age over 13, the required Instagram follow and guardian permission for ChatGPT if under 18. Keep evidence of original creation in ChatGPT. Any available plan model is allowed. GPT-6.3 Astra is optional. Registration and authorship have not been independently verified.
5. Submit by **31 December 2026 at 11:59 PM IST** with name, registration email, one-line pitch and tested link. Video is optional. Save the confirmation. Treat the entry as final. The stated exception is a broken link corrected for the same game before the deadline.

See the [challenge rules](https://www.astragamechallenge.com/) and [organiser terms](https://www.astragamechallenge.com/terms). Recheck before entering.

## Judging and pitch

The rooftop rescue count and storm timer make the objective clear. WakeShift and the choice between a shortcut and a longer canal route give players a reason to experiment. Scores, difficulty settings and hidden signals reward repeat runs. A useful first-player check is whether someone can brake and board at the first rooftop without coaching.

**Pitch** — Race a monsoon surge through flooded Varuna City, carving shortcuts between rooftops to rescue families and deliver medicine before the water cuts off escape.

## Reproduce

From `game/` with Chrome installed, run `npm ci`, `npm test`, `npx playwright install firefox webkit`, then `node readiness.cjs`. Set GAME_URL to the direct hosted game page to repeat the launch check after deployment. The script expects the game at the top level and does not complete a round.
