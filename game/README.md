# MONSOON • FLOODLINE

Open Floodline.html in a WebGL browser. The full game runs offline. On mobile, serve this file through a static web host if the device opens local HTML in a preview.

Use W/S for throttle and reverse, A/D to turn, Space to brake and hold station, E to interact and P to pause. Arrow keys also work. Touch controls appear on phones. Approach each amber beacon, brake below 11 km/h within 8 metres and board. The clinic pickup also delivers your medical kit. Turn right at each pickup. Keep accelerating through the line of crates to shift them aside. Return to the green flag and interact. Finish before 5 minutes. Score is 3500 plus 10 per whole second remaining.

One optional signal can be scanned nearby while stopped. Progress is stored locally where browser storage is available.

## Development

Extract into its own folder. With Node and npm installed, run npm install here, then npm run build. The standalone file is written to ../outputs/Floodline.html. Chrome is required for npm test (timed keyboard walkthrough), node test.cjs (layout captures) and node extra.cjs (discovery and touch checks). game.js contains the district, mission stops, physics and rendering. shell.html contains the overlays and touch layout.
