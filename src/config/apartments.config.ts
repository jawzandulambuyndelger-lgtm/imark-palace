import type { FloorGroupId } from './building.config';

/**
 * Inventory status is intentionally decoupled from static architectural floor plans.
 * Never assume availability unless live verified inventory data is connected.
 */
export type InventoryStatus = 'unconfirmed';

export interface PlanHotspotRect {
  /** SVG polygon points in 0..1000 coordinate space matching the square supplied floor plan image */
  points: string;
  /** Label anchor center in 0..1000 coordinate space */
  labelX: number;
  labelY: number;
}

export interface BlockoutUnitVolume {
  /** Schematic massing coordinates in Three.js units (relative to floor group center) for the temporary L-shaped blockout only */
  x: number;
  z: number;
  width: number;
  depth: number;
}

export interface ApartmentTemplate {
  /** Stable template key scoped to its floor group */
  templateId: string;
  /** Exact label as printed on the supplied floor plan (e.g. "A", "I-1", "I-2") */
  unitLabel: string;
  /** Sanitized token for semantic 3D object naming (e.g. "A", "I1", "I2") */
  objectToken: string;
  floorGroupId: FloorGroupId;
  areaSqm: number;
  /** Room count verified from the supplied furnished 3D interior plan cards */
  rooms: number;
  /** Supplied furnished 3D interior plan image path */
  interiorPlanImage: string;
  /** Subtle tint hex used for non-color-only visual differentiation on plan overlays */
  accentHex: string;
  /** Hotspot polygon matching the unit footprint on the supplied floor plan image */
  planHotspot: PlanHotspotRect;
  /** Schematic volume in the temporary 3D L-shaped blockout (NOT architectural dimensions) */
  blockoutVolume: BlockoutUnitVolume;
  /** Transparent flag whenever supplied source materials have a discrepancy needing manual verification */
  verificationNoteMn?: string;
}

export interface FloorGroupConfig {
  id: FloorGroupId;
  labelMn: string;
  shortRangeMn: string;
  floors: number[];
  unitsPerFloor: number;
  floorPlanImage: string;
  descriptionMn: string;
  templates: ApartmentTemplate[];
}

export interface ApartmentInstance {
  /** Stable globally unique identifier, e.g. "F03-A", "F07-I1", "F12-I2" */
  id: string;
  /** Semantic 3D node name in Blender GLB, e.g. "UNIT_03_A", "UNIT_10_I2" */
  objectName: string;
  floorNumber: number;
  floorGroupId: FloorGroupId;
  floorGroupLabelMn: string;
  floorPlanImage: string;
  unitLabel: string;
  areaSqm: number;
  rooms: number;
  interiorPlanImage: string;
  accentHex: string;
  planHotspot: PlanHotspotRect;
  blockoutVolume: BlockoutUnitVolume;
  verificationNoteMn?: string;
  inventoryStatus: InventoryStatus;
}

/**
 * Helper: convert 0..1000 floor-plan coordinates (150..845 X, 215..825 Y)
 * into centered schematic Three.js footprint coordinates for the temporary blockout.
 * Total footprint width ≈ 14 units, depth ≈ 12.2 units (schematic proportion only, NOT real meters).
 */
function planRectToBlockout(
  x1: number,
  y1: number,
  x2: number,
  y2: number
): BlockoutUnitVolume {
  const scale = 0.02;
  const centerX = 498;
  const centerY = 520;
  const inset = 6; // small architectural gap between unit blockout cells
  const w = Math.max((x2 - x1 - inset) * scale, 0.5);
  const d = Math.max((y2 - y1 - inset) * scale, 0.5);
  const cx = ((x1 + x2) / 2 - centerX) * scale;
  const cz = ((y1 + y2) / 2 - centerY) * scale;
  return {
    x: Number(cx.toFixed(3)),
    z: Number(cz.toFixed(3)),
    width: Number(w.toFixed(3)),
    depth: Number(d.toFixed(3)),
  };
}

/**
 * CRITICAL DATA INTEGRITY:
 * Floors 3–6 (A–L), Floors 7–9 (A–H, I-1, J), and Floors 10–12 (A–H, I-2, J)
 * are preserved as three completely separate architectural layout definitions
 * matching each supplied floor plan image and furnished interior plan card.
 */
