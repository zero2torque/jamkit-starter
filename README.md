# jamkit Starter

**Copy this into your coding agent**

```text
Clone https://github.com/zero2torque/jamkit-starter and read AGENTS.md plus skills/jam-game/SKILL.md.
Build my original desktop browser game from this brief: [one sentence about the game I want].
Make one complete keyboard-controlled run with a title screen, clear goal, win/loss, and replay.
Play the production build in Chrome, then give me a static ZIP with index.html at its root.
```

[Play Night Relay](https://zero2torque.github.io/jamkit-starter/) · [Download the gameplay GIF](media/night-relay.gif)

![Night Relay gameplay](media/night-relay.gif)

Night Relay is an original example built from the same relay scene and loop as the Starter. It adds orbital sweepers, two recovery sectors, and a short audio cue for pickups, deliveries, and hits.

## Run the template

Use Node.js 20.19+ in the 20.x line, or 22.12+.

```sh
npm i && npm run build
npm run preview
```

Open the URL Vite prints. Use WASD, the arrow keys, or hold the on-screen arrows on a touch device to pick up an amber core and deliver it to the mint dock. Clear both training sectors before time runs out. `npm run dev` starts the editor-friendly development server.

## Change and ship your game

- `src/main.js` defines levels and objectives. `src/relay.js` contains the scene, controls, frame loop, and start/end screens. `src/style.css` styles the interface.
- Follow [the agent skill](skills/jam-game/SKILL.md) to design, polish, measure, playtest, and package a build. `npm run build` outputs `dist/` with relative asset paths and requires zero environment variables.
- `npm run build:demo` outputs Night Relay to `dist-demo/`. The public demo serves that directory via GitHub Pages from the `gh-pages` branch.

MIT licensed. jamkit is an independent toolkit for browser game jams. It has no affiliation with OpenGame.
