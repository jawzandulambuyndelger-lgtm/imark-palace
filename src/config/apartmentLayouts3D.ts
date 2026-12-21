export type ApartmentArchetypeKey =
  | 'A_68_6'
  | 'B_72_5'
  | 'B_134_8'
  | 'C_59_8' // shared layout for 3-6 C/D (59.8), H (65.2) and 7-12 C (59.8), G (65.2)
  | 'E_54_8' // shared layout for 3-6 E (54.8) and 7-12 D (54.8)
  | 'F_88_9' // shared layout for 3-6 F (88.9) and 7-12 E (88.9)
  | 'G_61_0' // shared layout for 3-6 G (61.0) and 7-12 F (61.0)
  | 'I_70_0'
  | 'J_49_5'
  | 'K_86_2'
  | 'L_61_5' // shared layout for 3-6 L (61.5) and 7-12 J (61.5)
  | 'H_104_8'
  | 'I1_102_8'
  | 'I2_102_8';

export type FloorZoneFinish = 'wood' | 'tile' | 'balcony' | 'closet';

/** Coordinates use normalized 0..1 space inside the apartment bounding box (x: left->right, z: top->bottom) */
export interface ZoneRect {
  x: number;
  z: number;
  w: number;
  d: number;
  finish: FloorZoneFinish;
}

export interface WallSpec {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  exterior?: boolean;
  /** Window glass opening with sheer curtains along exterior wall */
  window?: boolean;
  /** Glazed balcony rail/frame */
  balconyGlass?: boolean;
}

export type FurnitureKind =
  | 'sofa'
  | 'l_sofa'
  | 'bed'
  | 'single_bed'
  | 'dining_rect'
  | 'dining_round'
  | 'kitchen'
  | 'kitchen_dark'
  | 'island'
  | 'bathtub'
  | 'shower'
  | 'vanity'
  | 'wardrobe'
  | 'tv_console'
  | 'rug'
  | 'table_coffee'
  | 'desk';

export interface FurnitureItem {
  kind: FurnitureKind;
  /** Center position in normalized 0..1 space */
  x: number;
  z: number;
  /** Footprint dimensions in normalized 0..1 space */
  w: number;
  d: number;
  /** Rotation around Y in radians (0 = faces +Z, PI/2 = faces +X, PI = faces -Z, -PI/2 = faces -X) */
  rot?: number;
  color?: string;
}

export interface ApartmentLayout3D {
  key: ApartmentArchetypeKey;
  /** Aspect ratio width / depth matching the official furnished 3D plan card */
  aspect: number;
  zones: ZoneRect[];
  walls: WallSpec[];
  furniture: FurnitureItem[];
}

/**
 * Resolves any IMARK Palace apartment instance (floor group + unit label)
 * to its exact verified official 3D architectural layout archetype.
 */
export function resolveApartmentArchetype(
  floorGroupId: string,
  unitLabel: string
): ApartmentArchetypeKey {
  if (unitLabel === 'A') return 'A_68_6';
  if (floorGroupId === 'group-3-6') {
    switch (unitLabel) {
      case 'B':
        return 'B_72_5';
      case 'C':
      case 'D':
      case 'H':
        return 'C_59_8';
      case 'E':
        return 'E_54_8';
      case 'F':
        return 'F_88_9';
      case 'G':
        return 'G_61_0';
      case 'I':
        return 'I_70_0';
      case 'J':
        return 'J_49_5';
      case 'K':
        return 'K_86_2';
      case 'L':
        return 'L_61_5';
      default:
        return 'A_68_6';
    }
  }
  // Floors 7–9 and 10–12
  switch (unitLabel) {
    case 'B':
      return 'B_134_8';
    case 'C':
    case 'G':
      return 'C_59_8';
    case 'D':
      return 'E_54_8';
    case 'E':
      return 'F_88_9';
    case 'F':
      return 'G_61_0';
    case 'H':
      return 'H_104_8';
    case 'I-1':
      return 'I1_102_8';
    case 'I-2':
      return 'I2_102_8';
    case 'J':
      return 'L_61_5';
    default:
      return 'A_68_6';
  }
}

/**
 * Exact architectural 3D layouts transcribed directly from all 14 unique
 * official IMARK Palace furnished 3D interior plan cards.
 */