export const FLOOR_GROUPS_CONFIG: FloorGroupConfig[] = [
  {
    id: 'group-3-6',
    labelMn: '3–6 давхар',
    shortRangeMn: '3–6',
    floors: [3, 4, 5, 6],
    unitsPerFloor: 12,
    floorPlanImage: '/images/floor-plans/floors-3-6.webp',
    descriptionMn: 'Давхартаа 12 айлтай (A–L), 2 болон 3 өрөөний сонголттой төлөвлөлт.',
    templates: [
      {
        templateId: 'g36-A',
        unitLabel: 'A',
        objectToken: 'A',
        floorGroupId: 'group-3-6',
        areaSqm: 68.6,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-A.webp',
        accentHex: '#C6A56B',
        planHotspot: {
          points: '393,216 504,216 504,421 393,421',
          labelX: 448,
          labelY: 300,
        },
        blockoutVolume: planRectToBlockout(393, 216, 504, 421),
      },
      {
        templateId: 'g36-B',
        unitLabel: 'B',
        objectToken: 'B',
        floorGroupId: 'group-3-6',
        areaSqm: 72.5,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-B.webp',
        accentHex: '#2E7D5B',
        planHotspot: {
          points: '150,216 393,216 393,318 150,318',
          labelX: 288,
          labelY: 274,
        },
        blockoutVolume: planRectToBlockout(150, 216, 393, 318),
      },
      {
        templateId: 'g36-C',
        unitLabel: 'C',
        objectToken: 'C',
        floorGroupId: 'group-3-6',
        areaSqm: 59.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-C.webp',
        accentHex: '#8A6546',
        planHotspot: {
          points: '150,318 355,318 355,418 150,418',
          labelX: 284,
          labelY: 372,
        },
        blockoutVolume: planRectToBlockout(150, 318, 355, 418),
      },
      {
        templateId: 'g36-D',
        unitLabel: 'D',
        objectToken: 'D',
        floorGroupId: 'group-3-6',
        areaSqm: 59.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-D.webp',
        accentHex: '#6E72B5',
        planHotspot: {
          points: '150,418 355,418 355,518 150,518',
          labelX: 284,
          labelY: 472,
        },
        blockoutVolume: planRectToBlockout(150, 418, 355, 518),
      },
      {
        templateId: 'g36-E',
        unitLabel: 'E',
        objectToken: 'E',
        floorGroupId: 'group-3-6',
        areaSqm: 54.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-E.webp',
        accentHex: '#3B9470',
        planHotspot: {
          points: '150,518 355,518 355,595 285,595 285,618 150,618',
          labelX: 284,
          labelY: 568,
        },
        blockoutVolume: planRectToBlockout(150, 518, 355, 616),
      },
      {
        templateId: 'g36-F',
        unitLabel: 'F',
        objectToken: 'F',
        floorGroupId: 'group-3-6',
        areaSqm: 88.9,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-F.webp',
        accentHex: '#D17A47',
        planHotspot: {
          points: '150,618 285,618 285,595 355,595 355,650 285,650 285,824 150,824',
          labelX: 228,
          labelY: 716,
        },
        blockoutVolume: planRectToBlockout(150, 618, 285, 824),
      },
      {
        templateId: 'g36-G',
        unitLabel: 'G',
        objectToken: 'G',
        floorGroupId: 'group-3-6',
        areaSqm: 61.0,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-G.webp',
        accentHex: '#D16C97',
        planHotspot: {
          points: '285,618 388,618 388,824 285,824',
          labelX: 344,
          labelY: 716,
        },
        blockoutVolume: planRectToBlockout(285, 618, 388, 824),
      },
      {
        templateId: 'g36-H',
        unitLabel: 'H',
        objectToken: 'H',
        floorGroupId: 'group-3-6',
        areaSqm: 65.2,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-H.webp',
        accentHex: '#C7A93E',
        planHotspot: {
          points: '388,618 495,618 495,824 388,824',
          labelX: 442,
          labelY: 716,
        },
        blockoutVolume: planRectToBlockout(388, 618, 495, 824),
      },
      {
        templateId: 'g36-I',
        unitLabel: 'I',
        objectToken: 'I',
        floorGroupId: 'group-3-6',
        areaSqm: 70.0,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-I.webp',
        accentHex: '#3B9BB8',
        planHotspot: {
          points: '495,618 612,618 612,824 495,824',
          labelX: 554,
          labelY: 716,
        },
        blockoutVolume: planRectToBlockout(495, 618, 612, 824),
        verificationNoteMn:
          'Анхаарна уу: I сууцны талбай дотоод план зурагт 70.0 м², харин 3–6 давхрын ерөнхий планд 70.5 м² гэж тэмдэглэгдсэн тул нарийвчилсан талбайг борлуулалтын албанаас баталгаажуулна уу.',
      },
      {
        templateId: 'g36-J',
        unitLabel: 'J',
        objectToken: 'J',
        floorGroupId: 'group-3-6',
        areaSqm: 49.5,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-J.webp',
        accentHex: '#C95454',
        planHotspot: {
          points: '612,618 684,618 684,718 718,718 718,824 612,824',
          labelX: 656,
          labelY: 716,
        },
        blockoutVolume: planRectToBlockout(612, 618, 718, 824),
      },
      {
        templateId: 'g36-K',
        unitLabel: 'K',
        objectToken: 'K',
        floorGroupId: 'group-3-6',
        areaSqm: 86.2,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-K.webp',
        accentHex: '#4FA368',
        planHotspot: {
          points: '684,618 844,618 844,824 718,824 718,718 684,718',
          labelX: 778,
          labelY: 716,
        },
        blockoutVolume: planRectToBlockout(718, 618, 844, 824),
      },
      {
        templateId: 'g36-L',
        unitLabel: 'L',
        objectToken: 'L',
        floorGroupId: 'group-3-6',
        areaSqm: 61.5,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f3-6-unit-L.webp',
        accentHex: '#5A73A8',
        planHotspot: {
          points: '612,514 844,514 844,618 710,618 710,590 612,590',
          labelX: 748,
          labelY: 566,
        },
        blockoutVolume: planRectToBlockout(612, 514, 844, 616),
      },
    ],
  },
  {
    id: 'group-7-9',
    labelMn: '7–9 давхар',
    shortRangeMn: '7–9',
    floors: [7, 8, 9],
    unitsPerFloor: 10,
    floorPlanImage: '/images/floor-plans/floors-7-9.webp',
    descriptionMn:
      'Давхартаа 10 айлтай (A–H, I-1, J), 2–5 өрөөний өргөтгөсөн төлөвлөлт.',
    templates: [
      {
        templateId: 'g79-A',
        unitLabel: 'A',
        objectToken: 'A',
        floorGroupId: 'group-7-9',
        areaSqm: 68.6,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-A.webp',
        accentHex: '#C6A56B',
        planHotspot: {
          points: '393,216 505,216 505,421 393,421',
          labelX: 448,
          labelY: 300,
        },
        blockoutVolume: planRectToBlockout(393, 216, 505, 421),
      },
      {
        templateId: 'g79-B',
        unitLabel: 'B',
        objectToken: 'B',
        floorGroupId: 'group-7-9',
        areaSqm: 134.8,
        rooms: 5,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-B.webp',
        accentHex: '#C97B7B',
        planHotspot: {
          points: '153,216 393,216 393,335 356,335 356,418 153,418',
          labelX: 286,
          labelY: 350,
        },
        blockoutVolume: planRectToBlockout(153, 216, 393, 418),
      },
      {
        templateId: 'g79-C',
        unitLabel: 'C',
        objectToken: 'C',
        floorGroupId: 'group-7-9',
        areaSqm: 59.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-C.webp',
        accentHex: '#6E72B5',
        planHotspot: {
          points: '153,418 356,418 356,518 153,518',
          labelX: 286,
          labelY: 470,
        },
        blockoutVolume: planRectToBlockout(153, 418, 356, 518),
      },
      {
        templateId: 'g79-D',
        unitLabel: 'D',
        objectToken: 'D',
        floorGroupId: 'group-7-9',
        areaSqm: 54.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-D.webp',
        accentHex: '#3B9470',
        planHotspot: {
          points: '153,518 356,518 356,595 288,595 288,618 153,618',
          labelX: 286,
          labelY: 568,
        },
        blockoutVolume: planRectToBlockout(153, 518, 356, 616),
      },
      {
        templateId: 'g79-E',
        unitLabel: 'E',
        objectToken: 'E',
        floorGroupId: 'group-7-9',
        areaSqm: 88.9,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-E.webp',
        accentHex: '#D17A47',
        planHotspot: {
          points: '153,618 288,618 288,595 356,595 356,650 288,650 288,824 153,824',
          labelX: 230,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(153, 618, 288, 824),
      },
      {
        templateId: 'g79-F',
        unitLabel: 'F',
        objectToken: 'F',
        floorGroupId: 'group-7-9',
        areaSqm: 61.0,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-F.webp',
        accentHex: '#D16C97',
        planHotspot: {
          points: '288,618 390,618 390,824 288,824',
          labelX: 344,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(288, 618, 390, 824),
      },
      {
        templateId: 'g79-G',
        unitLabel: 'G',
        objectToken: 'G',
        floorGroupId: 'group-7-9',
        areaSqm: 65.2,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-G.webp',
        accentHex: '#C7A93E',
        planHotspot: {
          points: '390,618 498,618 498,824 390,824',
          labelX: 444,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(390, 618, 498, 824),
      },
      {
        templateId: 'g79-H',
        unitLabel: 'H',
        objectToken: 'H',
        floorGroupId: 'group-7-9',
        areaSqm: 104.8,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-H.webp',
        accentHex: '#3B9BB8',
        planHotspot: {
          points: '498,618 668,618 668,824 498,824',
          labelX: 583,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(498, 618, 668, 824),
      },
      {
        templateId: 'g79-I1',
        unitLabel: 'I-1',
        objectToken: 'I1',
        floorGroupId: 'group-7-9',
        areaSqm: 102.8,
        rooms: 4,
        interiorPlanImage: '/images/apartment-plans/f7-9-unit-I1.webp',
        accentHex: '#4FA368',
        planHotspot: {
          points: '668,618 846,618 846,824 668,824',
          labelX: 764,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(668, 618, 846, 824),
      },
      {
        templateId: 'g79-J',
        unitLabel: 'J',
        objectToken: 'J',
        floorGroupId: 'group-7-9',
        areaSqm: 61.5,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-J.webp',
        accentHex: '#5A73A8',
        planHotspot: {
          points: '614,514 846,514 846,618 712,618 712,590 614,590',
          labelX: 748,
          labelY: 566,
        },
        blockoutVolume: planRectToBlockout(614, 514, 846, 616),
      },
    ],
  },
  {
    id: 'group-10-12',
    labelMn: '10–12 давхар',
    shortRangeMn: '10–12',
    floors: [10, 11, 12],
    unitsPerFloor: 10,
    floorPlanImage: '/images/floor-plans/floors-10-12.webp',
    descriptionMn:
      'Давхартаа 10 айлтай (A–H, I-2, J), баруун доод жигүүрт I-2 төлөвлөлттэй дээд давхрууд.',
    templates: [
      {
        templateId: 'g1012-A',
        unitLabel: 'A',
        objectToken: 'A',
        floorGroupId: 'group-10-12',
        areaSqm: 68.6,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-A.webp',
        accentHex: '#C6A56B',
        planHotspot: {
          points: '393,216 505,216 505,421 393,421',
          labelX: 448,
          labelY: 300,
        },
        blockoutVolume: planRectToBlockout(393, 216, 505, 421),
      },
      {
        templateId: 'g1012-B',
        unitLabel: 'B',
        objectToken: 'B',
        floorGroupId: 'group-10-12',
        areaSqm: 134.8,
        rooms: 5,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-B.webp',
        accentHex: '#C97B7B',
        planHotspot: {
          points: '153,216 393,216 393,335 356,335 356,418 153,418',
          labelX: 286,
          labelY: 350,
        },
        blockoutVolume: planRectToBlockout(153, 216, 393, 418),
      },
      {
        templateId: 'g1012-C',
        unitLabel: 'C',
        objectToken: 'C',
        floorGroupId: 'group-10-12',
        areaSqm: 59.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-C.webp',
        accentHex: '#6E72B5',
        planHotspot: {
          points: '153,418 356,418 356,518 153,518',
          labelX: 286,
          labelY: 470,
        },
        blockoutVolume: planRectToBlockout(153, 418, 356, 518),
      },
      {
        templateId: 'g1012-D',
        unitLabel: 'D',
        objectToken: 'D',
        floorGroupId: 'group-10-12',
        areaSqm: 54.8,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-D.webp',
        accentHex: '#3B9470',
        planHotspot: {
          points: '153,518 356,518 356,595 288,595 288,618 153,618',
          labelX: 286,
          labelY: 568,
        },
        blockoutVolume: planRectToBlockout(153, 518, 356, 616),
      },
      {
        templateId: 'g1012-E',
        unitLabel: 'E',
        objectToken: 'E',
        floorGroupId: 'group-10-12',
        areaSqm: 88.9,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-E.webp',
        accentHex: '#D17A47',
        planHotspot: {
          points: '153,618 288,618 288,595 356,595 356,650 288,650 288,824 153,824',
          labelX: 230,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(153, 618, 288, 824),
      },
      {
        templateId: 'g1012-F',
        unitLabel: 'F',
        objectToken: 'F',
        floorGroupId: 'group-10-12',
        areaSqm: 61.0,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-F.webp',
        accentHex: '#D16C97',
        planHotspot: {
          points: '288,618 390,618 390,824 288,824',
          labelX: 344,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(288, 618, 390, 824),
      },
      {
        templateId: 'g1012-G',
        unitLabel: 'G',
        objectToken: 'G',
        floorGroupId: 'group-10-12',
        areaSqm: 65.2,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-G.webp',
        accentHex: '#C7A93E',
        planHotspot: {
          points: '390,618 498,618 498,824 390,824',
          labelX: 444,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(390, 618, 498, 824),
      },
      {
        templateId: 'g1012-H',
        unitLabel: 'H',
        objectToken: 'H',
        floorGroupId: 'group-10-12',
        areaSqm: 104.8,
        rooms: 3,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-H.webp',
        accentHex: '#3B9BB8',
        planHotspot: {
          points: '498,618 668,618 668,824 498,824',
          labelX: 583,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(498, 618, 668, 824),
      },
      {
        templateId: 'g1012-I2',
        unitLabel: 'I-2',
        objectToken: 'I2',
        floorGroupId: 'group-10-12',
        areaSqm: 102.8,
        rooms: 4,
        interiorPlanImage: '/images/apartment-plans/f10-12-unit-I2.webp',
        accentHex: '#4FA368',
        planHotspot: {
          points: '668,618 846,618 846,824 668,824',
          labelX: 764,
          labelY: 696,
        },
        blockoutVolume: planRectToBlockout(668, 618, 846, 824),
      },
      {
        templateId: 'g1012-J',
        unitLabel: 'J',
        objectToken: 'J',
        floorGroupId: 'group-10-12',
        areaSqm: 61.5,
        rooms: 2,
        interiorPlanImage: '/images/apartment-plans/f7-12-unit-J.webp',
        accentHex: '#5A73A8',
        planHotspot: {
          points: '614,514 846,514 846,618 712,618 712,590 614,590',
          labelX: 748,
          labelY: 566,
        },
        blockoutVolume: planRectToBlockout(614, 514, 846, 616),
      },
    ],
  },
];

/**
 * Generates all 108 unique residential apartment instances across floors 3–12:
 * - Floors 3–6: 4 floors × 12 units = 48
 * - Floors 7–9: 3 floors × 10 units = 30
 * - Floors 10–12: 3 floors × 10 units = 30
 * Total = 108 apartments
 */
export const ALL_APARTMENTS: ApartmentInstance[] = FLOOR_GROUPS_CONFIG.flatMap(
  (group) =>
    group.floors.flatMap((floorNumber) => {
      const paddedFloor = String(floorNumber).padStart(2, '0');
      return group.templates.map((tpl) => ({
        id: `F${paddedFloor}-${tpl.objectToken}`,
        objectName: `UNIT_${paddedFloor}_${tpl.objectToken}`,
        floorNumber,
        floorGroupId: group.id,
        floorGroupLabelMn: group.labelMn,
        floorPlanImage: group.floorPlanImage,
        unitLabel: tpl.unitLabel,
        areaSqm: tpl.areaSqm,
        rooms: tpl.rooms,
        interiorPlanImage: tpl.interiorPlanImage,
        accentHex: tpl.accentHex,
        planHotspot: tpl.planHotspot,
        blockoutVolume: tpl.blockoutVolume,
        verificationNoteMn: tpl.verificationNoteMn,
        inventoryStatus: 'unconfirmed' as const,
      }));
    })
);

export function getFloorGroupById(
  groupId: FloorGroupId
): FloorGroupConfig | undefined {
  return FLOOR_GROUPS_CONFIG.find((group) => group.id === groupId);
}

export function getFloorGroupForFloor(
  floorNumber: number
): FloorGroupConfig | undefined {
  return FLOOR_GROUPS_CONFIG.find((group) =>
    group.floors.includes(floorNumber)
  );
}

export function getApartmentsForFloor(floorNumber: number): ApartmentInstance[] {
  return ALL_APARTMENTS.filter((apt) => apt.floorNumber === floorNumber);
}

export function getApartmentById(id: string): ApartmentInstance | undefined {
  return ALL_APARTMENTS.find((apt) => apt.id === id);
}
