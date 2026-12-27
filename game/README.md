# MONSOON • FLOODLINE

Open Floodline.html in a WebGL browser. The full game runs offline. On mobile, serve this file through a static web host if the device opens local HTML in a preview.

Use W/S for throttle and reverse, A/D to turn, Space to brake and hold station, E to interact and P to pause. Arrow keys also work. Touch controls appear on phones. Approach each amber beacon, brake below 11 km/h within 8 metres and board. The clinic pickup also delivers your medical kit. Turn right at each pickup. Keep accelerating through the line of crates to shift them aside. Return to the green flag and interact. Finish within 2 minutes. Earn 3,500 for evacuation, 20 per whole second remaining and up to 500 for handling. Each hard impact removes 100 from the handling bonus. Use Pause to change volume, mute or choose Auto, Low or High graphics. Auto steps down after a slow sampling window. Low skips the reflection pass.

One optional signal can be scanned nearby while stopped. Progress is stored locally where browser storage is available.

## Development

Run npm ci from game/ with Node.js and npm installed, then npm run build. Open ../outputs/Floodline.html. Run npm test with Chrome installed for the complete regression suite. See [development notes](../docs/DEVELOPMENT.md).
