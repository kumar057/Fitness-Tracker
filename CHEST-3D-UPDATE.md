# Chest 3D workout update

Adds a realtime 3D bench-press exercise demonstration to the existing Exercise Player.

- Existing animated GLB push-up exercise is retained.
- Bench press now uses a lightweight procedural Three.js athlete and barbell, with an animated press, visible chest muscle highlight, bench and weights.
- The existing exercise viewer's play/pause, loop, slow motion, speed, timeline seeking, camera orbit, and muscle visibility flags are wired into the new demonstration.
- No new dependencies, credentials or external models required.

This is a **stylised instructional animation**, not a medical/anatomical rig or a replacement for a coach's technique advice.

Files modified:
- `src/data/exerciseMedia.ts`
- `src/features/exercise/three/ExerciseScene.tsx`
- `src/features/exercise/three/BenchPressModel.tsx` (new)

To run: `npm ci && npm run dev`.
To verify: `npm run typecheck && npm test && npm run build`.