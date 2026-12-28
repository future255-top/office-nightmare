# 2.03.1a – Blender → GLB → Three.js (28.12.2026)

Technical pipeline probe only, not a character, animation approval, final art or a change to the game. Original neutral two-bone faceted prism, made procedurally with Blender. No third-party model, paid service, texture or external runtime dependency. The approved visual references remain private.

## Reproduce

From `v2/` with Blender 4.3.2 and Node 24 (Three.js r180 dependencies installed):

```sh
node tests/pipeline-node.mjs
CHROMIUM_EXECUTABLE=/path/to/working/chromium node tests/pipeline-browser.mjs
```

Set `BLENDER_EXECUTABLE` if Blender is not on PATH. Both tests generate their GLB in a disposable temporary directory and clean it up. The browser test serves the fixture and model from a separate local Vite test server, not from either production entry point. It expects two viewport passes, tests actual shader-rendered pixels and keeps a separate cloned skeleton. The script is compiled but its WebGL path has not yet been executed successfully in this environment.

For a standalone GLB: `blender -b --factory-startup --python-exit-code 1 --python tools/build-pipeline-probe.py -- /absolute/path/probe.glb`.

## Observed results

- Blender 4.3.2: original 42 geometric vertices, 80 triangles, two connected named bones, normalized blend weights, one faceted PBR material; binary GLB 14,568 bytes, no external buffers/images, Draco explicitly disabled (optional Draco library absent).
- GLB 2.0 export and Blender reimport PASS, including skin modifier, both named bones and both NLA tracks. Clip frames start at frame 0, not 1, avoiding a 1/30 s unintended time offset. Source units meters, Z-up in Blender converted to Y-up in glTF.
- Three.js revision 180 native `GLTFLoader.parseAsync` and `AnimationMixer` PASS: 156 exported flat-shaded weighted vertices (vertex duplication for face normals), 80 triangles, 1.600000 m height, floor origin Y≈0. Cast clip 0.8 s, idle 1.0 s. Max displacement of skinned vertices 0.584875 m in cast, 0.048135 m in idle, return-to-rest error 0. Independent SkeletonUtils clone remains at rest. The test updates the entire scene's world matrices rather than only mesh ancestors before evaluating the skin.
- Isolated browser fixture Vite build PASS; browser execution BLOCKED: installed Chromium launcher references missing browser binary; separate cloud browser could not connect to localhost. **No WebGL rendering, desktop/mobile browser test, final FPS or phone results claimed.** Run the supplied browser test when a workable Chromium is available. The neutral probe is not part of the production Vite build.
- Existing unchanged game: 92/92 unit tests PASS, production Vite build PASS. No code change to the battle engine, save data, renderer, or public v1.x.

## Next

2.03.1b WebGL verification remains open, required before integrating real models in the game. Blender work can continue under 2.03.2 while this environment blocker is pending. Start with a humanoid skeleton and reference-aligned Chronos work-in-progress only; present the actual model preview before finalization. Preserve natural full-haired ~30-year-old face, glasses, beard, plaid civilian outfit, red mathematical focus, not temporal magic. Define stable bone/clip names, apply scale/orientation, floor pivot, material/triangle budgets from PERFORMANCE_BASELINE.md; approve actual character and individual animations before expanding roster. Blender procedural creation is technically proven, not a guarantee of reference-level character quality. No external licensed model acquired or used.
