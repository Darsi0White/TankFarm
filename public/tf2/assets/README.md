# TankFarm 2.0 — MS-1 asset

The MS-1 hangar checks this same-origin path first:

`/tf2/assets/MS-1.glb`

This path must contain a binary glTF v2 file (GLB). Upload the user's authentic MS-1 source asset under the exact filename `MS-1.glb` in the `staging` branch to enable it for every visitor. The viewer's built-in model is shown only when the GLB is unavailable. A per-device model can also be chosen with **Загрузить МС-1 (.glb)** in the hangar, and is stored in IndexedDB.

The optimized user file supplied in chat is not automatically transferred into GitHub by the repository text API. Store the file at the path above to publish it globally. No changes should be made to production (`main`).
