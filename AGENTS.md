# Building with jamkit Starter

Read [the jam-game skill](skills/jam-game/SKILL.md) before turning the template into a game.

- `src/main.js` configures Relay Practice. `src/relay.js` owns the scene, input, game loop, and menus. `src/style.css` owns presentation.
- `demo/` is the Night Relay reference. Build your game through the root entry point so `npm run build` produces its static site in `dist/`. Keep the reference working when changing shared code in this repository.
- Run `npm run build` and play the production preview in desktop Chrome. Check first launch, finish, and restart using a clean browser session.
- Keep runtime assets local and paths relative to the deployment. The game starts without accounts, API keys, or external services.
