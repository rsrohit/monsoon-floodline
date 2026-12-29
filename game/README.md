# MONSOON • FLOODLINE

Open Floodline.html in a WebGL browser. The full game runs offline. On mobile, serve this file through a static web host if the device opens local HTML in a preview.

Use W/S for throttle and reverse, A/D to turn, Space to brake and hold station, E to interact and P to pause. Arrow keys also work. Touch controls appear on phones. Approach each amber beacon, brake below 11 km/h within 8 metres and board. The clinic pickup also delivers your medical kit. In First Response turn right at each pickup. Keep accelerating through the line of crates to shift them aside. Return to the green flag and interact. Finish First Response within 2 minutes on Standard. Earn 3,500 for evacuation, 20 per whole second remaining and up to 500 for handling. Each hard impact removes 100 from the handling bonus. Use Pause to change volume, mute or choose Auto, Low or High graphics. Auto steps down after a slow sampling window. Low skips the reflection pass.

Select any mission from the title screen. Next mission advances after a win. Check marks record completed missions in this browser.

- The Current (80 seconds on Standard) starts with an empty boat. Load medicine at the west pier, deliver at the east hospital and return west. Stay on the throttle through the crates under the bridge or use the outer loop. Brake to resist drift.
- Last Light (150 seconds on Standard) requires two runs. Pick up three residents and dock at High Ground. Collect the second group at the pier, hospital and school and dock again. Visibility drops and the cross-channel current strengthens as the water rises.

Watch for illuminated equipment on the banks. The detector points toward the scan zone in the water. Completed equipment stays in the world with its beacon dimmed. Open Signals from the title or pause screen. Expand a row for a clue. Slow within 5 m of a signal and follow any heading or debris prompt. North is up on the map. Press Q or tap the detector to scan. E prioritizes rescue actions. The final signal requires the other seven. Each pair unlocks a rank and a cosmetic wake color.

Progress uses local browser storage. Use the same browser profile and origin to retain progress. Separate local HTML files may have separate storage. Session-only play works when storage is unavailable.

## Options and records

Choose Soft, Normal or Quick camera follow independently of steering. Select difficulty from the title screen before choosing a mission. Currents and time limits change. Collision rules and rescue distances stay the same.

| Mode | First Response | The Current | Last Light | Current strength |
| --- | --- | --- | --- | --- |
| Relaxed | 3m 30s | 2m 30s | 4m | 65% |
| Standard | 2m | 1m 20s | 2m 30s | 100% |
| Expert | 55s | 40s | 1m 25s | 115% |

Records are local to each mission and difficulty. A slower or lower-scoring replay only replaces a record if the total score improves. Alert volume scales effects independently of engine and rain. Master mute covers all sounds. Reduced motion removes impact shake, boat roll, speed zoom and the core camera orbit. The first visit respects the system reduced-motion preference.

## Development

Run npm ci from game/ with Node.js and npm installed, then npm run build. Open ../outputs/Floodline.html. Run npm test with Chrome installed for the complete regression suite. See [development notes](../docs/DEVELOPMENT.md).

### iPhone control regression check

Hold throttle for three seconds, add steering, then lift one finger at a time in either order. Only the held button should stay orange. The boat coasts after throttle release. Repeat with reverse and brake, slide off a button before lifting, then interrupt a hold with Control Centre and return. Check for stuck inputs, text selection and native copy menus in portrait and landscape.
