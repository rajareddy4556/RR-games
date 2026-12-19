# RR Street Legends

A mobile-first 3D arcade street-racing game built with Three.js and tuned for mid-range Android browsers.

## Play
https://rajareddy4556.github.io/RR-games/

## Current game features
- Three camera views: chase, hood and cockpit.
- Three selectable external CC0 GLB sports cars (gray, red and green), loaded with Three.js GLTFLoader.\n- Traffic vehicles also use a reusable CC0 GLB sports-car mesh; procedural traffic remains as a fallback if the asset host is unavailable.
- Touch steering, throttle, brake and nitro; keyboard support for desktop.
- Traffic dodging, near-miss bonuses, drift and nitro score.
- Vehicle condition and collision penalties.
- One-kilometre street challenge with countdown, results and local best score.
- Procedural city blocks, street furniture, signs, traffic and roadside scenery.
- Responsive HUD and pause/restart flow.

## Controls
- Touch: left/right steering, gas, brake and N₂O.
- Keyboard: arrow keys or WASD; Shift for nitro; Escape to pause.
- Landscape orientation is recommended.

## Project structure
- `index.html` — game shell, garage, HUD and overlays.
- `style.css` — responsive mobile interface.
- `src/main.js` — renderer, cameras, challenge, scoring and session state.
- `src/world.js` — procedural city, road, scenery and traffic.
- `src/vehicle.js` — GLB loading, normalization and driving controller.
- `src/input.js` — multi-touch and keyboard input.

## Performance
The renderer caps device pixel ratio and disables real-time shadows to reduce GPU load on mid-range phones. Three.js is loaded from jsDelivr, so an internet connection is required.

## Production status
This is an expanded arcade racing build, not a commercial AAA production. Player and traffic cars now load CC0 GLB assets hosted by Mint; the city environment is still procedural. The cars are static meshes, so their wheels are not independently animated. There is no authored open-world map, professional sound design, campaign, or verified device benchmark yet. The source changes can be reviewed in GitHub; gameplay still needs hands-on testing on the target Android device before calling it release-ready.
