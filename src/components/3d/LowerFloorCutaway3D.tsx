'use client';

import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { createHerringboneWoodTexture } from './FurnishedUnitInterior';

const CROP_W = 696;
const CROP_H = 610;
const PLAN_SCALE = 0.02;

/** Identical L-shaped slab geometry to Floors 3–12 (FloorCutaway3D.tsx) */
function createCutawayLSlab(thickness: number, pad = 0): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const xMin = -(CROP_W / 2) * PLAN_SCALE - pad;
  const xMax = +(CROP_W / 2) * PLAN_SCALE + pad;
  const xInner = (510 - 498) * PLAN_SCALE + pad;
  const yNorth = +(CROP_H / 2) * PLAN_SCALE + pad;
  const ySouth = -(CROP_H / 2) * PLAN_SCALE - pad;
  const yInner = -(508 - 520) * PLAN_SCALE + pad;

  shape.moveTo(xMin, ySouth);
  shape.lineTo(xMax, ySouth);
  shape.lineTo(xMax, yInner);
  shape.lineTo(xInner, yInner);
  shape.lineTo(xInner, yNorth);
  shape.lineTo(xMin, yNorth);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: false,
  });
  geom.rotateX(-Math.PI / 2);
  return geom;
}

/** Crisp cutaway wall segment with dark architectural top cap */
function CutawayWall({
  x,
  z,
  w,
  d,
  h = 0.88,
  glass = false,
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  h?: number;
  glass?: boolean;
}) {
  if (glass) {
    return (
      <group position={[x, 0, z]}>
        <mesh position={[0, 0.12, 0]}>
          <boxGeometry args={[w, 0.24, d]} />
          <meshStandardMaterial color="#EAE6DE" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.12 + (h - 0.16) / 2, 0]}>
          <boxGeometry args={[w, h - 0.24, d]} />
          <meshStandardMaterial
            color="#9BB7C4"
            roughness={0.18}
            metalness={0.25}
            transparent
            opacity={0.34}
          />
        </mesh>
        <mesh position={[0, h, 0]}>
          <boxGeometry args={[w + 0.02, 0.035, d + 0.02]} />
          <meshStandardMaterial color="#2A312F" roughness={0.65} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={[x, h / 2, z]}>
      <mesh>
        <boxGeometry args={[w, h, d]} />
        <meshStandardMaterial color="#F7F5F0" roughness={0.74} />
      </mesh>
      <mesh position={[0, h / 2 + 0.012, 0]}>
        <boxGeometry args={[w + 0.015, 0.03, d + 0.015]} />
        <meshStandardMaterial color="#2A312F" roughness={0.68} />
      </mesh>
    </group>
  );
}

/** Compact stylized car for the B1 underground garage */
function GarageCar({
  position,
  rotationY = 0,
  color = '#E6EAE8',
}: {
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.18, 0]}>
        <boxGeometry args={[0.68, 0.22, 1.38]} />
        <meshStandardMaterial color={color} roughness={0.36} metalness={0.32} />
      </mesh>
      <mesh position={[0, 0.34, -0.05]}>
        <boxGeometry args={[0.56, 0.16, 0.72]} />
        <meshStandardMaterial color="#273136" roughness={0.22} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.425, -0.05]}>
        <boxGeometry args={[0.52, 0.03, 0.58]} />
        <meshStandardMaterial color={color} roughness={0.38} />
      </mesh>
    </group>
  );
}

/** Painted yellow indoor parking stall outline */
function IndoorParkingBay({
  position,
  rotationY = 0,
  width = 0.96,
  depth = 1.72,
  carColor,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  depth?: number;
  carColor?: string;
}) {
  const line = 0.04;
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Back line */}
      <mesh position={[0, 0.025, -depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, line]} />
        <meshBasicMaterial color="#E5CE4F" />
      </mesh>
      {/* Left & right dividers */}
      <mesh position={[-width / 2, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[line, depth]} />
        <meshBasicMaterial color="#E5CE4F" />
      </mesh>
      <mesh position={[width / 2, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[line, depth]} />
        <meshBasicMaterial color="#E5CE4F" />
      </mesh>
      {/* Subtle bay pad */}
      <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width - 0.08, depth - 0.08]} />
        <meshStandardMaterial color="#4A5054" roughness={0.9} />
      </mesh>
      {carColor && <GarageCar position={[0, 0.02, 0.04]} color={carColor} />}
    </group>
  );
}

