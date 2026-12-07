---
name: jam-game
description: Build and package an original Three.js desktop browser game for a game jam using jamkit Starter.
---

# Ship a browser jam game

1. **Define one run.** Write a sentence covering input, objective, pressure, win condition, and loss condition. Choose a 20–90 second first run. Sketch how the player reads the board and which decision makes a second run interesting.
2. **Build a complete graybox.** Start in `src/main.js` and reuse or replace the relay loop in `src/relay.js`. Make title → play → win/loss → replay work with keyboard input before adding content. Advance simulation using elapsed time, clear held keys on blur, and reset timers and entities on replay.
3. **Teach through the first interaction.** Put the main controls and goal on the start screen. Use a safe opening, then add one variation that changes the player's decisions. Distinguish targets, threats, and exits by shape as well as color.
4. **Polish the three most important events.** Add a response to the primary input, a readable reward cue, and a brief failure cue. Pair each sound with a visual signal. Start audio through the player's click or key activation and keep text/HUD steady during motion.
5. **Measure the production build.** Aim for a playable first frame in two seconds on your documented desktop test setup, 60 fps in the busy scene, and an initial transfer under 2 MB compressed. Record Chrome Performance traces, inspect `renderer.info.render.calls`, and fix the largest measured bottleneck. Use procedural or locally bundled assets with documented rights.
6. **Play the production preview.** Run `npm run build` and `npm run preview`. Open a fresh desktop Chrome session and verify first frame, keyboard focus, one win, one loss, and restart. Check 1280×720 and a narrower desktop window. The player should reach gameplay without login, installation, remote generation calls, or an API key.
7. **Package the build.** Run `(cd dist && zip -r ../game.zip .)` so `index.html` is at the archive root. Extract into a new directory, serve over HTTP, and replay using a nested URL path. Confirm the event's own submission rules before uploading.