export const APARTMENT_LAYOUTS_3D: Record<ApartmentArchetypeKey, ApartmentLayout3D> = {
  /* =========================================================================
     1. A-СУУЦ (68.6 м², 3 өрөө — 3–12 давхар)
     Top-center balcony, left kids bedroom + lower-left kitchen, center living/dining,
     bottom-center glass-shower bath, right master bedroom + lower-right walk-in closet.
     ========================================================================= */
  A_68_6: {
    key: 'A_68_6',
    aspect: 1.52,
    zones: [
      { x: 0.0, z: 0.14, w: 1.0, d: 0.86, finish: 'wood' },
      { x: 0.36, z: 0.0, w: 0.24, d: 0.14, finish: 'balcony' },
      { x: 0.38, z: 0.64, w: 0.26, d: 0.36, finish: 'tile' },
      { x: 0.78, z: 0.62, w: 0.22, d: 0.38, finish: 'closet' },
    ],
    walls: [
      // Outer shell
      { x1: 0, z1: 0.14, x2: 0.36, z2: 0.14, exterior: true, window: true },
      { x1: 0.36, z1: 0.14, x2: 0.60, z2: 0.14, exterior: true, window: true },
      { x1: 0.60, z1: 0.14, x2: 1.0, z2: 0.14, exterior: true, window: true },
      { x1: 0.36, z1: 0.0, x2: 0.60, z2: 0.0, balconyGlass: true },
      { x1: 0.36, z1: 0.0, x2: 0.36, z2: 0.14, balconyGlass: true },
      { x1: 0.60, z1: 0.0, x2: 0.60, z2: 0.14, balconyGlass: true },
      { x1: 0, z1: 0.14, x2: 0, z2: 1.0, exterior: true },
      { x1: 1, z1: 0.14, x2: 1, z2: 1.0, exterior: true },
      { x1: 0, z1: 1.0, x2: 1, z2: 1.0, exterior: true },
      // Left bedroom partition
      { x1: 0.33, z1: 0.14, x2: 0.33, z2: 0.54 },
      { x1: 0.0, z1: 0.56, x2: 0.26, z2: 0.56 },
      // Bottom-center bathroom walls
      { x1: 0.38, z1: 0.64, x2: 0.38, z2: 1.0 },
      { x1: 0.64, z1: 0.64, x2: 0.64, z2: 1.0 },
      { x1: 0.38, z1: 0.64, x2: 0.56, z2: 0.64 },
      // Right master bedroom & lower walk-in closet
      { x1: 0.72, z1: 0.14, x2: 0.72, z2: 0.54 },
      { x1: 0.72, z1: 0.62, x2: 1.0, z2: 0.62 },
      { x1: 0.78, z1: 0.62, x2: 0.78, z2: 0.86 },
    ],
    furniture: [
      // Kids bedroom (top-left)
      { kind: 'single_bed', x: 0.14, z: 0.34, w: 0.18, d: 0.28, rot: 0 },
      { kind: 'wardrobe', x: 0.27, z: 0.34, w: 0.08, d: 0.28 },
      // Kitchen (bottom-left)
      { kind: 'kitchen_dark', x: 0.16, z: 0.65, w: 0.26, d: 0.10 },
      { kind: 'kitchen_dark', x: 0.06, z: 0.80, w: 0.10, d: 0.26 },
      // Living & dining (center)
      { kind: 'dining_rect', x: 0.42, z: 0.40, w: 0.11, d: 0.18 },
      { kind: 'rug', x: 0.57, z: 0.38, w: 0.20, d: 0.30 },
      { kind: 'sofa', x: 0.53, z: 0.38, w: 0.10, d: 0.28, rot: Math.PI / 2 },
      { kind: 'table_coffee', x: 0.61, z: 0.38, w: 0.07, d: 0.12 },
      { kind: 'tv_console', x: 0.69, z: 0.38, w: 0.05, d: 0.24 },
      // Bathroom (bottom-center)
      { kind: 'shower', x: 0.43, z: 0.82, w: 0.09, d: 0.26 },
      { kind: 'vanity', x: 0.54, z: 0.72, w: 0.12, d: 0.08 },
      // Master bedroom (top-right)
      { kind: 'bed', x: 0.86, z: 0.38, w: 0.22, d: 0.28, rot: Math.PI / 2 },
      // Walk-in dark wardrobe (bottom-right)
      { kind: 'wardrobe', x: 0.94, z: 0.80, w: 0.08, d: 0.32, color: '#585D5B' },
      { kind: 'wardrobe', x: 0.86, z: 0.94, w: 0.14, d: 0.08, color: '#585D5B' },
    ],
  },

  /* =========================================================================
     2. B-СУУЦ (72.5 м², 3 өрөө — 3–6 давхар)
     Long rectangular layout: left balcony + master bed (bottom-left) + bedroom 2 (top-left),
     center dining + living lounge, top-right bathtub bath, bottom-right linear kitchen + entry.
     ========================================================================= */
  B_72_5: {
    key: 'B_72_5',
    aspect: 2.05,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.52, w: 0.11, d: 0.48, finish: 'balcony' },
      { x: 0.80, z: 0.0, w: 0.20, d: 0.48, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 1, z2: 0, exterior: true, window: true },
      { x1: 1, z1: 0, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 1, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.52, exterior: true, window: true },
      { x1: 0, z1: 0.52, x2: 0, z2: 1.0, balconyGlass: true },
      { x1: 0.11, z1: 0.52, x2: 0.11, z2: 1.0, exterior: true, window: true },
      // Left bedrooms split
      { x1: 0.35, z1: 0.0, x2: 0.35, z2: 0.46 },
      { x1: 0.35, z1: 0.58, x2: 0.35, z2: 1.0 },
      { x1: 0.0, z1: 0.50, x2: 0.35, z2: 0.50 },
      // Living / dining divider stub
      { x1: 0.57, z1: 0.0, x2: 0.57, z2: 0.46 },
      // Top-right bathroom
      { x1: 0.80, z1: 0.0, x2: 0.80, z2: 0.48 },
      { x1: 0.80, z1: 0.48, x2: 0.92, z2: 0.48 },
    ],
    furniture: [
      // Kids bedroom (top-left)
      { kind: 'single_bed', x: 0.22, z: 0.26, w: 0.16, d: 0.28 },
      { kind: 'desk', x: 0.08, z: 0.26, w: 0.09, d: 0.22 },
      // Master bedroom (bottom-left)
      { kind: 'bed', x: 0.23, z: 0.76, w: 0.18, d: 0.30, rot: -Math.PI / 2 },
      // Dining (center-left)
      { kind: 'dining_rect', x: 0.46, z: 0.42, w: 0.12, d: 0.22 },
      // Living (center-right)
      { kind: 'rug', x: 0.67, z: 0.34, w: 0.18, d: 0.36 },
      { kind: 'sofa', x: 0.63, z: 0.32, w: 0.09, d: 0.32, rot: Math.PI / 2 },
      { kind: 'tv_console', x: 0.77, z: 0.32, w: 0.04, d: 0.28 },
      // Kitchen along bottom-right wall
      { kind: 'kitchen', x: 0.68, z: 0.92, w: 0.26, d: 0.12 },
      // Bathroom (top-right)
      { kind: 'bathtub', x: 0.91, z: 0.12, w: 0.16, d: 0.18 },
      { kind: 'vanity', x: 0.84, z: 0.34, w: 0.07, d: 0.16 },
    ],
  },

  /* =========================================================================
     3. B-СУУЦ (134.8 м², 5 өрөө — 7–12 давхар)
     Grand 5-room corner layout: wide left balcony, center living + round dining + island kitchen,
     3 bedrooms across top (with master walk-in closet & shower bath right), 4th bedroom bottom-left,
     2nd full bathtub bathroom bottom-right.
     ========================================================================= */
  B_134_8: {
    key: 'B_134_8',
    aspect: 1.24,
    zones: [
      { x: 0.0, z: 0.0, w: 0.88, d: 1.0, finish: 'wood' },
      { x: 0.88, z: 0.06, w: 0.12, d: 0.56, finish: 'tile' },
      { x: 0.88, z: 0.06, w: 0.12, d: 0.26, finish: 'closet' },
      { x: 0.0, z: 0.18, w: 0.10, d: 0.44, finish: 'balcony' },
      { x: 0.68, z: 0.72, w: 0.20, d: 0.28, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 0.88, z2: 0, exterior: true, window: true },
      { x1: 0.88, z1: 0, x2: 0.88, z2: 0.06, exterior: true },
      { x1: 0.88, z1: 0.06, x2: 1.0, z2: 0.06, exterior: true },
      { x1: 1.0, z1: 0.06, x2: 1.0, z2: 0.62, exterior: true },
      { x1: 0.88, z1: 0.62, x2: 1.0, z2: 0.62, exterior: true },
      { x1: 0.88, z1: 0.62, x2: 0.88, z2: 1.0, exterior: true },
      { x1: 0, z1: 1.0, x2: 0.88, z2: 1.0, exterior: true },
      { x1: 0, z1: 0.62, x2: 0, z2: 1.0, exterior: true, window: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.18, exterior: true, window: true },
      { x1: 0, z1: 0.18, x2: 0, z2: 0.62, balconyGlass: true },
      { x1: 0.10, z1: 0.18, x2: 0.10, z2: 0.62, exterior: true, window: true },
      // Top row bedrooms (3 bedrooms across top)
      { x1: 0.0, z1: 0.22, x2: 0.56, z2: 0.22 },
      { x1: 0.28, z1: 0.0, x2: 0.28, z2: 0.22 },
      { x1: 0.56, z1: 0.0, x2: 0.56, z2: 0.52 },
      { x1: 0.56, z1: 0.52, x2: 0.78, z2: 0.52 },
      // Master closet & en-suite bath on far right
      { x1: 0.88, z1: 0.06, x2: 0.88, z2: 0.56 },
      { x1: 0.88, z1: 0.34, x2: 1.0, z2: 0.34 },
      // Bottom-left 4th bedroom
      { x1: 0.0, z1: 0.64, x2: 0.36, z2: 0.64 },
      { x1: 0.36, z1: 0.64, x2: 0.36, z2: 0.90 },
      // Bottom-right main bathroom
      { x1: 0.68, z1: 0.72, x2: 0.68, z2: 1.0 },
      { x1: 0.68, z1: 0.72, x2: 0.82, z2: 0.72 },
    ],
    furniture: [
      // Bedroom 1 (top-left)
      { kind: 'single_bed', x: 0.14, z: 0.11, w: 0.16, d: 0.16 },
      // Bedroom 2 (top-middle)
      { kind: 'single_bed', x: 0.42, z: 0.11, w: 0.16, d: 0.16 },
      // Master Suite (top-right)
      { kind: 'bed', x: 0.72, z: 0.28, w: 0.22, d: 0.24, rot: Math.PI / 2 },
      { kind: 'wardrobe', x: 0.94, z: 0.20, w: 0.08, d: 0.22, color: '#585D5B' },
      { kind: 'shower', x: 0.94, z: 0.48, w: 0.09, d: 0.18 },
      // 4th Bedroom (bottom-left, darker charcoal modern style)
      { kind: 'bed', x: 0.19, z: 0.82, w: 0.20, d: 0.22, color: '#4B5052' },
      // Grand Living Lounge & Round Dining (center)
      { kind: 'tv_console', x: 0.36, z: 0.26, w: 0.24, d: 0.04 },
      { kind: 'rug', x: 0.35, z: 0.42, w: 0.26, d: 0.22 },
      { kind: 'l_sofa', x: 0.34, z: 0.44, w: 0.24, d: 0.14 },
      { kind: 'dining_round', x: 0.22, z: 0.54, w: 0.14, d: 0.14 },
      // Kitchen + Island (bottom-center)
      { kind: 'kitchen', x: 0.52, z: 0.94, w: 0.26, d: 0.09 },
      { kind: 'island', x: 0.53, z: 0.78, w: 0.16, d: 0.08 },
      // Main Bathroom (bottom-right)
      { kind: 'bathtub', x: 0.82, z: 0.86, w: 0.09, d: 0.22 },
      { kind: 'vanity', x: 0.73, z: 0.92, w: 0.08, d: 0.10 },
    ],
  },

  /* =========================================================================
     4. C / D / H (3-6F) & C / G (7-12F) — 59.8 м² / 65.2 м², 2 өрөө
     Left-top balcony + top-center living room + bottom-left bedroom,
     right open dining + kitchen, top-right walk-in dark closet, bottom-right tub bath.
     ========================================================================= */
  C_59_8: {
    key: 'C_59_8',
    aspect: 1.62,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.0, w: 0.14, d: 0.46, finish: 'balcony' },
      { x: 0.82, z: 0.0, w: 0.18, d: 0.34, finish: 'closet' },
      { x: 0.72, z: 0.58, w: 0.28, d: 0.42, finish: 'tile' },
    ],
    walls: [
      { x1: 0.14, z1: 0, x2: 1.0, z2: 0, exterior: true },
      { x1: 0.0, z1: 0, x2: 0.14, z2: 0, balconyGlass: true },
      { x1: 0.0, z1: 0, x2: 0.0, z2: 0.46, balconyGlass: true },
      { x1: 0.14, z1: 0, x2: 0.14, z2: 0.46, exterior: true, window: true },
      { x1: 0.0, z1: 0.46, x2: 0.0, z2: 1.0, exterior: true, window: true },
      { x1: 0.0, z1: 1.0, x2: 1.0, z2: 1.0, exterior: true },
      { x1: 1.0, z1: 0.0, x2: 1.0, z2: 1.0, exterior: true },
      // Bedroom (bottom-left) walls
      { x1: 0.0, z1: 0.48, x2: 0.46, z2: 0.48 },
      { x1: 0.46, z1: 0.48, x2: 0.46, z2: 0.86 },
      // Top-right closet
      { x1: 0.82, z1: 0.0, x2: 0.82, z2: 0.34 },
      { x1: 0.82, z1: 0.34, x2: 0.92, z2: 0.34 },
      // Bottom-right bathroom
      { x1: 0.72, z1: 0.58, x2: 0.72, z2: 1.0 },
      { x1: 0.72, z1: 0.58, x2: 0.90, z2: 0.58 },
    ],
    furniture: [
      // Living room (top-left/center)
      { kind: 'tv_console', x: 0.36, z: 0.06, w: 0.24, d: 0.05 },
      { kind: 'rug', x: 0.34, z: 0.28, w: 0.26, d: 0.28 },
      { kind: 'l_sofa', x: 0.32, z: 0.32, w: 0.22, d: 0.15 },
      { kind: 'table_coffee', x: 0.36, z: 0.22, w: 0.09, d: 0.08 },
      // Bedroom (bottom-left)
      { kind: 'bed', x: 0.24, z: 0.75, w: 0.22, d: 0.30, rot: -Math.PI / 2 },
      { kind: 'wardrobe', x: 0.41, z: 0.72, w: 0.06, d: 0.26 },
      // Dining & Kitchen (center-right)
      { kind: 'dining_rect', x: 0.64, z: 0.28, w: 0.14, d: 0.22 },
      { kind: 'kitchen', x: 0.58, z: 0.92, w: 0.24, d: 0.12 },
      // Closet (top-right)
      { kind: 'wardrobe', x: 0.93, z: 0.17, w: 0.08, d: 0.28, color: '#50463E' },
      // Bathroom (bottom-right)
      { kind: 'bathtub', x: 0.84, z: 0.91, w: 0.22, d: 0.14 },
      { kind: 'vanity', x: 0.93, z: 0.72, w: 0.09, d: 0.16 },
    ],
  },

  /* =========================================================================
     5. E (3-6F) & D (7-12F) — 54.8 м², 2 өрөө
     Bottom-left balcony + dark-rug living room, top-left bedroom,
     center dining + top-center kitchen, far-right bathtub bathroom & lower entry.
     ========================================================================= */
  E_54_8: {
    key: 'E_54_8',
    aspect: 1.88,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.44, w: 0.12, d: 0.56, finish: 'balcony' },
      { x: 0.82, z: 0.0, w: 0.18, d: 0.58, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 1, z2: 0, exterior: true },
      { x1: 1, z1: 0, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 1, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.44, exterior: true, window: true },
      { x1: 0, z1: 0.44, x2: 0, z2: 1.0, balconyGlass: true },
      { x1: 0.12, z1: 0.44, x2: 0.12, z2: 1.0, exterior: true, window: true },
      // Bedroom (top-left) walls
      { x1: 0.0, z1: 0.44, x2: 0.48, z2: 0.44 },
      { x1: 0.48, z1: 0.0, x2: 0.48, z2: 0.36 },
      // Far-right bathroom walls
      { x1: 0.82, z1: 0.0, x2: 0.82, z2: 0.58 },
      { x1: 0.82, z1: 0.58, x2: 0.92, z2: 0.58 },
    ],
    furniture: [
      // Bedroom (top-left)
      { kind: 'bed', x: 0.25, z: 0.22, w: 0.20, d: 0.26 },
      { kind: 'wardrobe', x: 0.43, z: 0.20, w: 0.07, d: 0.28 },
      // Living room (bottom-left, modern charcoal rug + grey L-sofa)
      { kind: 'rug', x: 0.30, z: 0.72, w: 0.28, d: 0.38, color: '#9DA1A2' },
      { kind: 'l_sofa', x: 0.28, z: 0.84, w: 0.26, d: 0.16, color: '#C8C6C1' },
      { kind: 'tv_console', x: 0.30, z: 0.49, w: 0.24, d: 0.05 },
      // Dining & Kitchen (center)
      { kind: 'dining_rect', x: 0.57, z: 0.56, w: 0.11, d: 0.22 },
      { kind: 'kitchen', x: 0.67, z: 0.12, w: 0.24, d: 0.14 },
      // Bathroom (top-right)
      { kind: 'bathtub', x: 0.94, z: 0.28, w: 0.09, d: 0.44 },
      { kind: 'vanity', x: 0.86, z: 0.16, w: 0.07, d: 0.16 },
    ],
  },

  /* =========================================================================
     6. F (3-6F) & E (7-12F) — 88.9 м², 3 өрөө
     Distinctive corner layout with protruding entry corridor wing on right:
     bottom-left balcony, 2 left bedrooms, wide center living/round dining/kitchen,
     center-right bathroom, protruding right entryway hall.
     ========================================================================= */
  F_88_9: {
    key: 'F_88_9',
    aspect: 1.48,
    zones: [
      { x: 0.0, z: 0.0, w: 0.78, d: 1.0, finish: 'wood' },
      { x: 0.78, z: 0.46, w: 0.22, d: 0.44, finish: 'wood' },
      { x: 0.0, z: 0.68, w: 0.11, d: 0.32, finish: 'balcony' },
      { x: 0.58, z: 0.48, w: 0.20, d: 0.30, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 0.78, z2: 0, exterior: true, window: true },
      { x1: 0.78, z1: 0, x2: 0.78, z2: 0.46, exterior: true },
      { x1: 0.78, z1: 0.46, x2: 1.0, z2: 0.46, exterior: true },
      { x1: 1.0, z1: 0.46, x2: 1.0, z2: 0.90, exterior: true },
      { x1: 0.78, z1: 0.90, x2: 1.0, z2: 0.90, exterior: true },
      { x1: 0.78, z1: 0.90, x2: 0.78, z2: 1.0, exterior: true },
      { x1: 0, z1: 1.0, x2: 0.78, z2: 1.0, exterior: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.68, exterior: true, window: true },
      { x1: 0, z1: 0.68, x2: 0, z2: 1.0, balconyGlass: true },
      { x1: 0.11, z1: 0.68, x2: 0.11, z2: 1.0, exterior: true, window: true },
      // Two left bedrooms
      { x1: 0.0, z1: 0.48, x2: 0.32, z2: 0.48 },
      { x1: 0.32, z1: 0.0, x2: 0.32, z2: 0.40 },
      { x1: 0.32, z1: 0.56, x2: 0.32, z2: 1.0 },
      // Center-right bathroom
      { x1: 0.58, z1: 0.48, x2: 0.58, z2: 0.78 },
      { x1: 0.58, z1: 0.48, x2: 0.78, z2: 0.48 },
      { x1: 0.58, z1: 0.78, x2: 0.72, z2: 0.78 },
    ],
    furniture: [
      // Kids bedroom (top-left)
      { kind: 'single_bed', x: 0.16, z: 0.24, w: 0.16, d: 0.24 },
      { kind: 'desk', x: 0.26, z: 0.10, w: 0.09, d: 0.08 },
      // Master bedroom (bottom-left)
      { kind: 'bed', x: 0.21, z: 0.76, w: 0.17, d: 0.26, rot: Math.PI / 2 },
      // Living & Round Dining (top-center-right)
      { kind: 'dining_round', x: 0.43, z: 0.34, w: 0.14, d: 0.14 },
      { kind: 'rug', x: 0.60, z: 0.24, w: 0.22, d: 0.26 },
      { kind: 'sofa', x: 0.56, z: 0.24, w: 0.10, d: 0.24, rot: Math.PI / 2 },
      { kind: 'tv_console', x: 0.74, z: 0.24, w: 0.05, d: 0.24 },
      // Kitchen (bottom-center)
      { kind: 'kitchen_dark', x: 0.47, z: 0.86, w: 0.22, d: 0.12 },
      // Bathroom (center-right)
      { kind: 'bathtub', x: 0.68, z: 0.54, w: 0.16, d: 0.10 },
      { kind: 'vanity', x: 0.63, z: 0.68, w: 0.07, d: 0.12 },
      // Entry wardrobe in right wing
      { kind: 'wardrobe', x: 0.94, z: 0.66, w: 0.08, d: 0.26 },
    ],
  },

  /* =========================================================================
     7. G (3-6F) & F (7-12F) — 61.0 м², 2 өрөө
     Bottom-left balcony + dark-rug living room, top-left bedroom,
     top-center kitchen + dining, top-right bath, stepped entry foyer far right.
     ========================================================================= */
  G_61_0: {
    key: 'G_61_0',
    aspect: 1.72,
    zones: [
      { x: 0.0, z: 0.0, w: 0.82, d: 1.0, finish: 'wood' },
      { x: 0.82, z: 0.22, w: 0.18, d: 0.56, finish: 'wood' },
      { x: 0.0, z: 0.50, w: 0.12, d: 0.50, finish: 'balcony' },
      { x: 0.62, z: 0.0, w: 0.20, d: 0.52, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 0.82, z2: 0, exterior: true },
      { x1: 0.82, z1: 0, x2: 0.82, z2: 0.22, exterior: true },
      { x1: 0.82, z1: 0.22, x2: 1.0, z2: 0.22, exterior: true },
      { x1: 1.0, z1: 0.22, x2: 1.0, z2: 0.78, exterior: true },
      { x1: 0.82, z1: 0.78, x2: 1.0, z2: 0.78, exterior: true },
      { x1: 0.82, z1: 0.78, x2: 0.82, z2: 1.0, exterior: true },
      { x1: 0, z1: 1.0, x2: 0.82, z2: 1.0, exterior: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.50, exterior: true, window: true },
      { x1: 0, z1: 0.50, x2: 0, z2: 1.0, balconyGlass: true },
      { x1: 0.12, z1: 0.50, x2: 0.12, z2: 1.0, exterior: true, window: true },
      // Top-left bedroom
      { x1: 0.0, z1: 0.48, x2: 0.40, z2: 0.48 },
      { x1: 0.40, z1: 0.0, x2: 0.40, z2: 0.40 },
      // Top-right bathroom
      { x1: 0.62, z1: 0.0, x2: 0.62, z2: 0.52 },
      { x1: 0.62, z1: 0.52, x2: 0.74, z2: 0.52 },
    ],
    furniture: [
      // Master bedroom (top-left)
      { kind: 'bed', x: 0.22, z: 0.24, w: 0.20, d: 0.28 },
      // Living room (bottom-left)
      { kind: 'rug', x: 0.28, z: 0.74, w: 0.26, d: 0.36, color: '#9DA1A2' },
      { kind: 'l_sofa', x: 0.26, z: 0.84, w: 0.24, d: 0.16, color: '#B7B9B8' },
      { kind: 'tv_console', x: 0.28, z: 0.53, w: 0.22, d: 0.05 },
      // Kitchen & Dining (center)
      { kind: 'kitchen', x: 0.51, z: 0.18, w: 0.16, d: 0.28 },
      { kind: 'dining_rect', x: 0.54, z: 0.64, w: 0.12, d: 0.22 },
      // Bathroom (top-right)
      { kind: 'bathtub', x: 0.75, z: 0.26, w: 0.10, d: 0.40 },
      { kind: 'vanity', x: 0.66, z: 0.22, w: 0.06, d: 0.16 },
      // Entry closet (far right wing)
      { kind: 'wardrobe', x: 0.90, z: 0.30, w: 0.14, d: 0.10 },
    ],
  },

  /* =========================================================================
     8. I-СУУЦ (70.0 м², 2 өрөө — 3–6 давхар)
     Bottom-left balcony, top-left living room, bottom-left bedroom,
     center dining + dark L-kitchen bottom-center, bottom-right dark-accent bath, top-right entry.
     ========================================================================= */
  I_70_0: {
    key: 'I_70_0',
    aspect: 1.66,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.54, w: 0.12, d: 0.46, finish: 'balcony' },
      { x: 0.74, z: 0.54, w: 0.26, d: 0.46, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 1, z2: 0, exterior: true },
      { x1: 1, z1: 0, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 1, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.54, exterior: true, window: true },
      { x1: 0, z1: 0.54, x2: 0, z2: 1.0, balconyGlass: true },
      { x1: 0.12, z1: 0.54, x2: 0.12, z2: 1.0, exterior: true, window: true },
      // Bottom-left bedroom
      { x1: 0.12, z1: 0.52, x2: 0.46, z2: 0.52 },
      { x1: 0.46, z1: 0.52, x2: 0.46, z2: 0.86 },
      // Bottom-right bathroom
      { x1: 0.74, z1: 0.54, x2: 0.74, z2: 1.0 },
      { x1: 0.74, z1: 0.54, x2: 0.90, z2: 0.54 },
    ],
    furniture: [
      // Living room (top-left)
      { kind: 'tv_console', x: 0.24, z: 0.06, w: 0.22, d: 0.05 },
      { kind: 'rug', x: 0.26, z: 0.28, w: 0.26, d: 0.28 },
      { kind: 'l_sofa', x: 0.26, z: 0.34, w: 0.24, d: 0.16 },
      // Bedroom (bottom-left)
      { kind: 'bed', x: 0.28, z: 0.78, w: 0.20, d: 0.28, rot: -Math.PI / 2 },
      // Dining & Dark L-Kitchen (center)
      { kind: 'dining_rect', x: 0.58, z: 0.28, w: 0.14, d: 0.22 },
      { kind: 'kitchen_dark', x: 0.62, z: 0.92, w: 0.22, d: 0.10 },
      { kind: 'kitchen_dark', x: 0.54, z: 0.76, w: 0.10, d: 0.26 },
      // Bathroom (bottom-right)
      { kind: 'shower', x: 0.91, z: 0.84, w: 0.14, d: 0.24 },
      { kind: 'vanity', x: 0.84, z: 0.62, w: 0.14, d: 0.08, color: '#393E3D' },
      // Entry bench/closet (top-right)
      { kind: 'wardrobe', x: 0.92, z: 0.22, w: 0.08, d: 0.28 },
    ],
  },

  /* =========================================================================
     9. J-СУУЦ (49.5 м², 2 өрөө — 3–6 давхар)
     Compact 2-room: top-left balcony, bottom-left bedroom, top-center living,
     center-right dining + top-right kitchen, far-right bathtub bath.
     ========================================================================= */
  J_49_5: {
    key: 'J_49_5',
    aspect: 1.86,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.0, w: 0.16, d: 0.38, finish: 'balcony' },
      { x: 0.82, z: 0.20, w: 0.18, d: 0.80, finish: 'tile' },
    ],
    walls: [
      { x1: 0.16, z1: 0, x2: 1.0, z2: 0, exterior: true },
      { x1: 0.0, z1: 0, x2: 0.16, z2: 0, balconyGlass: true },
      { x1: 0.0, z1: 0, x2: 0.0, z2: 0.38, balconyGlass: true },
      { x1: 0.16, z1: 0, x2: 0.16, z2: 0.38, exterior: true, window: true },
      { x1: 0.0, z1: 0.38, x2: 0.0, z2: 1.0, exterior: true, window: true },
      { x1: 0.0, z1: 1.0, x2: 1.0, z2: 1.0, exterior: true },
      { x1: 1.0, z1: 0.0, x2: 1.0, z2: 1.0, exterior: true },
      // Bottom-left bedroom
      { x1: 0.0, z1: 0.44, x2: 0.42, z2: 0.44 },
      { x1: 0.42, z1: 0.44, x2: 0.42, z2: 0.86 },
      // Far-right bathroom
      { x1: 0.82, z1: 0.20, x2: 0.82, z2: 1.0 },
      { x1: 0.82, z1: 0.20, x2: 0.92, z2: 0.20 },
    ],
    furniture: [
      // Bedroom (bottom-left)
      { kind: 'bed', x: 0.22, z: 0.72, w: 0.22, d: 0.32, rot: -Math.PI / 2 },
      // Living (top-center)
      { kind: 'tv_console', x: 0.36, z: 0.06, w: 0.22, d: 0.05 },
      { kind: 'rug', x: 0.36, z: 0.26, w: 0.24, d: 0.26 },
      { kind: 'sofa', x: 0.36, z: 0.34, w: 0.22, d: 0.12 },
      // Dining & Kitchen (center-right)
      { kind: 'dining_rect', x: 0.56, z: 0.62, w: 0.12, d: 0.22 },
      { kind: 'kitchen', x: 0.68, z: 0.14, w: 0.24, d: 0.14 },
      // Bathroom (far-right)
      { kind: 'bathtub', x: 0.94, z: 0.72, w: 0.09, d: 0.42 },
      { kind: 'vanity', x: 0.86, z: 0.44, w: 0.06, d: 0.16 },
    ],
  },

  /* =========================================================================
     10. K-СУУЦ (86.2 м², 3 өрөө — 3–6 давхар)
     Corner 3-room: top-left balcony, 2 bedrooms along left, large open living +
     6-seat dining bottom-center, kitchen + island right, bath mid-right, entry top-right.
     ========================================================================= */
  K_86_2: {
    key: 'K_86_2',
    aspect: 1.32,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.0, w: 0.14, d: 0.28, finish: 'balcony' },
      { x: 0.78, z: 0.34, w: 0.22, d: 0.30, finish: 'tile' },
    ],
    walls: [
      { x1: 0.14, z1: 0, x2: 1.0, z2: 0, exterior: true },
      { x1: 0.0, z1: 0, x2: 0.14, z2: 0, balconyGlass: true },
      { x1: 0.0, z1: 0, x2: 0.0, z2: 0.28, balconyGlass: true },
      { x1: 0.14, z1: 0, x2: 0.14, z2: 0.28, exterior: true, window: true },
      { x1: 0.0, z1: 0.28, x2: 0.0, z2: 1.0, exterior: true, window: true },
      { x1: 0.0, z1: 1.0, x2: 1.0, z2: 1.0, exterior: true, window: true },
      { x1: 1.0, z1: 0.0, x2: 1.0, z2: 1.0, exterior: true },
      // Two left bedrooms
      { x1: 0.14, z1: 0.38, x2: 0.44, z2: 0.38 },
      { x1: 0.44, z1: 0.0, x2: 0.44, z2: 0.30 },
      { x1: 0.0, z1: 0.78, x2: 0.40, z2: 0.78 },
      { x1: 0.40, z1: 0.46, x2: 0.40, z2: 0.78 },
      // Right-mid bathroom
      { x1: 0.78, z1: 0.34, x2: 0.78, z2: 0.64 },
      { x1: 0.78, z1: 0.34, x2: 0.92, z2: 0.34 },
      { x1: 0.78, z1: 0.64, x2: 1.0, z2: 0.64 },
    ],
    furniture: [
      // Bedroom 1 (top-left)
      { kind: 'single_bed', x: 0.29, z: 0.19, w: 0.16, d: 0.22 },
      // Master Bedroom (mid-left)
      { kind: 'bed', x: 0.20, z: 0.58, w: 0.22, d: 0.24 },
      // Living Lounge & 6-seat Dining (center-bottom)
      { kind: 'tv_console', x: 0.44, z: 0.58, w: 0.05, d: 0.24 },
      { kind: 'rug', x: 0.58, z: 0.58, w: 0.22, d: 0.28 },
      { kind: 'l_sofa', x: 0.64, z: 0.58, w: 0.14, d: 0.26, rot: -Math.PI / 2 },
      { kind: 'dining_rect', x: 0.54, z: 0.86, w: 0.22, d: 0.14 },
      // Kitchen & Island (bottom-right)
      { kind: 'kitchen', x: 0.92, z: 0.82, w: 0.10, d: 0.30 },
      { kind: 'island', x: 0.78, z: 0.82, w: 0.09, d: 0.22 },
      // Bathroom (mid-right)
      { kind: 'shower', x: 0.91, z: 0.48, w: 0.12, d: 0.22 },
      { kind: 'vanity', x: 0.83, z: 0.48, w: 0.06, d: 0.14 },
      // Entry closet (top-right)
      { kind: 'wardrobe', x: 0.76, z: 0.10, w: 0.24, d: 0.10 },
    ],
  },

  /* =========================================================================
     11. L (3-6F) & J (7-12F) — 61.5 м², 2 өрөө
     Long horizontal plan: spacious bedroom left, entry hall bottom-left,
     open dining + cream L-sofa living center-right, protruding bath bottom-right,
     glazed balcony far-right!
     ========================================================================= */
  L_61_5: {
    key: 'L_61_5',
    aspect: 2.15,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 0.78, finish: 'wood' },
      { x: 0.88, z: 0.0, w: 0.12, d: 0.78, finish: 'balcony' },
      { x: 0.52, z: 0.74, w: 0.22, d: 0.26, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 0.88, z2: 0, exterior: true, window: true },
      { x1: 0.88, z1: 0, x2: 1.0, z2: 0, balconyGlass: true },
      { x1: 1.0, z1: 0, x2: 1.0, z2: 0.78, balconyGlass: true },
      { x1: 0.88, z1: 0, x2: 0.88, z2: 0.78, exterior: true, window: true },
      { x1: 0.88, z1: 0.78, x2: 1.0, z2: 0.78, balconyGlass: true },
      { x1: 0.74, z1: 0.78, x2: 0.88, z2: 0.78, exterior: true },
      { x1: 0.74, z1: 0.78, x2: 0.74, z2: 1.0, exterior: true },
      { x1: 0.52, z1: 1.0, x2: 0.74, z2: 1.0, exterior: true },
      { x1: 0.52, z1: 0.78, x2: 0.52, z2: 1.0, exterior: true },
      { x1: 0.0, z1: 0.78, x2: 0.52, z2: 0.78, exterior: true },
      { x1: 0.0, z1: 0.0, x2: 0.0, z2: 0.78, exterior: true, window: true },
      // Bedroom left partition
      { x1: 0.36, z1: 0.0, x2: 0.36, z2: 0.56 },
      // Bathroom top entry wall
      { x1: 0.52, z1: 0.74, x2: 0.66, z2: 0.74 },
    ],
    furniture: [
      // Master bedroom (left)
      { kind: 'bed', x: 0.16, z: 0.38, w: 0.18, d: 0.34, rot: Math.PI / 2 },
      { kind: 'wardrobe', x: 0.32, z: 0.30, w: 0.06, d: 0.36, color: '#464A4B' },
      // Dining (center)
      { kind: 'dining_rect', x: 0.48, z: 0.32, w: 0.10, d: 0.24 },
      // Living (right-center)
      { kind: 'tv_console', x: 0.69, z: 0.06, w: 0.22, d: 0.05 },
      { kind: 'rug', x: 0.69, z: 0.34, w: 0.24, d: 0.34 },
      { kind: 'l_sofa', x: 0.69, z: 0.48, w: 0.24, d: 0.15 },
      // Kitchen tucked bottom-right near balcony
      { kind: 'kitchen', x: 0.80, z: 0.70, w: 0.14, d: 0.10 },
      // Protruding Bathroom (bottom-center-right)
      { kind: 'bathtub', x: 0.66, z: 0.88, w: 0.12, d: 0.18 },
      { kind: 'vanity', x: 0.57, z: 0.88, w: 0.07, d: 0.16 },
    ],
  },

  /* =========================================================================
     12. H-СУУЦ (104.8 м², 3 өрөө — 7–12 давхар)
     Wide luxury 3-room: full-height glazed balcony along far-left, spacious living +
     round dining bottom-left, 2nd bedroom mid-left, master bedroom top-center with
     en-suite shower top-right, dark L-kitchen & 2nd bath bottom-right.
     ========================================================================= */
  H_104_8: {
    key: 'H_104_8',
    aspect: 1.30,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.26, w: 0.11, d: 0.68, finish: 'balcony' },
      { x: 0.72, z: 0.0, w: 0.14, d: 0.34, finish: 'tile' },
      { x: 0.78, z: 0.46, w: 0.22, d: 0.26, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 1, z2: 0, exterior: true, window: true },
      { x1: 1, z1: 0, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 1, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.26, exterior: true, window: true },
      { x1: 0, z1: 0.26, x2: 0, z2: 0.94, balconyGlass: true },
      { x1: 0.11, z1: 0.26, x2: 0.11, z2: 0.94, exterior: true, window: true },
      { x1: 0, z1: 0.94, x2: 0, z2: 1.0, exterior: true },
      // Master bedroom (top-center)
      { x1: 0.26, z1: 0.0, x2: 0.26, z2: 0.34 },
      { x1: 0.26, z1: 0.34, x2: 0.64, z2: 0.34 },
      { x1: 0.72, z1: 0.0, x2: 0.72, z2: 0.34 },
      // En-suite bath (top-right)
      { x1: 0.86, z1: 0.0, x2: 0.86, z2: 0.34 },
      { x1: 0.72, z1: 0.34, x2: 0.82, z2: 0.34 },
      // Bedroom 2 (mid-left)
      { x1: 0.11, z1: 0.34, x2: 0.48, z2: 0.34 },
      { x1: 0.11, z1: 0.62, x2: 0.48, z2: 0.62 },
      { x1: 0.48, z1: 0.34, x2: 0.48, z2: 0.56 },
      // Main bath (mid-right)
      { x1: 0.78, z1: 0.46, x2: 0.78, z2: 0.72 },
      { x1: 0.78, z1: 0.46, x2: 1.0, z2: 0.46 },
      { x1: 0.78, z1: 0.72, x2: 0.92, z2: 0.72 },
    ],
    furniture: [
      // Master bedroom (top-center)
      { kind: 'bed', x: 0.50, z: 0.16, w: 0.22, d: 0.24 },
      { kind: 'wardrobe', x: 0.67, z: 0.16, w: 0.07, d: 0.24 },
      // En-suite shower bath (top-right)
      { kind: 'shower', x: 0.79, z: 0.12, w: 0.11, d: 0.16 },
      // Bedroom 2 (mid-left)
      { kind: 'bed', x: 0.28, z: 0.48, w: 0.20, d: 0.20, rot: Math.PI / 2 },
      // Living + Round Dining (bottom-left)
      { kind: 'rug', x: 0.32, z: 0.80, w: 0.26, d: 0.24 },
      { kind: 'l_sofa', x: 0.26, z: 0.82, w: 0.22, d: 0.16 },
      { kind: 'dining_round', x: 0.52, z: 0.82, w: 0.14, d: 0.14 },
      // Dark L-Kitchen (bottom-right)
      { kind: 'kitchen_dark', x: 0.86, z: 0.94, w: 0.24, d: 0.10 },
      { kind: 'kitchen_dark', x: 0.94, z: 0.82, w: 0.10, d: 0.22 },
      // Main Bath (mid-right)
      { kind: 'bathtub', x: 0.90, z: 0.59, w: 0.16, d: 0.18 },
    ],
  },

  /* =========================================================================
     13. I-1 СУУЦ (102.8 м², 4 өрөө — 7–9 давхар)
     Corner 4-room (3 bedrooms + living + enclosed bottom-right room & compact dark kitchen):
     top-left balcony, 2 bedrooms along left, 3rd master bedroom top-center,
     2 bathrooms top-right, living room center, 4th bedroom bottom-center-right + dark kitchen right.
     ========================================================================= */
  I1_102_8: {
    key: 'I1_102_8',
    aspect: 1.22,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.06, w: 0.12, d: 0.24, finish: 'balcony' },
      { x: 0.66, z: 0.0, w: 0.16, d: 0.28, finish: 'tile' },
      { x: 0.82, z: 0.36, w: 0.18, d: 0.24, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 1, z2: 0, exterior: true, window: true },
      { x1: 1, z1: 0, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 1, x2: 1, z2: 1, exterior: true, window: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.06, exterior: true },
      { x1: 0, z1: 0.06, x2: 0, z2: 0.30, balconyGlass: true },
      { x1: 0.12, z1: 0.06, x2: 0.12, z2: 0.30, exterior: true, window: true },
      { x1: 0, z1: 0.30, x2: 0, z2: 1.0, exterior: true, window: true },
      // Top-center bedroom 3
      { x1: 0.30, z1: 0.0, x2: 0.30, z2: 0.28 },
      { x1: 0.30, z1: 0.28, x2: 0.60, z2: 0.28 },
      { x1: 0.66, z1: 0.0, x2: 0.66, z2: 0.28 },
      // Left 2 bedrooms
      { x1: 0.0, z1: 0.56, x2: 0.34, z2: 0.56 },
      { x1: 0.34, z1: 0.30, x2: 0.34, z2: 0.86 },
      // Bathrooms (top-right & mid-right)
      { x1: 0.82, z1: 0.0, x2: 0.82, z2: 0.28 },
      { x1: 0.82, z1: 0.36, x2: 1.0, z2: 0.36 },
      { x1: 0.82, z1: 0.36, x2: 0.82, z2: 0.60 },
      { x1: 0.82, z1: 0.60, x2: 1.0, z2: 0.60 },
      // Enclosed bedroom at bottom-right-center (unique to I-1!)
      { x1: 0.62, z1: 0.66, x2: 0.62, z2: 1.0 },
      { x1: 0.62, z1: 0.66, x2: 0.82, z2: 0.66 },
    ],
    furniture: [
      // Bedroom 1 (mid-left)
      { kind: 'single_bed', x: 0.18, z: 0.42, w: 0.16, d: 0.18 },
      // Bedroom 2 (bottom-left)
      { kind: 'bed', x: 0.16, z: 0.78, w: 0.18, d: 0.22 },
      // Master Bedroom 3 (top-center)
      { kind: 'bed', x: 0.48, z: 0.14, w: 0.20, d: 0.20 },
      { kind: 'wardrobe', x: 0.35, z: 0.14, w: 0.07, d: 0.22, color: '#4B4F50' },
      // Center Living Room
      { kind: 'tv_console', x: 0.39, z: 0.60, w: 0.05, d: 0.24 },
      { kind: 'rug', x: 0.52, z: 0.58, w: 0.20, d: 0.26 },
      { kind: 'sofa', x: 0.56, z: 0.58, w: 0.10, d: 0.24, rot: -Math.PI / 2 },
      // 4th Room / Bedroom (bottom-center-right — distinguishes I-1 from I-2!)
      { kind: 'single_bed', x: 0.74, z: 0.84, w: 0.18, d: 0.22, color: '#707476' },
      // Compact Dark Kitchen (far bottom-right)
      { kind: 'kitchen_dark', x: 0.92, z: 0.80, w: 0.10, d: 0.28 },
      // Bathrooms
      { kind: 'shower', x: 0.74, z: 0.12, w: 0.12, d: 0.18 },
      { kind: 'bathtub', x: 0.91, z: 0.48, w: 0.14, d: 0.18 },
    ],
  },

  /* =========================================================================
     14. I-2 СУУЦ (102.8 м², 4 өрөө — 10–12 давхар)
     Open-plan 10–12F variant: 3 bedrooms left & top, 2 baths + entry top-right,
     EXPANSIVE open living + 6-seat dining + long dark kitchen along bottom-right!
     ========================================================================= */
  I2_102_8: {
    key: 'I2_102_8',
    aspect: 1.22,
    zones: [
      { x: 0.0, z: 0.0, w: 1.0, d: 1.0, finish: 'wood' },
      { x: 0.0, z: 0.06, w: 0.12, d: 0.24, finish: 'balcony' },
      { x: 0.66, z: 0.0, w: 0.16, d: 0.28, finish: 'tile' },
      { x: 0.82, z: 0.34, w: 0.18, d: 0.24, finish: 'tile' },
    ],
    walls: [
      { x1: 0, z1: 0, x2: 1, z2: 0, exterior: true, window: true },
      { x1: 1, z1: 0, x2: 1, z2: 1, exterior: true },
      { x1: 0, z1: 1, x2: 1, z2: 1, exterior: true, window: true },
      { x1: 0, z1: 0, x2: 0, z2: 0.06, exterior: true },
      { x1: 0, z1: 0.06, x2: 0, z2: 0.30, balconyGlass: true },
      { x1: 0.12, z1: 0.06, x2: 0.12, z2: 0.30, exterior: true, window: true },
      { x1: 0, z1: 0.30, x2: 0, z2: 1.0, exterior: true, window: true },
      // Top-center bedroom 3
      { x1: 0.30, z1: 0.0, x2: 0.30, z2: 0.28 },
      { x1: 0.30, z1: 0.28, x2: 0.60, z2: 0.28 },
      { x1: 0.66, z1: 0.0, x2: 0.66, z2: 0.28 },
      // Left 2 bedrooms
      { x1: 0.0, z1: 0.56, x2: 0.34, z2: 0.56 },
      { x1: 0.34, z1: 0.30, x2: 0.34, z2: 0.86 },
      // 2 Bathrooms (top-right & mid-right)
      { x1: 0.82, z1: 0.0, x2: 0.82, z2: 0.28 },
      { x1: 0.82, z1: 0.34, x2: 1.0, z2: 0.34 },
      { x1: 0.82, z1: 0.34, x2: 0.82, z2: 0.58 },
      { x1: 0.82, z1: 0.58, x2: 1.0, z2: 0.58 },
    ],
    furniture: [
      // Bedroom 1 (mid-left)
      { kind: 'single_bed', x: 0.18, z: 0.42, w: 0.16, d: 0.18 },
      // Bedroom 2 (bottom-left)
      { kind: 'bed', x: 0.16, z: 0.78, w: 0.18, d: 0.22 },
      // Master Bedroom 3 (top-center)
      { kind: 'bed', x: 0.48, z: 0.14, w: 0.20, d: 0.20 },
      // Expansive Open Living Room + 6-seat Dining + Full Kitchen (distinguishes I-2 from I-1!)
      { kind: 'tv_console', x: 0.39, z: 0.62, w: 0.05, d: 0.26 },
      { kind: 'rug', x: 0.53, z: 0.64, w: 0.20, d: 0.28 },
      { kind: 'l_sofa', x: 0.56, z: 0.64, w: 0.14, d: 0.26, rot: -Math.PI / 2 },
      { kind: 'dining_rect', x: 0.74, z: 0.74, w: 0.15, d: 0.24 },
      { kind: 'kitchen_dark', x: 0.93, z: 0.79, w: 0.10, d: 0.36 },
      { kind: 'kitchen_dark', x: 0.82, z: 0.94, w: 0.24, d: 0.09 },
      // Bathrooms
      { kind: 'shower', x: 0.74, z: 0.12, w: 0.12, d: 0.18 },
      { kind: 'bathtub', x: 0.91, z: 0.46, w: 0.14, d: 0.18 },
      // Entry closet (far top-right)
      { kind: 'wardrobe', x: 0.92, z: 0.14, w: 0.10, d: 0.20 },
    ],
  },
};