/** Floating pin respecting zIndexRange so it never bleeds above modals */
function ZonePin({
  position,
  label,
  accent = '#0F332D',
  hideHtmlLabels,
}: {
  position: [number, number, number];
  label: string;
  accent?: string;
  hideHtmlLabels: boolean;
}) {
  if (hideHtmlLabels) return null;
  return (
    <Html
      position={position}
      center
      distanceFactor={20}
      zIndexRange={[10, 0]}
      style={{ pointerEvents: 'none' }}
    >
      <div className="px-2.5 py-1 bg-white/95 text-[#171A19] border border-[#171A19]/15 shadow-sm text-[10px] font-heading font-semibold whitespace-nowrap flex items-center gap-1.5">
        <span
          className="inline-block w-1.5 h-1.5 rounded-full shrink-0"
          style={{ backgroundColor: accent }}
        />
        <span>{label}</span>
      </div>
    </Html>
  );
}

/** Shared central elevator & stairwell core aligned exactly with Floors 3–12 */
function SharedCentralCore() {
  return (
    <group name="CENTRAL_CORE" position={[-1.05, 0, -0.15]}>
      <mesh position={[0, 0.022, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.45, 2.3]} />
        <meshStandardMaterial color="#E2DFD7" roughness={0.7} />
      </mesh>
      <mesh position={[-0.65, 0.42, -0.35]}>
        <boxGeometry args={[0.92, 0.84, 0.92]} />
        <meshStandardMaterial color="#DDD9D0" roughness={0.78} />
      </mesh>
      <mesh position={[-0.65, 0.85, -0.35]}>
        <boxGeometry args={[0.94, 0.03, 0.94]} />
        <meshStandardMaterial color="#2C3331" roughness={0.7} />
      </mesh>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0.45, 0.07 + i * 0.09, -0.6 + i * 0.2]}>
          <boxGeometry args={[0.88, 0.08, 0.2]} />
          <meshStandardMaterial color="#CFCBC2" roughness={0.82} />
        </mesh>
      ))}
    </group>
  );
}

