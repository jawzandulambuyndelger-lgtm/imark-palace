'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import {
  FLOORS_CONFIG,
  MODEL_PIPELINE_CONFIG,
  PROJECT_INFO,
} from '@/config/building.config';
import { createImarkFacadeTextures } from './facadeTextures';
import type { ExteriorZoneId } from './types';

export const SITE_COMMERCIAL_HEIGHT = 2.1; // Floors 1-2 combined podium height
export const SITE_RESIDENTIAL_FLOOR_H = 0.88; // Per floor 3..12 (10 residential floors = 8.8 units)
export const SITE_TOTAL_HEIGHT =
  SITE_COMMERCIAL_HEIGHT + 10 * SITE_RESIDENTIAL_FLOOR_H; // 10.9 units

export function getSiteFloorBandY(floorNumber: number): { y: number; height: number } {
  if (floorNumber === -1) {
    return { y: -0.45, height: 0.78 };
  }
  if (floorNumber === 1) {
    return { y: 0.56, height: 1.08 };
  }
  if (floorNumber === 2) {
    return { y: 1.58, height: 0.98 };
  }
  const idx = floorNumber - 3;
  return {
    y: SITE_COMMERCIAL_HEIGHT + idx * SITE_RESIDENTIAL_FLOOR_H + SITE_RESIDENTIAL_FLOOR_H * 0.5,
    height: SITE_RESIDENTIAL_FLOOR_H,
  };
}

/** Stylized architectural parked car matching aerial site render */
function ParkedCar({
  position,
  rotationY = 0,
  color = '#F1F3F2',
}: {
  position: [number, number, number];
  rotationY?: number;
  color?: string;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Chassis */}
      <mesh position={[0, 0.22, 0]}>
        <boxGeometry args={[0.88, 0.28, 1.85]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.35} />
      </mesh>
      {/* Cabin greenhouse */}
      <mesh position={[0, 0.44, -0.06]}>
        <boxGeometry args={[0.74, 0.22, 0.96]} />
        <meshStandardMaterial color="#273136" roughness={0.22} metalness={0.5} />
      </mesh>
      {/* Roof cap */}
      <mesh position={[0, 0.555, -0.06]}>
        <boxGeometry args={[0.7, 0.04, 0.78]} />
        <meshStandardMaterial color={color} roughness={0.35} metalness={0.3} />
      </mesh>
      {/* Wheels */}
      {[
        [-0.44, 0.12, 0.54],
        [0.44, 0.12, 0.54],
        [-0.44, 0.12, -0.54],
        [0.44, 0.12, -0.54],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.12, 0.12, 0.09, 10]} />
          <meshStandardMaterial color="#1E2120" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

/** Architectural deciduous tree matching aerial site visualization */
function SiteTree({
  position,
  scale = 1,
  tone = '#5E8E3E',
}: {
  position: [number, number, number];
  scale?: number;
  tone?: string;
}) {
  return (
    <group position={position} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.48, 0]}>
        <cylinderGeometry args={[0.07, 0.11, 0.96, 7]} />
        <meshStandardMaterial color="#6A5643" roughness={0.92} />
      </mesh>
      <mesh position={[0, 1.25, 0]}>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshStandardMaterial color={tone} roughness={0.84} />
      </mesh>
      <mesh position={[0.32, 1.06, 0.22]}>
        <dodecahedronGeometry args={[0.48, 1]} />
        <meshStandardMaterial color="#73A148" roughness={0.84} />
      </mesh>
      <mesh position={[-0.28, 1.12, -0.18]}>
        <dodecahedronGeometry args={[0.45, 1]} />
        <meshStandardMaterial color="#4D7A33" roughness={0.85} />
      </mesh>
    </group>
  );
}

