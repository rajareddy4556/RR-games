# RR Street Legends

A mobile-first 3D arcade street-racing game built with Three.js and tuned for mid-range Android browsers.

## Play
https://rajareddy4556.github.io/RR-games/

## Current game features
- Three camera views: chase, hood and cockpit.
- Three live car liveries (cyan, red and purple) that update the body paint and underglow.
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
- `src/vehicle.js` — sports-car model and driving controller.
- `src/input.js` — multi-touch and keyboard input.

## Performance
The renderer caps device pixel ratio and disables real-time shadows to reduce GPU load on mid-range phones. Three.js is loaded from jsDelivr, so an internet connection is required.

## Production status
This is an expanded arcade racing build, not a commercial AAA production. Cars and environment are procedural meshes; there are no licensed photorealistic GLB vehicle packs, authored open-world map, professional sound design, campaign, or verified device benchmark yet. The source changes can be reviewed in GitHub; gameplay still needs hands-on testing on the target Android device before calling it release-ready.