/** B1 Underground Heated Garage (30 indoor parking bays + ramp + concrete column grid) */
function B1ParkingInterior({ hideHtmlLabels }: { hideHtmlLabels: boolean }) {
  const carPalette = [
    '#EDF0EF',
    '#2E3438',
    '#8B9296',
    '#C4363C',
    '#D5DBDE',
    '#3B4652',
    '#F5F7F6',
  ];

  // Exactly 30 numbered indoor parking bays laid out inside the L-shaped B1 footprint
  const bays: Array<{
    pos: [number, number, number];
    rotY: number;
    car?: string;
  }> = [
    // West wall row: 9 bays facing East (+X)
    ...Array.from({ length: 9 }).map((_, i) => ({
      pos: [-5.85, 0, -4.65 + i * 1.12] as [number, number, number],
      rotY: Math.PI / 2,
      car: i % 2 === 0 ? carPalette[i % carPalette.length] : undefined,
    })),
    // North wall row: 3 bays facing South (+Z)
    ...Array.from({ length: 3 }).map((_, i) => ({
      pos: [-3.9 + i * 1.25, 0, -4.95] as [number, number, number],
      rotY: 0,
      car: i !== 1 ? carPalette[(i + 2) % carPalette.length] : undefined,
    })),
    // South wall row: 9 bays facing North (-Z)
    ...Array.from({ length: 9 }).map((_, i) => ({
      pos: [-4.45 + i * 1.18, 0, 4.95] as [number, number, number],
      rotY: Math.PI,
      car: i % 2 === 1 ? carPalette[(i + 1) % carPalette.length] : undefined,
    })),
    // East wall row: 4 bays facing West (-X)
    ...Array.from({ length: 4 }).map((_, i) => ({
      pos: [5.85, 0, 0.8 + i * 1.12] as [number, number, number],
      rotY: -Math.PI / 2,
      car: i % 2 === 0 ? carPalette[(i + 3) % carPalette.length] : undefined,
    })),
    // Inner courtyard north wall of Wing B: 3 bays facing South (+Z)
    ...Array.from({ length: 3 }).map((_, i) => ({
      pos: [1.55 + i * 1.25, 0, 0.85] as [number, number, number],
      rotY: 0,
      car: i === 1 ? carPalette[5] : undefined,
    })),
    // Center island bays near elevator core: 2 bays facing West (-X)
    { pos: [-2.85, 0, -2.65], rotY: -Math.PI / 2, car: carPalette[0] },
    { pos: [-2.85, 0, -1.52], rotY: -Math.PI / 2 },
  ];

  // Structural reinforced-concrete columns matching the cast-in-place frame
  const columns: [number, number][] = [
    [-4.2, -2.8],
    [-4.2, 0.2],
    [-4.2, 3.0],
    [-1.4, 3.0],
    [1.6, 3.0],
    [4.4, 3.0],
  ];

  return (
    <group name="B1_GARAGE_INTERIOR">
      {/* Dark Epoxy Concrete Garage Surface over both L-wings */}
      <mesh position={[-3.36, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.08, 12.06]} />
        <meshStandardMaterial color="#3D4246" roughness={0.86} />
      </mesh>
      <mesh position={[3.6, 0.014, 2.93]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.62, 6.2]} />
        <meshStandardMaterial color="#3D4246" roughness={0.86} />
      </mesh>

      {/* Painted Driving Aisle Center Guide Lines */}
      <mesh position={[-3.95, 0.022, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.07, 7.6]} />
        <meshBasicMaterial color="#9CA3A6" />
      </mesh>
      <mesh position={[0.45, 0.022, 2.95]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8.8, 0.07]} />
        <meshBasicMaterial color="#9CA3A6" />
      </mesh>

      {/* Vehicle Access Ramp entering from North-East Courtyard */}
      <group position={[-0.75, 0, -4.45]}>
        <mesh position={[0, 0.14, 0]} rotation={[0.16, 0, 0]}>
          <boxGeometry args={[1.65, 0.08, 2.6]} />
          <meshStandardMaterial color="#595E62" roughness={0.9} />
        </mesh>
        {/* Safety yellow barrier curbs */}
        <mesh position={[-0.86, 0.2, 0]}>
          <boxGeometry args={[0.1, 0.26, 2.6]} />
          <meshStandardMaterial color="#D9B63E" roughness={0.6} />
        </mesh>
        <mesh position={[0.86, 0.2, 0]}>
          <boxGeometry args={[0.1, 0.26, 2.6]} />
          <meshStandardMaterial color="#D9B63E" roughness={0.6} />
        </mesh>
      </group>

      {/* 30 Indoor Parking Bays */}
      {bays.map((bay, idx) => (
        <IndoorParkingBay
          key={idx}
          position={bay.pos}
          rotationY={bay.rotY}
          carColor={bay.car}
        />
      ))}

      {/* Reinforced Concrete Structural Columns */}
      {columns.map(([cx, cz], idx) => (
        <group key={idx} position={[cx, 0.42, cz]}>
          <mesh>
            <boxGeometry args={[0.38, 0.84, 0.38]} />
            <meshStandardMaterial color="#C8C4BC" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.43, 0]}>
            <boxGeometry args={[0.4, 0.03, 0.4]} />
            <meshStandardMaterial color="#2A312F" roughness={0.7} />
          </mesh>
        </group>
      ))}

      <ZonePin
        position={[-4.2, 1.05, 1.6]}
        label="B1 дулаан зогсоол • 30"
        accent="#C6A56B"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[-0.75, 1.05, -4.45]}
        label="Авто орц / Рамп"
        accent="#E5CE4F"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[-1.05, 1.15, -0.15]}
        label="Лифт & Шат"
        accent="#0F332D"
        hideHtmlLabels={hideHtmlLabels}
      />
    </group>
  );
}

