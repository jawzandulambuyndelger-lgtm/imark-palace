# IMARK Palace — Asset Checklist & Blender GLB Integration Guide

## 1. Supplied & Integrated Assets (31 files verified)

Original files are preserved untouched in `assets/reference-package/`. Production web copies are organized in `public/images/`:

### Brand & Exterior
- `public/images/brand/imark-palace-logo.webp` — IMARK Palace official logo.
- `public/images/exterior/imark-palace-exterior.webp` — Main exterior render (note: contains center IMARK Palace watermark; replace with clean master render when available).
- `public/images/exterior/imark-palace-aerial.webp` — Clean aerial view showing L-shaped building massing and outdoor parking layout.
- `public/images/exterior/imark-palace-location-aerial.webp` — Location aerial photo showing Zhukov Square ("Жуковын талбай") and Post Office Branch 51 ("Шуудан 51 салбар").

### Floor Plans (kept strictly separate by floor group)
- `public/images/floor-plans/floors-3-6.webp` — 3–6 давхар (12 units/floor: A–L).
- `public/images/floor-plans/floors-7-9.webp` — 7–9 давхар (10 units/floor: A–H, I-1, J).
- `public/images/floor-plans/floors-10-12.webp` — 10–12 давхар (10 units/floor: A–H, I-2, J).

### Apartment Interior 3D Plans (22 unique layouts)
- **Floors 3–6**: `f3-6-unit-A.webp` through `f3-6-unit-L.webp` (12 files).
- **Floors 7–12**: `f7-12-unit-A.webp` through `f7-12-unit-H.webp`, `f7-12-unit-J.webp`, plus separate `f7-9-unit-I1.webp` (7–9 floors) and `f10-12-unit-I2.webp` (10–12 floors).

---

## 2. Missing / Pending Assets

1. **Final Photorealistic Blender GLB Model (`public/models/imark-palace.glb`)** — **REQUIRED**
   - Currently not supplied. The 3D viewer renders a clearly labeled temporary L-shaped massing blockout (`src/components/3d/TemporaryBlockoutModel.tsx`) until this file is added.
2. **Optional Clean Exterior Hero Render (no center watermark)**
   - Supplied exterior render (`imark-palace-exterior.webp`) includes a centered logo watermark. Supplying a clean high-res render (≥ 2400px wide) will elevate the Hero visual further.
3. **Optional Commercial (Floors 1–2) & B1 Parking Floor Plans**
   - Not present in the supplied package. The configurator currently displays verified capacity/usage details when B1 or Floors 1–2 are selected.
4. **Live Verified Inventory Feed**
   - Not supplied. No apartments are marked as available, reserved, or sold.

---

## 3. Data Verification Notes

- **Floors 3–6, Unit I Area Discrepancy**:
  - The furnished 3D interior plan card (`f3-6-unit-I.webp`) and project brief state **70.0 m²** (`70мкв`).
  - The 3–6 floor plan legend (`floors-3-6.webp`) prints **70.5 m²** (`I-70.5мкв`).
  - Both are documented and flagged transparently in `src/config/apartments.config.ts` and displayed as a verification notice in the Unit I detail panel.
- **Exact Cadastral Plot Coordinates**:
  - The embedded map centers on the eastern side of Zhukov Monument (`47.9182, 106.9532`). Confirm exact building plot coordinates with the developer before final launch.

---

## 4. Exact Steps to Integrate the Final Blender GLB Model

1. Model the L-shaped 12-story building + optional B1 base in Blender from the supplied exterior renders and floor plans.
2. Organize the Blender Outliner with these exact semantic object names (matching `src/config/building.config.ts` and `src/config/apartments.config.ts`):
   - `IMARK_BUILDING`
     - `BASE` → `FLOOR_B1`
     - `COMMERCIAL` → `FLOOR_01`, `FLOOR_02`
     - `RESIDENTIAL` → `FLOOR_03` .. `FLOOR_12`
       - Inside each residential floor, name individual apartment meshes `UNIT_03_A` .. `UNIT_03_L`, `UNIT_07_A` .. `UNIT_07_I1` .. `UNIT_07_J`, `UNIT_10_A` .. `UNIT_10_I2` .. `UNIT_10_J`.
3. Apply scale (`Ctrl+A → Scale`), orient +Y up, center building footprint near world origin `(0, 0, 0)` with ground level at `Y = 0`.
4. Optimize textures (WebP/PNG ≤ 2K) and export as `.glb` with **Draco mesh compression** enabled.
5. Place the exported file at:
   `public/models/imark-palace.glb`
6. Reload the website — `src/components/3d/ModelLoader.tsx` automatically detects `/models/imark-palace.glb` via `HEAD` probe, loads it with `DRACOLoader`, binds floor separation & opacity fading to `FLOOR_01..FLOOR_12`, binds apartment clicks to `UNIT_XX_Y`, and replaces the temporary blockout notice with `"Blender GLB 3D загвар идэвхтэй"`.