/** Yellow painted parking stall outline */
function ParkingStallLines({
  position,
  rotationY = 0,
  count,
  stallW = 1.22,
  stallD = 2.35,
}: {
  position: [number, number, number];
  rotationY?: number;
  count: number;
  stallW?: number;
  stallD?: number;
}) {
  const totalW = count * stallW;
  const lineW = 0.06;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Back baseline */}
      <mesh position={[0, 0.018, -stallD / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[totalW, lineW]} />
        <meshBasicMaterial color="#E5D150" />
      </mesh>
      {/* Stall dividers */}
      {Array.from({ length: count + 1 }).map((_, i) => (
        <mesh
          key={i}
          position={[-totalW / 2 + i * stallW, 0.018, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <planeGeometry args={[lineW, stallD]} />
          <meshBasicMaterial color="#E5D150" />
        </mesh>
      ))}
    </group>
  );
}

/** Softly pulsing golden architectural focus outline on the ground when an exterior zone is selected */
function ExteriorZoneHighlight({
  position,
  width,
  depth,
  active,
}: {
  position: [number, number, number];
  width: number;
  depth: number;
  active: boolean;
}) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);

  useFrame(({ clock }) => {
    if (!matRef.current || !active) return;
    matRef.current.opacity = 0.22 + Math.sin(clock.getElapsedTime() * 3.2) * 0.1;
  });

  if (!active) return null;

  const border = 0.16;
  return (
    <group position={[position[0], 0.05, position[2]]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial ref={matRef} color="#C6A56B" transparent opacity={0.24} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0.01, -depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + border, border]} />
        <meshBasicMaterial color="#C6A56B" />
      </mesh>
      <mesh position={[0, 0.01, depth / 2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + border, border]} />
        <meshBasicMaterial color="#C6A56B" />
      </mesh>
      <mesh position={[-width / 2, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[border, depth]} />
        <meshBasicMaterial color="#C6A56B" />
      </mesh>
      <mesh position={[width / 2, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[border, depth]} />
        <meshBasicMaterial color="#C6A56B" />
      </mesh>
    </group>
  );
}

interface ImarkSiteAndBuildingProps {
  selectedFloor: number | null;
  hoveredFloor: number | null;
  activeExteriorZone: ExteriorZoneId;
  showLabels: boolean;
  onSelectFloor: (floorNumber: number) => void;
  onHoverFloor: (floorNumber: number | null) => void;
  onSelectExteriorZone: (zoneId: ExteriorZoneId) => void;
}

/**
 * Full 360° IMARK Palace Building + Exterior Courtyard & Parking Site Plan.
 * Visually faithful to the supplied aerial render (image.png) and exterior render:
 * - L-shaped 12-story tower with pixelated green -> lime -> crisp white facade panels
 * - Projecting vertical glazed balcony bays & dark charcoal commercial base
 * - Surrounding asphalt parking lot with yellow stall lines & parked cars
 * - Circular kids' playground, figure-8 courtyard planter, walkways, recycling station, trees & neighbor context
 */