/** 1st Floor Commercial, Retail & Main Residential Reception Lobby */
function Floor1CommercialInterior({
  woodTexture,
  hideHtmlLabels,
}: {
  woodTexture: THREE.Texture | null;
  hideHtmlLabels: boolean;
}) {
  return (
    <group name="FLOOR1_COMMERCIAL_INTERIOR">
      {/* Marble Stone Lobby & Retail Floor Base */}
      <mesh position={[-3.36, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.08, 12.06]} />
        <meshStandardMaterial color="#ECE8DF" roughness={0.55} />
      </mesh>
      <mesh position={[3.6, 0.014, 2.93]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.62, 6.2]} />
        <meshStandardMaterial color="#EAE5DB" roughness={0.58} />
      </mesh>

      {/* Warm Oak Zone for Coffee Lounge (North-West Wing) */}
      <mesh position={[-4.55, 0.018, -3.55]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.5, 4.8]} />
        <meshStandardMaterial map={woodTexture} color="#FFFFFF" roughness={0.8} />
      </mesh>

      {/* Interior Commercial Partitions */}
      {/* North-West Coffee Lounge divider */}
      <CutawayWall x={-4.55} z={-1.15} w={4.6} d={0.1} h={0.82} />
      <CutawayWall x={-2.3} z={-3.95} w={0.1} d={4.1} h={0.82} glass />
      {/* South-West Retail Market divider */}
      <CutawayWall x={-1.85} z={3.85} w={0.1} d={4.3} h={0.82} />
      <CutawayWall x={-4.4} z={1.7} w={5.0} d={0.1} h={0.82} glass />
      {/* South-East Service Suite divider */}
      <CutawayWall x={1.6} z={2.95} w={0.1} d={6.1} h={0.82} />
      <CutawayWall x={4.3} z={3.6} w={5.2} d={0.1} h={0.82} />

      {/* 1. Grand Main Reception Lobby (around central core) */}
      <group position={[-0.1, 0, 1.5]}>
        {/* Sculpted Walnut & Stone Concierge Desk */}
        <mesh position={[0.45, 0.28, -0.2]}>
          <boxGeometry args={[1.65, 0.56, 0.52]} />
          <meshStandardMaterial color="#4A3F35" roughness={0.55} />
        </mesh>
        <mesh position={[0.45, 0.57, -0.2]}>
          <boxGeometry args={[1.7, 0.05, 0.56]} />
          <meshStandardMaterial color="#F3EFE6" roughness={0.3} />
        </mesh>
        {/* Waiting Lounge Sofa + Coffee Table */}
        <mesh position={[-0.6, 0.16, 1.1]}>
          <boxGeometry args={[1.4, 0.32, 0.55]} />
          <meshStandardMaterial color="#E6DFD2" roughness={0.88} />
        </mesh>
        <mesh position={[-0.6, 0.12, 0.35]}>
          <boxGeometry args={[0.7, 0.22, 0.42]} />
          <meshStandardMaterial color="#9A8062" roughness={0.55} />
        </mesh>
        {/* Indoor Lobby Planter */}
        <mesh position={[1.15, 0.24, 1.35]}>
          <cylinderGeometry args={[0.24, 0.2, 0.45, 12]} />
          <meshStandardMaterial color="#C8C2B8" roughness={0.7} />
        </mesh>
        <mesh position={[1.15, 0.65, 1.35]}>
          <dodecahedronGeometry args={[0.34, 1]} />
          <meshStandardMaterial color="#4C7A46" roughness={0.85} />
        </mesh>
      </group>

      {/* 2. Coffee Lounge & Bakery (North-West Wing) */}
      <group position={[-4.6, 0, -3.55]}>
        {/* Barista espresso counter */}
        <mesh position={[-1.3, 0.26, -1.5]}>
          <boxGeometry args={[2.1, 0.52, 0.55]} />
          <meshStandardMaterial color="#3E4743" roughness={0.6} />
        </mesh>
        <mesh position={[-1.3, 0.53, -1.5]}>
          <boxGeometry args={[2.15, 0.04, 0.6]} />
          <meshStandardMaterial color="#EFECE5" roughness={0.35} />
        </mesh>
        {/* 4 Round Café Tables + Chairs */}
        {[
          [-1.0, 0.4],
          [0.7, 0.4],
          [-1.0, 1.6],
          [0.7, 1.6],
        ].map(([tx, tz], idx) => (
          <group key={idx} position={[tx, 0, tz]}>
            <mesh position={[0, 0.26, 0]}>
              <cylinderGeometry args={[0.34, 0.34, 0.04, 16]} />
              <meshStandardMaterial color="#D6C2A3" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.13, 0]}>
              <cylinderGeometry args={[0.06, 0.14, 0.26, 10]} />
              <meshStandardMaterial color="#3A3836" roughness={0.7} />
            </mesh>
            <mesh position={[-0.45, 0.18, 0]}>
              <boxGeometry args={[0.2, 0.34, 0.22]} />
              <meshStandardMaterial color="#0F332D" roughness={0.8} />
            </mesh>
            <mesh position={[0.45, 0.18, 0]}>
              <boxGeometry args={[0.2, 0.34, 0.22]} />
              <meshStandardMaterial color="#0F332D" roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 3. Mini-Market / Retail Store (South-West Corner) */}
      <group position={[-4.4, 0, 3.9]}>
        {/* 3 Display Gondola Shelves */}
        {[-1.2, 0.0, 1.2].map((gx, idx) => (
          <mesh key={idx} position={[gx, 0.32, 0.1]}>
            <boxGeometry args={[0.42, 0.64, 2.6]} />
            <meshStandardMaterial color="#D9D2C5" roughness={0.7} />
          </mesh>
        ))}
        {/* Checkout Counter */}
        <mesh position={[1.95, 0.24, -1.2]}>
          <boxGeometry args={[0.48, 0.48, 1.4]} />
          <meshStandardMaterial color="#0F332D" roughness={0.65} />
        </mesh>
      </group>

      {/* 4. Commercial / Service Suites (South-East Wing) */}
      <group position={[4.2, 0, 1.8]}>
        {/* Reception & Display Wall */}
        <mesh position={[0.4, 0.26, -1.1]}>
          <boxGeometry args={[2.4, 0.52, 0.48]} />
          <meshStandardMaterial color="#E2DDD2" roughness={0.55} />
        </mesh>
        <mesh position={[2.2, 0.38, 0.2]}>
          <boxGeometry args={[0.36, 0.76, 2.2]} />
          <meshStandardMaterial color="#9E8566" roughness={0.72} />
        </mesh>
        {/* Client Seating */}
        <mesh position={[-1.1, 0.16, 0.4]}>
          <boxGeometry args={[1.35, 0.32, 0.55]} />
          <meshStandardMaterial color="#DDD6C8" roughness={0.88} />
        </mesh>
      </group>
      {/* Back Service Room / Studio (Bottom-Right) */}
      <group position={[4.2, 0, 4.85]}>
        <mesh position={[-0.9, 0.26, 0]}>
          <boxGeometry args={[1.5, 0.06, 0.75]} />
          <meshStandardMaterial color="#C8B294" roughness={0.55} />
        </mesh>
        <mesh position={[1.2, 0.26, 0]}>
          <boxGeometry args={[1.5, 0.06, 0.75]} />
          <meshStandardMaterial color="#C8B294" roughness={0.55} />
        </mesh>
      </group>

      <ZonePin
        position={[-0.1, 1.1, 1.2]}
        label="Үйлчилгээний талбай"
        accent="#0F332D"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[-4.6, 1.05, -3.55]}
        label="Үйлчилгээний талбай"
        accent="#A5854D"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[-4.4, 1.05, 3.9]}
        label="Үйлчилгээний талбай"
        accent="#2E8B3E"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[4.2, 1.05, 2.8]}
        label="Үйлчилгээний талбай"
        accent="#C6A56B"
        hideHtmlLabels={hideHtmlLabels}
      />
    </group>
  );
}

