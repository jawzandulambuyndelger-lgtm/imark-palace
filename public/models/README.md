# IMARK Palace — 3D Model Asset Pipeline

This directory holds the GLB assets loaded by the 3D configurator (`src/components/3d/ModelLoader.tsx`).

## Expected Files

1. `public/models/imark-palace.glb` **(Required for final photorealistic production)**
   - Photorealistic Blender-modeled 3D building created from the supplied exterior renders and L-shaped floor plans.
   - Recommended: Draco-compressed (`KHR_draco_mesh_compression`) with optimized WebP/KTX2 textures (<= 2K per map).
   - Required scene hierarchy (exact names or mapped in `src/config/building.config.ts`):
     ```
     IMARK_BUILDING
       BASE
         FLOOR_B1 (optional indoor parking level)
       COMMERCIAL
         FLOOR_01
         FLOOR_02
       RESIDENTIAL
         FLOOR_03
           UNIT_03_A ... UNIT_03_L
         FLOOR_04
           UNIT_04_A ... UNIT_04_L
         FLOOR_05
           UNIT_05_A ... UNIT_05_L
         FLOOR_06
           UNIT_06_A ... UNIT_06_L
         FLOOR_07
           UNIT_07_A ... UNIT_07_J (with UNIT_07_I1)
         FLOOR_08
           UNIT_08_A ... UNIT_08_J (with UNIT_08_I1)
         FLOOR_09
           UNIT_09_A ... UNIT_09_J (with UNIT_09_I1)
         FLOOR_10
           UNIT_10_A ... UNIT_10_J (with UNIT_10_I2)
         FLOOR_11
           UNIT_11_A ... UNIT_11_J (with UNIT_11_I2)
         FLOOR_12
           UNIT_12_A ... UNIT_12_J (with UNIT_12_I2)
     ```

2. `public/models/imark-palace-blockout.glb` *(Optional)*
   - External low-detail blockout GLB if preferred over the built-in temporary procedural massing blockout.

## Current Status

No `.glb` file is present yet. The viewer automatically detects whether `/models/imark-palace.glb` (or `/models/imark-palace-blockout.glb`) exists via `HEAD` request before attempting GLTFLoader parsing, and falls back gracefully to the clearly labeled temporary L-shaped architectural massing blockout (`src/components/3d/TemporaryBlockoutModel.tsx`).