export function ImarkSiteAndBuilding({
  selectedFloor,
  hoveredFloor,
  activeExteriorZone,
  showLabels,
  onSelectFloor,
  onHoverFloor,
  onSelectExteriorZone,
}: ImarkSiteAndBuildingProps) {
  const textures = useMemo(() => createImarkFacadeTextures(), []);

  useEffect(() => {
    return () => textures.dispose();
  }, [textures]);

  /**
   * L-Shaped Tower Geometry (centered so the whole site sits nicely around origin):
   * - Back Wing (Wing A — rear tall wing in aerial photo, extends along -Z):
   *   Center X = 0.6, Z = -3.8, Width = 5.4, Depth = 6.2
   * - Front Wing (Wing B — front-right wing in aerial photo with solid pixel gable facing +Z):
   *   Center X = 3.85, Z = 1.65, Width = 6.1, Depth = 5.2
   * Together they form IMARK Palace's exact L-shaped footprint with the inner courtyard facing (-X, +Z)!
   */
  const residentialH = 10 * SITE_RESIDENTIAL_FLOOR_H; // 8.8
  const residentialCenterY = SITE_COMMERCIAL_HEIGHT + residentialH / 2;

  const wingAWindowMaterials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // +X
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // -X (courtyard)
      new THREE.MeshStandardMaterial({ color: '#2B302F', roughness: 0.9 }), // roof
      new THREE.MeshStandardMaterial({ color: '#333837', roughness: 0.9 }), // bottom
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // +Z
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // -Z
    ],
    [textures]
  );

  // Wing B matches image.png: crisp solid pixel-gradient gable wall facing +Z (front) and windows on sides
  const wingBMaterials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // +X
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // -X (courtyard)
      new THREE.MeshStandardMaterial({ color: '#292E2D', roughness: 0.9 }), // dark membrane roof
      new THREE.MeshStandardMaterial({ color: '#333837', roughness: 0.9 }),
      new THREE.MeshStandardMaterial({ map: textures.solidPixelFacade, roughness: 0.56, metalness: 0.06 }), // +Z iconic solid pixel gable wall!
      new THREE.MeshStandardMaterial({ map: textures.windowedFacade, roughness: 0.58, metalness: 0.08 }), // -Z
    ],
    [textures]
  );

  const commercialMaterials = useMemo(
    () => [
      new THREE.MeshStandardMaterial({ map: textures.commercialBase, roughness: 0.62, metalness: 0.12 }),
      new THREE.MeshStandardMaterial({ map: textures.commercialBase, roughness: 0.62, metalness: 0.12 }),
      new THREE.MeshStandardMaterial({ color: '#2B302F', roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ color: '#252928', roughness: 0.85 }),
      new THREE.MeshStandardMaterial({ map: textures.commercialBase, roughness: 0.62, metalness: 0.12 }),
      new THREE.MeshStandardMaterial({ map: textures.commercialBase, roughness: 0.62, metalness: 0.12 }),
    ],
    [textures]
  );

  useEffect(() => {
    return () => {
      wingAWindowMaterials.forEach((m) => m.dispose());
      wingBMaterials.forEach((m) => m.dispose());
      commercialMaterials.forEach((m) => m.dispose());
    };
  }, [wingAWindowMaterials, wingBMaterials, commercialMaterials]);

  const handleFloorHover = (floorNum: number) => (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverFloor(floorNum);
    document.body.style.cursor = 'pointer';
  };

  const handleFloorOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverFloor(null);
    document.body.style.cursor = 'auto';
  };

  const handleFloorClick = (floorNum: number) => (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectFloor(floorNum);
  };

  return (
    <group name={MODEL_PIPELINE_CONFIG.rootObjectName} position={[-0.6, 0, 0.3]}>
      {/* =====================================================================
          1. EXTERIOR COURTYARD, PARKING LOT, PLAYGROUND & CONTEXT SITE (image.png)
         ===================================================================== */}
      <group name="SITE_GROUNDS">
        {/* Clean studio architectural base lawn slab */}
        <mesh position={[0, -0.18, 0]}>
          <boxGeometry args={[32, 0.32, 26]} />
          <meshStandardMaterial color="#6D8C49" roughness={0.94} />
        </mesh>

        {/* Subtle warm limestone architectural presentation plinth edge */}
        <mesh position={[0, -0.38, 0]}>
          <boxGeometry args={[32.8, 0.14, 26.8]} />
          <meshStandardMaterial color="#DDD8CE" roughness={0.85} />
        </mesh>

        {/* Main Asphalt Driveway & Courtyard Parking Lot */}
        {/* Courtyard central parking apron (-X side of building) */}
        <mesh position={[-3.3, 0.005, 1.3]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[9.4, 13.6]} />
          <meshStandardMaterial color="#3B4146" roughness={0.88} />
        </mesh>
        {/* Front-bottom asphalt parking avenue (+Z side) */}
        <mesh position={[0.4, 0.006, 7.6]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[17.2, 4.4]} />
          <meshStandardMaterial color="#3B4146" roughness={0.88} />
        </mesh>
        {/* East-side service road (+X side of building) */}
        <mesh position={[8.6, 0.006, 1.5]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.3, 16.4]} />
          <meshStandardMaterial color="#3B4146" roughness={0.88} />
        </mesh>

        {/* Paved Stone Pedestrian Walkways & Entrance Plaza */}
        {/* Entrance walkway along front of Wing B */}
        <mesh position={[-0.25, 0.025, 1.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.1, 6.2]} />
          <meshStandardMaterial color="#B9AFA5" roughness={0.9} />
        </mesh>
        {/* West courtyard pedestrian path */}
        <mesh position={[-8.3, 0.025, 1.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.25, 11.4]} />
          <meshStandardMaterial color="#ACA29A" roughness={0.9} />
        </mesh>
        {/* Connecting path to bottom-left recycling bay */}
        <mesh position={[-9.2, 0.025, 6.9]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[3.2, 2.1]} />
          <meshStandardMaterial color="#ACA29A" roughness={0.9} />
        </mesh>

        {/* Figure-8 Courtyard Planter near Entrance (distinctive detail in image.png) */}
        <group position={[-0.25, 0.06, 2.2]}>
          <mesh position={[0, 0, -0.45]}>
            <cylinderGeometry args={[0.42, 0.45, 0.14, 18]} />
            <meshStandardMaterial color="#5A7B3B" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0, 0.45]}>
            <cylinderGeometry args={[0.48, 0.5, 0.14, 18]} />
            <meshStandardMaterial color="#5A7B3B" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.02, 0]}>
            <boxGeometry args={[0.52, 0.14, 0.85]} />
            <meshStandardMaterial color="#5A7B3B" roughness={0.9} />
          </mesh>
        </group>

        {/* Yellow Painted Outdoor Parking Stalls (matching image.png) */}
        {/* Bottom avenue row (11 stalls) */}
        <ParkingStallLines
          position={[-1.0, 0, 8.55]}
          rotationY={Math.PI}
          count={11}
          stallW={1.28}
          stallD={2.25}
        />
        {/* Central courtyard right island (6 stalls) */}
        <ParkingStallLines
          position={[-2.4, 0, 1.85]}
          rotationY={Math.PI / 2}
          count={6}
          stallW={1.12}
          stallD={2.15}
        />
        {/* Central courtyard left row (5 stalls) */}
        <ParkingStallLines
          position={[-6.45, 0, 1.95]}
          rotationY={-Math.PI / 2}
          count={5}
          stallW={1.15}
          stallD={2.15}
        />
        {/* Accessible bay emblem square at top of central island */}
        <mesh position={[-2.4, 0.022, -1.55]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[1.15, 0.9]} />
          <meshBasicMaterial color="#365A7D" />
        </mesh>

        {/* Stylized Parked Cars matching aerial visualization */}
        {/* Bottom avenue row */}
        <ParkedCar position={[-7.35, 0, 8.45]} rotationY={0.18} color="#3A4045" />
        <ParkedCar position={[-6.05, 0, 8.52]} rotationY={0.04} color="#DCE1E4" />
        <ParkedCar position={[-4.75, 0, 8.52]} rotationY={0.0} color="#8D9396" />
        <ParkedCar position={[-3.45, 0, 8.52]} rotationY={-0.03} color="#F4F6F5" />
        <ParkedCar position={[-2.18, 0, 8.52]} rotationY={0.02} color="#E8ECEA" />
        <ParkedCar position={[-0.9, 0, 8.52]} rotationY={0.0} color="#B42A32" />
        <ParkedCar position={[0.42, 0, 8.52]} rotationY={0.0} color="#F4F6F5" />
        <ParkedCar position={[1.7, 0, 8.52]} rotationY={-0.02} color="#262A2D" />
        <ParkedCar position={[2.98, 0, 8.52]} rotationY={0.0} color="#3B4146" />
        <ParkedCar position={[4.25, 0, 8.52]} rotationY={0.0} color="#C42F38" />
        <ParkedCar position={[5.52, 0, 8.52]} rotationY={0.02} color="#EEF1F0" />
        {/* Courtyard left stalls */}
        <ParkedCar position={[-6.4, 0, 0.25]} rotationY={Math.PI / 2} color="#EEF1F0" />
        <ParkedCar position={[-6.4, 0, 1.4]} rotationY={Math.PI / 2} color="#2D3236" />
        <ParkedCar position={[-6.4, 0, 2.55]} rotationY={Math.PI / 2} color="#D8DDDF" />
        <ParkedCar position={[-6.4, 0, 3.7]} rotationY={Math.PI / 2} color="#F3F5F4" />

        {/* Circular Kids' Playground in Upper-Left Courtyard (matching image.png) */}
        <group position={[-6.2, 0.02, -5.2]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[4.2, 3.8]} />
            <meshStandardMaterial color="#587C86" roughness={0.9} />
          </mesh>
          <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[1.45, 32]} />
            <meshStandardMaterial color="#4D8A70" roughness={0.88} />
          </mesh>
          {/* Colorful play structure */}
          <mesh position={[-0.35, 0.42, -0.2]}>
            <boxGeometry args={[0.7, 0.82, 0.7]} />
            <meshStandardMaterial color="#E05246" roughness={0.5} />
          </mesh>
          <mesh position={[0.4, 0.32, 0.25]}>
            <boxGeometry args={[0.62, 0.62, 0.52]} />
            <meshStandardMaterial color="#E5B73B" roughness={0.5} />
          </mesh>
          <mesh position={[-0.35, 0.98, -0.2]}>
            <coneGeometry args={[0.6, 0.42, 4]} />
            <meshStandardMaterial color="#3A78B8" roughness={0.5} />
          </mesh>
        </group>

        {/* 3-Bin Recycling Station at Bottom-Left Walkway Corner */}
        <group position={[-9.8, 0.28, 6.8]} rotation={[0, 0.22, 0]}>
          <mesh position={[0, 0, -0.55]}>
            <boxGeometry args={[0.5, 0.52, 0.42]} />
            <meshStandardMaterial color="#429E56" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <boxGeometry args={[0.5, 0.52, 0.42]} />
            <meshStandardMaterial color="#E2C342" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0, 0.55]}>
            <boxGeometry args={[0.5, 0.52, 0.42]} />
            <meshStandardMaterial color="#CF4747" roughness={0.6} />
          </mesh>
        </group>

        {/* Courtyard Trees & Landscaping */}
        <SiteTree position={[-8.8, 0, -3.2]} scale={1.15} tone="#5A8B3C" />
        <SiteTree position={[-9.3, 0, 0.2]} scale={0.9} tone="#6C9E46" />
        <SiteTree position={[-9.5, 0, 3.2]} scale={0.82} tone="#5A8B3C" />
        <SiteTree position={[-10.4, 0, 9.6]} scale={1.25} tone="#4E7E34" />
        <SiteTree position={[-4.5, 0, 10.6]} scale={1.2} tone="#679942" />
        <SiteTree position={[-1.4, 0, 10.7]} scale={1.0} tone="#78A74C" />
        <SiteTree position={[1.8, 0, 10.7]} scale={1.08} tone="#5D8F3D" />
        <SiteTree position={[6.5, 0, 10.6]} scale={1.12} tone="#4F7E34" />
        <SiteTree position={[7.4, 0, 4.9]} scale={0.68} tone="#5E8E3E" />

        {/* Clickable Exterior Zone Hit Pads & Soft Golden Active Highlight Frames */}
        {/* Outdoor Parking interactive hit area */}
        <mesh
          position={[-2.2, 0.04, 7.6]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectExteriorZone('outdoor-parking');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <planeGeometry args={[14.8, 4.4]} />
          <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
        </mesh>
        <ExteriorZoneHighlight
          position={[-1.0, 0, 8.2]}
          width={14.5}
          depth={3.4}
          active={activeExteriorZone === 'outdoor-parking'}
        />

        {/* Kids Playground interactive hit area */}
        <mesh
          position={[-6.2, 0.05, -5.2]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectExteriorZone('playground');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <planeGeometry args={[4.4, 4.0]} />
          <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
        </mesh>
        <ExteriorZoneHighlight
          position={[-6.2, 0, -5.2]}
          width={4.5}
          depth={4.1}
          active={activeExteriorZone === 'playground'}
        />

        {/* B1 / Entrance Plaza interactive hit area */}
        <mesh
          position={[-0.25, 0.05, 1.55]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectExteriorZone('b1-parking');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <planeGeometry args={[3.2, 6.4]} />
          <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
        </mesh>
        <ExteriorZoneHighlight
          position={[-0.25, 0, 1.4]}
          width={3.1}
          depth={5.8}
          active={activeExteriorZone === 'b1-parking'}
        />

        {/* Waste / Recycling Station interactive hit area */}
        <mesh
          position={[-9.8, 0.05, 6.8]}
          rotation={[-Math.PI / 2, 0, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onSelectExteriorZone('waste-station');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            document.body.style.cursor = 'pointer';
          }}
          onPointerOut={() => {
            document.body.style.cursor = 'auto';
          }}
        >
          <planeGeometry args={[2.8, 2.8]} />
          <meshBasicMaterial transparent opacity={0.001} depthWrite={false} />
        </mesh>
        <ExteriorZoneHighlight
          position={[-9.8, 0, 6.8]}
          width={2.6}
          depth={2.6}
          active={activeExteriorZone === 'waste-station'}
        />
      </group>

      {/* =====================================================================
          2. IMARK PALACE 12-STORY L-SHAPED ARCHITECTURAL TOWER
         ===================================================================== */}
      <group name="TOWER_ARCHITECTURE">
        {/* B1 Basement Sub-level plinth */}
        <group name={MODEL_PIPELINE_CONFIG.hierarchy.base}>
          <mesh
            name="FLOOR_B1"
            position={[2.2, -0.45, -1.0]}
            onPointerOver={handleFloorHover(-1)}
            onPointerOut={handleFloorOut}
            onClick={handleFloorClick(-1)}
          >
            <boxGeometry args={[10.8, 0.6, 12.6]} />
            <meshStandardMaterial
              color={
                selectedFloor === -1 || hoveredFloor === -1 ? '#0F332D' : '#262B2A'
              }
              roughness={0.88}
            />
          </mesh>
        </group>

        {/* Commercial Podium (Floors 1–2): Wing A + Wing B + Entrance Canopy + Support Columns */}
        <group name={MODEL_PIPELINE_CONFIG.hierarchy.commercial}>
          {/* Wing A Commercial Podium */}
          <mesh
            position={[0.6, SITE_COMMERCIAL_HEIGHT / 2, -3.8]}
            material={commercialMaterials}
          >
            <boxGeometry args={[5.4, SITE_COMMERCIAL_HEIGHT, 6.2]} />
          </mesh>
          {/* Wing B Commercial Podium */}
          <mesh
            position={[3.85, SITE_COMMERCIAL_HEIGHT / 2, 1.65]}
            material={commercialMaterials}
          >
            <boxGeometry args={[6.1, SITE_COMMERCIAL_HEIGHT, 5.2]} />
          </mesh>
          {/* Courtyard Entrance Glass Canopy (visible in aerial photo) */}
          <mesh position={[-0.1, 1.25, -0.35]}>
            <boxGeometry args={[1.1, 0.1, 1.5]} />
            <meshStandardMaterial color="#8AA6B2" roughness={0.2} metalness={0.4} />
          </mesh>
          {/* Corner Structural Support Columns under Wing A overhang */}
          <mesh position={[-1.9, SITE_COMMERCIAL_HEIGHT / 2, -0.85]}>
            <boxGeometry args={[0.34, SITE_COMMERCIAL_HEIGHT, 0.34]} />
            <meshStandardMaterial color="#C8B696" roughness={0.75} />
          </mesh>
          <mesh position={[-1.9, SITE_COMMERCIAL_HEIGHT / 2, -2.45]}>
            <boxGeometry args={[0.34, SITE_COMMERCIAL_HEIGHT, 0.34]} />
            <meshStandardMaterial color="#C8B696" roughness={0.75} />
          </mesh>
        </group>

        {/* Residential Main Tower (Floors 3–12): L-shaped Wings with Signature Pixelated Facades */}
        <group name={MODEL_PIPELINE_CONFIG.hierarchy.residential}>
          {/* Wing A (Rear Wing) */}
          <mesh
            position={[0.6, residentialCenterY, -3.8]}
            material={wingAWindowMaterials}
          >
            <boxGeometry args={[5.4, residentialH, 6.2]} />
          </mesh>

          {/* Wing B (Front-Right Wing with iconic solid pixel gable wall facing +Z) */}
          <mesh
            position={[3.85, residentialCenterY, 1.65]}
            material={wingBMaterials}
          >
            <boxGeometry args={[6.1, residentialH, 5.2]} />
          </mesh>

          {/* Projecting Glazed Vertical Balcony Curtain Bays (matching exterior render) */}
          {/* Courtyard -X Wing B balcony bay */}
          <mesh position={[0.72, residentialCenterY, 1.65]}>
            <boxGeometry args={[0.32, residentialH - 0.1, 4.4]} />
            <meshStandardMaterial
              map={textures.balconyGlass}
              roughness={0.22}
              metalness={0.35}
            />
          </mesh>
          {/* East +X Wing B balcony bay */}
          <mesh position={[6.96, residentialCenterY, 1.65]}>
            <boxGeometry args={[0.3, residentialH - 0.1, 4.4]} />
            <meshStandardMaterial
              map={textures.balconyGlass}
              roughness={0.22}
              metalness={0.35}
            />
          </mesh>
          {/* West -X Wing A projecting vertical balcony bays (3 tall glazed columns like exterior render) */}
          {[-2.2, -3.9, -5.6].map((bz, idx) => (
            <mesh key={idx} position={[-2.22, residentialCenterY, bz]}>
              <boxGeometry args={[0.34, residentialH - 0.08, 1.25]} />
              <meshStandardMaterial
                map={textures.balconyGlass}
                roughness={0.22}
                metalness={0.35}
              />
            </mesh>
          ))}
          {/* Corner vertical glass tower feature at East corner */}
          <mesh position={[3.35, residentialCenterY, -6.92]}>
            <boxGeometry args={[0.72, residentialH, 0.28]} />
            <meshStandardMaterial
              map={textures.balconyGlass}
              roughness={0.2}
              metalness={0.4}
            />
          </mesh>
        </group>

        {/* Crisp White Roof Parapets & Rooftop Mechanical Bulkheads (matching aerial photo) */}
        <group name="ROOF_STRUCTURE" position={[0, SITE_TOTAL_HEIGHT, 0]}>
          {/* Wing A White Parapet Rim + Dark Membrane */}
          <mesh position={[0.6, 0.16, -3.8]}>
            <boxGeometry args={[5.56, 0.32, 6.36]} />
            <meshStandardMaterial color="#F1F3F2" roughness={0.62} />
          </mesh>
          <mesh position={[0.6, 0.22, -3.8]}>
            <boxGeometry args={[5.16, 0.24, 5.96]} />
            <meshStandardMaterial color="#272C2B" roughness={0.92} />
          </mesh>

          {/* Wing B White Parapet Rim + Dark Membrane */}
          <mesh position={[3.85, 0.16, 1.65]}>
            <boxGeometry args={[6.26, 0.32, 5.36]} />
            <meshStandardMaterial color="#F1F3F2" roughness={0.62} />
          </mesh>
          <mesh position={[3.85, 0.22, 1.65]}>
            <boxGeometry args={[5.84, 0.24, 4.94]} />
            <meshStandardMaterial color="#272C2B" roughness={0.92} />
          </mesh>

          {/* Central Elevator Machine Penthouse & Rooftop Vents (matching image.png) */}
          <mesh position={[2.45, 0.72, -1.65]}>
            <boxGeometry args={[2.1, 1.15, 2.25]} />
            <meshStandardMaterial color="#EDEFEF" roughness={0.65} />
          </mesh>
          <mesh position={[4.4, 0.44, 0.45]}>
            <boxGeometry args={[0.5, 0.42, 0.85]} />
            <meshStandardMaterial color="#B9C0BE" roughness={0.7} />
          </mesh>
          <mesh position={[3.5, 0.48, 2.3]}>
            <boxGeometry args={[0.85, 0.34, 0.48]} />
            <meshStandardMaterial color="#9BA3A1" roughness={0.75} />
          </mesh>
        </group>

        {/* ===================================================================
            3. INTERACTIVE PER-FLOOR SELECTION & HIGHLIGHT BANDS (1F–12F)
               Hovering/clicking any floor highlights the whole L-shaped floor
               band cleanly in emerald/gold, matching IMG_5467.mp4!
           =================================================================== */}
        <group name="INTERACTIVE_FLOOR_BANDS">
          {FLOORS_CONFIG.filter((f) => f.floorNumber >= 1).map((floor) => {
            const { y, height } = getSiteFloorBandY(floor.floorNumber);
            const isHighlighted =
              hoveredFloor === floor.floorNumber ||
              selectedFloor === floor.floorNumber;

            return (
              <group key={floor.id} name={floor.objectName} position={[0, y, 0]}>
                {/* Wing A interactive floor band */}
                <mesh
                  position={[0.6, 0, -3.8]}
                  onPointerOver={handleFloorHover(floor.floorNumber)}
                  onPointerOut={handleFloorOut}
                  onClick={handleFloorClick(floor.floorNumber)}
                >
                  <boxGeometry args={[5.78, height - 0.04, 6.55]} />
                  <meshStandardMaterial
                    color={
                      selectedFloor === floor.floorNumber ? '#0F332D' : '#C6A56B'
                    }
                    emissive={
                      selectedFloor === floor.floorNumber ? '#1A6B57' : '#C6A56B'
                    }
                    emissiveIntensity={isHighlighted ? 0.55 : 0}
                    transparent
                    opacity={isHighlighted ? 0.44 : 0.001}
                    depthWrite={false}
                  />
                </mesh>

                {/* Wing B interactive floor band */}
                <mesh
                  position={[3.85, 0, 1.65]}
                  onPointerOver={handleFloorHover(floor.floorNumber)}
                  onPointerOut={handleFloorOut}
                  onClick={handleFloorClick(floor.floorNumber)}
                >
                  <boxGeometry args={[6.48, height - 0.04, 5.58]} />
                  <meshStandardMaterial
                    color={
                      selectedFloor === floor.floorNumber ? '#0F332D' : '#C6A56B'
                    }
                    emissive={
                      selectedFloor === floor.floorNumber ? '#1A6B57' : '#C6A56B'
                    }
                    emissiveIntensity={isHighlighted ? 0.55 : 0}
                    transparent
                    opacity={isHighlighted ? 0.44 : 0.001}
                    depthWrite={false}
                  />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* ===================================================================
            4. ARCHITECTURAL FLOATING CALLOUT BADGES (Matching IMG_5467.mp4)
           =================================================================== */}
        {showLabels && (
          <>
            {/* Top Building Banner Pin */}
            <Html
              position={[2.45, SITE_TOTAL_HEIGHT + 2.05, -0.8]}
              center
              distanceFactor={26}
              zIndexRange={[10, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <div className="flex flex-col items-center">
                <div className="px-4 py-2 bg-[#0F332D] text-white shadow-lg border border-[#C6A56B]/55 text-center whitespace-nowrap">
                  <span className="block font-heading text-xs font-bold tracking-[0.18em]">
                    {PROJECT_INFO.name}
                  </span>
                  <span className="block text-[10px] text-[#C6A56B] mt-0.5">
                    12 давхар • 108 айл
                  </span>
                </div>
                <div className="w-[1px] h-5 bg-[#0F332D]/70" />
                <div className="w-2 h-2 rounded-full bg-[#C6A56B] border border-[#0F332D]" />
              </div>
            </Html>

            {/* Outdoor Parking Callout Pin (Clickable -> Smooth Camera Focus) */}
            <Html
              position={[-3.2, 1.3, 6.2]}
              center
              distanceFactor={28}
              zIndexRange={[10, 0]}
              style={{ pointerEvents: 'auto' }}
            >
              <button
                type="button"
                onClick={() => onSelectExteriorZone('outdoor-parking')}
                className={`px-2.5 py-1 border shadow-sm text-[10px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeExteriorZone === 'outdoor-parking'
                    ? 'bg-[#0F332D] text-white border-[#C6A56B] scale-110'
                    : 'bg-white/95 text-[#171A19] border-[#171A19]/15 hover:border-[#0F332D] hover:scale-105'
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#C6A56B] mr-1.5 align-middle" />
                Гадна зогсоол • 50–55
              </button>
            </Html>

            {/* Playground Callout Pin (Clickable -> Smooth Camera Focus) */}
            <Html
              position={[-6.2, 1.5, -5.2]}
              center
              distanceFactor={28}
              zIndexRange={[10, 0]}
              style={{ pointerEvents: 'auto' }}
            >
              <button
                type="button"
                onClick={() => onSelectExteriorZone('playground')}
                className={`px-2.5 py-1 border shadow-sm text-[10px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeExteriorZone === 'playground'
                    ? 'bg-[#0F332D] text-white border-[#C6A56B] scale-110'
                    : 'bg-white/95 text-[#171A19] border-[#171A19]/15 hover:border-[#0F332D] hover:scale-105'
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#2E8B3E] mr-1.5 align-middle" />
                Тоглоомын талбай
              </button>
            </Html>

            {/* Entrance / B1 Parking Pin (Clickable -> Opens B1 3D Floor Plan Directly!) */}
            <Html
              position={[-0.25, 1.9, 0.2]}
              center
              distanceFactor={28}
              zIndexRange={[10, 0]}
              style={{ pointerEvents: 'auto' }}
            >
              <button
                type="button"
                onClick={() => onSelectFloor(-1)}
                className={`px-2.5 py-1 border shadow-sm text-[10px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  selectedFloor === -1 || activeExteriorZone === 'b1-parking'
                    ? 'bg-[#C6A56B] text-[#171A19] border-[#0F332D] scale-110 font-semibold'
                    : 'bg-[#0F332D]/95 text-white border-[#C6A56B]/50 hover:bg-[#184A42] hover:scale-105'
                }`}
              >
                B1 дулаан зогсоол • 30
              </button>
            </Html>

            {/* Recycling / Waste Station Pin (Clickable -> Smooth Camera Focus) */}
            <Html
              position={[-9.8, 1.45, 6.8]}
              center
              distanceFactor={28}
              zIndexRange={[10, 0]}
              style={{ pointerEvents: 'auto' }}
            >
              <button
                type="button"
                onClick={() => onSelectExteriorZone('waste-station')}
                className={`px-2.5 py-1 border shadow-sm text-[10px] font-medium whitespace-nowrap transition-all cursor-pointer ${
                  activeExteriorZone === 'waste-station'
                    ? 'bg-[#0F332D] text-white border-[#C6A56B] scale-110'
                    : 'bg-white/95 text-[#171A19] border-[#171A19]/15 hover:border-[#0F332D] hover:scale-105'
                }`}
              >
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#429E56] mr-1.5 align-middle" />
                Хогийн цэг
              </button>
            </Html>
          </>
        )}
      </group>
    </group>
  );
}
