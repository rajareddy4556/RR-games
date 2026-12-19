# RR Street Legends

A mobile-first browser 3D street-racing prototype built with Three.js.

## Play
https://rajareddy4556.github.io/RR-games/

## Controls
- Touch: left/right steering, gas, brake and nitro.
- Keyboard: arrow keys or WASD; Shift for nitro; Escape to pause.
- Landscape orientation is recommended.

## Project structure
- `index.html` — game shell and HUD.
- `style.css` — responsive mobile interface.
- `src/main.js` — renderer, game loop, camera and session state.
- `src/world.js` — procedural city, road and traffic.
- `src/vehicle.js` — procedural sports car and driving model.
- `src/input.js` — touch and keyboard input.

## Performance
The renderer caps device pixel ratio and uses a lightweight procedural scene for mid-range Android phones. Internet access is required to load Three.js from jsDelivr.

## Current scope
This is a playable foundation/prototype, not a finished AAA production. The cars and city are procedural meshes; no third-party GLB assets are bundled yet. Real licensed vehicle/environment assets, deeper traffic behaviour, audio, progression, and real-device profiling remain production tasks.
