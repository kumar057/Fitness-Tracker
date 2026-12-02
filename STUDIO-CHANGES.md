# HTF Studio edition

Original MIT license and author attribution retained. This edition adds a responsive desktop training dashboard, CSS 3D animated dumbbell hero, live weekly goal indicator, dark green design tokens, and reduced-motion-aware card interactions. Existing exercise guides and local storage are retained; no new anatomical exercise models were added.

## Verify and deploy
Use Node 22.19+ (or Node 24), run `npm ci`, `npm run typecheck`, `npm test`, `npm run build`. Import the repository into Vercel as Vite; existing vercel.json configures dist output. Do not commit node_modules or secrets.

Build verification in the editing environment was blocked by unavailable npm dependencies. Test before publishing.