/** 2nd Floor Commercial, Office Studio & Wellness / Service Suites */
function Floor2ServiceInterior({
  woodTexture,
  hideHtmlLabels,
}: {
  woodTexture: THREE.Texture | null;
  hideHtmlLabels: boolean;
}) {
  return (
    <group name="FLOOR2_SERVICE_INTERIOR">
      {/* Warm Oak Hardwood Base across Suites */}
      <mesh position={[-3.36, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.08, 12.06]} />
        <meshStandardMaterial map={woodTexture} color="#FFFFFF" roughness={0.82} />
      </mesh>
      <mesh position={[3.6, 0.014, 2.93]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6.62, 6.2]} />
        <meshStandardMaterial map={woodTexture} color="#FFFFFF" roughness={0.82} />
      </mesh>

      {/* Light Stone Gallery Hallway */}
      <mesh position={[-0.4, 0.018, 2.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.4, 3.8]} />
        <meshStandardMaterial color="#E8E4DC" roughness={0.62} />
      </mesh>

      {/* Slate Studio Floor for Fitness / Wellness Wing (South-West) */}
      <mesh position={[-4.45, 0.018, 3.8]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[4.75, 4.35]} />
        <meshStandardMaterial color="#7D8386" roughness={0.88} />
      </mesh>

      {/* Suite Partition Walls with Glazed Fronts */}
      <CutawayWall x={-4.55} z={-1.1} w={4.6} d={0.1} h={0.82} />
      <CutawayWall x={-2.3} z={-3.6} w={0.1} d={4.8} h={0.82} glass />
      <CutawayWall x={-2.0} z={3.8} w={0.1} d={4.4} h={0.82} glass />
      <CutawayWall x={-4.45} z={1.6} w={4.8} d={0.1} h={0.82} />
      <CutawayWall x={1.55} z={2.95} w={0.1} d={6.1} h={0.82} glass />
      <CutawayWall x={4.25} z={3.1} w={5.2} d={0.1} h={0.82} />

      {/* 1. Office / Creative Studio & Conference Room (North-West Wing) */}
      <group position={[-4.6, 0, -3.55]}>
        {/* Conference Table + 6 Chairs */}
        <mesh position={[-0.1, 0.28, -1.1]}>
          <boxGeometry args={[2.5, 0.05, 0.95]} />
          <meshStandardMaterial color="#EFECE4" roughness={0.45} />
        </mesh>
        <mesh position={[-0.1, 0.14, -1.1]}>
          <boxGeometry args={[1.4, 0.26, 0.45]} />
          <meshStandardMaterial color="#4C4742" roughness={0.7} />
        </mesh>
        {[-0.85, -0.1, 0.65].map((cx, idx) => (
          <group key={idx}>
            <mesh position={[cx, 0.18, -1.72]}>
              <boxGeometry args={[0.24, 0.34, 0.24]} />
              <meshStandardMaterial color="#3A4240" roughness={0.8} />
            </mesh>
            <mesh position={[cx, 0.18, -0.48]}>
              <boxGeometry args={[0.24, 0.34, 0.24]} />
              <meshStandardMaterial color="#3A4240" roughness={0.8} />
            </mesh>
          </group>
        ))}

        {/* 4 Workstations */}
        {[
          [-1.1, 1.2],
          [0.65, 1.2],
        ].map(([dx, dz], idx) => (
          <group key={idx} position={[dx, 0, dz]}>
            <mesh position={[0, 0.28, 0]}>
              <boxGeometry args={[1.35, 0.04, 0.72]} />
              <meshStandardMaterial color="#D9CCB8" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.14, 0]}>
              <boxGeometry args={[1.2, 0.26, 0.56]} />
              <meshStandardMaterial color="#585450" roughness={0.75} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 2. Fitness / Wellness Studio (South-West Wing) */}
      <group position={[-4.45, 0, 3.8]}>
        {/* Treadmills along West Window Wall */}
        {[-1.2, -0.35, 0.5, 1.35].map((tz, idx) => (
          <group key={idx} position={[-1.4, 0, tz]}>
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[1.15, 0.1, 0.46]} />
              <meshStandardMaterial color="#25292B" roughness={0.7} />
            </mesh>
            <mesh position={[-0.45, 0.36, 0]}>
              <boxGeometry args={[0.14, 0.52, 0.42]} />
              <meshStandardMaterial color="#3C4347" roughness={0.5} />
            </mesh>
          </group>
        ))}
        {/* Yoga / Stretching Mats */}
        {[-0.8, 0.1, 1.0].map((mz, idx) => (
          <mesh key={idx} position={[1.15, 0.03, mz]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.3, 0.5]} />
            <meshStandardMaterial color="#4A7E6E" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* 3. Service Suites & Client Lounge (South-East Wing) */}
      <group position={[4.2, 0, 1.45]}>
        {/* Lounge Rug + Curved Seating + Round Table */}
        <mesh position={[-0.5, 0.025, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.6, 2.1]} />
          <meshStandardMaterial color="#DDD6C9" roughness={0.95} />
        </mesh>
        <mesh position={[-0.5, 0.16, 0.65]}>
          <boxGeometry args={[1.8, 0.32, 0.55]} />
          <meshStandardMaterial color="#EFEAE0" roughness={0.88} />
        </mesh>
        <mesh position={[-0.5, 0.14, -0.15]}>
          <cylinderGeometry args={[0.42, 0.42, 0.24, 18]} />
          <meshStandardMaterial color="#8E7557" roughness={0.55} />
        </mesh>
        <mesh position={[1.7, 0.28, -0.1]}>
          <boxGeometry args={[0.8, 0.56, 1.9]} />
          <meshStandardMaterial color="#494540" roughness={0.65} />
        </mesh>
      </group>

      {/* Consultation Office Rooms (Bottom-East) */}
      <group position={[4.2, 0, 4.65]}>
        <mesh position={[-1.2, 0.27, 0]}>
          <boxGeometry args={[1.6, 0.05, 0.8]} />
          <meshStandardMaterial color="#C8B294" roughness={0.55} />
        </mesh>
        <mesh position={[1.1, 0.27, 0]}>
          <boxGeometry args={[1.6, 0.05, 0.8]} />
          <meshStandardMaterial color="#C8B294" roughness={0.55} />
        </mesh>
      </group>

      <ZonePin
        position={[-4.6, 1.05, -3.55]}
        label="Үйлчилгээний талбай"
        accent="#0F332D"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[-4.45, 1.05, 3.8]}
        label="Үйлчилгээний талбай"
        accent="#2E8B3E"
        hideHtmlLabels={hideHtmlLabels}
      />
      <ZonePin
        position={[4.2, 1.05, 2.8]}
        label="Үйлчилгээний талбай"
        accent="#A5854D"
        hideHtmlLabels={hideHtmlLabels}
      />
    </group>
  );
}

