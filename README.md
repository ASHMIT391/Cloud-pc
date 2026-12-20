# Cricket Arena — Stage 1

This repository currently contains the **Stage 1 3D cricket stadium preview** for the cricket game.

## Included
- Three.js cricket ground, pitch, crease markings and wickets
- Oval outfield, stadium seating tiers, roof sections and floodlight towers
- Lighting, shadows and two camera angles
- Mobile-friendly viewport and fullscreen button
- GLB loader slots for batsman, bowler, wicketkeeper and fielder

## Add player models
Place legally licensed, rigged GLB files at:
- `models/batsman.glb`
- `models/bowler.glb`
- `models/wicketkeeper.glb`
- `models/fielder.glb`

The models folder is not included until actual model files are supplied. Animation playback is planned for a later stage.

## Run
Use a local web server (ES modules do not reliably run from `file://`). For example:
`python -m http.server 8000`, then open `http://localhost:8000`.

## GitHub Pages
After enabling Pages for the `main` branch with the root folder as the source, the project URL will be:
`https://ashmit391.github.io/Cloud-pc/`

## Scope note
This is Stage 1 only. Bowling, ball physics, batting timing, bat-ball collision, match scoring and full match rules are not implemented yet.