interface LowerFloorCutaway3DProps {
  /** -1 for B1 Garage, 1 for 1F Commercial/Lobby, 2 for 2F Commercial/Service */
  floorNumber: -1 | 1 | 2;
  hideHtmlLabels: boolean;
}

/**
 * Architectural 360° 3D Cutaway Floor Plans for B1 (30-car heated garage),
 * 1st Floor (retail/lobby), and 2nd Floor (commercial/service suites) —
 * aligned identically to IMARK Palace's L-shaped footprint and central elevator core.
 */
export function LowerFloorCutaway3D({
  floorNumber,
  hideHtmlLabels,
}: LowerFloorCutaway3DProps) {
  const woodTexture = useMemo(() => createHerringboneWoodTexture(), []);
  const slabGeometry = useMemo(() => createCutawayLSlab(0.32, 0.04), []);
  const shadowGeometry = useMemo(() => createCutawayLSlab(0.02, 0.36), []);

  useEffect(() => {
    return () => {
      woodTexture.dispose();
      slabGeometry.dispose();
      shadowGeometry.dispose();
    };
  }, [slabGeometry, shadowGeometry, woodTexture]);

  const isCommercial = floorNumber === 1 || floorNumber === 2;

  return (
    <group name={`LOWER_FLOOR_CUTAWAY_${floorNumber}`} position={[0, 0.2, 0]}>
      {/* Identical L-Shaped Architectural Floor Slab */}
      <mesh geometry={slabGeometry} position={[0, -0.32, 0]}>
        <meshStandardMaterial
          color={floorNumber === -1 ? '#6A6E70' : '#E9E5DC'}
          roughness={0.82}
          metalness={0.04}
        />
      </mesh>

      {/* Clean L-Shaped Soft Drop Shadow */}
      <mesh geometry={shadowGeometry} position={[0.18, -0.36, 0.22]}>
        <meshBasicMaterial color="#CFC9BD" transparent opacity={0.34} />
      </mesh>

      {/* Shared Central Elevator Shafts & Staircase Core */}
      <SharedCentralCore />

      {/* Identical Perimeter Cutaway Walls (Glazed storefront walls on 1F & 2F, solid concrete walls on B1) */}
      <group name="CUTAWAY_PERIMETER_WALLS">
        <CutawayWall x={-6.96} z={0} w={0.16} d={12.2} h={0.92} glass={isCommercial} />
        <CutawayWall x={0} z={6.1} w={13.92} d={0.16} h={0.92} glass={isCommercial} />
        <CutawayWall x={6.96} z={2.93} w={0.16} d={6.34} h={0.92} glass={isCommercial} />
        <CutawayWall x={3.6} z={-0.24} w={6.72} d={0.16} h={0.92} glass={isCommercial} />
        <CutawayWall x={0.24} z={-3.17} w={0.16} d={5.86} h={0.92} />
        <CutawayWall x={-3.36} z={-6.1} w={7.2} d={0.16} h={0.92} glass={isCommercial} />
      </group>

      {/* Floor-Specific Architectural Interior */}
      {floorNumber === -1 && <B1ParkingInterior hideHtmlLabels={hideHtmlLabels} />}
      {floorNumber === 1 && (
        <Floor1CommercialInterior
          woodTexture={woodTexture}
          hideHtmlLabels={hideHtmlLabels}
        />
      )}
      {floorNumber === 2 && (
        <Floor2ServiceInterior
          woodTexture={woodTexture}
          hideHtmlLabels={hideHtmlLabels}
        />
      )}
    </group>
  );
}
