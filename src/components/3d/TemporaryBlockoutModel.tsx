'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import gsap from 'gsap';
import {
  FLOORS_CONFIG,
  MODEL_PIPELINE_CONFIG,
  type FloorConfig,
} from '@/config/building.config';
import {
  getApartmentsForFloor,
  type ApartmentInstance,
} from '@/config/apartments.config';
import type { BuildingSceneProps } from './types';

export const FLOOR_HEIGHT = 0.72;
export const COMMERCIAL_FLOOR_HEIGHT = 0.88;
export const BASEMENT_HEIGHT = 0.75;

/** Computes vertical center Y of each floor in the temporary massing blockout */
export function getFloorCenterY(floorNumber: number): number {
  if (floorNumber === -1) return -BASEMENT_HEIGHT * 0.52;
  if (floorNumber === 1) return COMMERCIAL_FLOOR_HEIGHT * 0.5;
  if (floorNumber === 2) return COMMERCIAL_FLOOR_HEIGHT * 1.5;
  const commercialTop = COMMERCIAL_FLOOR_HEIGHT * 2;
  return commercialTop + (floorNumber - 3) * FLOOR_HEIGHT + FLOOR_HEIGHT * 0.5;
}

/**
 * Shared L-shaped floor slab geometry matching the supplied IMARK Palace footprint:
 * - Left vertical wing (West-side): X [-6.96 .. 0.14], Z [-6.08 .. 6.08]
 * - Bottom horizontal wing (South-side): X [-6.96 .. 6.96], Z [-0.12 .. 6.08]
 * Note: Schematic proportions derived from the floor plans for the temporary blockout ONLY.
 */
function createLSlabGeometry(height: number, margin = 0.08): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  // Shape coordinates are in (x, y) which map to (x, -z) when rotated -PI/2 around X
  const xMin = -6.96 - margin;
  const xMid = 0.2 + margin;
  const xMax = 6.96 + margin;
  const yTop = 6.08 + margin; // corresponds to -Z (north)
  const yMid = 0.16 + margin;
  const yBot = -6.08 - margin; // corresponds to +Z (south)

  shape.moveTo(xMin, yBot);
  shape.lineTo(xMax, yBot);
  shape.lineTo(xMax, yMid);
  shape.lineTo(xMid, yMid);
  shape.lineTo(xMid, yTop);
  shape.lineTo(xMin, yTop);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
  });
  geom.rotateX(-Math.PI / 2);
  return geom;
}

/** Subtle vertical color progression inspired by the supplied exterior render (green lower -> crisp white upper) */
function getResidentialFacadeColor(floorNumber: number): string {
  if (floorNumber <= 4) return '#275948';
  if (floorNumber <= 6) return '#4D7C5E';
  if (floorNumber <= 8) return '#A9BFA8';
  return '#E9ECE8';
}

interface FloorLevelGroupProps {
  floor: FloorConfig;
  selectedFloor: number | null;
  hoveredFloor: number | null;
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  showFloorLabels: boolean;
  reducedMotion: boolean;
  slabGeometry: THREE.BufferGeometry;
  commercialVolumeGeometry: THREE.BufferGeometry;
  onSelectFloor: (floorNumber: number | null) => void;
  onHoverFloor: (floorNumber: number | null) => void;
  onSelectApartment: (apartmentId: string) => void;
  onHoverApartment: (apartmentId: string | null) => void;
}

function FloorLevelGroup({
  floor,
  selectedFloor,
  hoveredFloor,
  selectedApartmentId,
  hoveredApartmentId,
  showFloorLabels,
  reducedMotion,
  slabGeometry,
  commercialVolumeGeometry,
  onSelectFloor,
  onHoverFloor,
  onSelectApartment,
  onHoverApartment,
}: FloorLevelGroupProps) {
  const groupRef = useRef<THREE.Group>(null);
  const apartments = useMemo(
    () => (floor.category === 'residential' ? getApartmentsForFloor(floor.floorNumber) : []),
    [floor.category, floor.floorNumber]
  );

  const isSelected = selectedFloor === floor.floorNumber;
  const isHovered = hoveredFloor === floor.floorNumber;
  const hasSelection = selectedFloor !== null;
  const isFaded = hasSelection && !isSelected;

  const baseY = getFloorCenterY(floor.floorNumber);
  const height =
    floor.category === 'parking'
      ? BASEMENT_HEIGHT
      : floor.category === 'commercial'
      ? COMMERCIAL_FLOOR_HEIGHT
      : FLOOR_HEIGHT;

  // GSAP floor separation & return animation
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    let targetX = 0;
    let targetZ = 0;
    let targetY = baseY;

    if (isSelected) {
      // Slide selected floor gracefully outward along diagonal for clear architectural inspection
      targetX = 3.2;
      targetZ = 2.6;
      targetY = baseY + 0.16;
    } else if (hasSelection && selectedFloor !== null && floor.floorNumber > selectedFloor) {
      // Gently lift floors above the selected floor to create breathing space
      targetY = baseY + 0.42;
    }

    if (reducedMotion) {
      group.position.set(targetX, targetY, targetZ);
      return;
    }

    gsap.killTweensOf(group.position);
    gsap.to(group.position, {
      x: targetX,
      y: targetY,
      z: targetZ,
      duration: 0.72,
      ease: 'power3.out',
    });
  }, [baseY, floor.floorNumber, hasSelection, isSelected, reducedMotion, selectedFloor]);

  const handleFloorPointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverFloor(floor.floorNumber);
    document.body.style.cursor = 'pointer';
  };

  const handleFloorPointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    onHoverFloor(null);
    document.body.style.cursor = 'auto';
  };

  const handleFloorClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelectFloor(floor.floorNumber);
  };

  const opacity = isFaded ? 0.14 : 1;
  const transparent = isFaded;

  const slabColor = isSelected
    ? '#C6A56B'
    : isHovered
    ? '#DFC592'
    : floor.category === 'parking'
    ? '#2C3130'
    : '#CFD4CF';

  return (
    <group ref={groupRef} name={floor.objectName} position={[0, baseY, 0]}>
      {/* Floor structural slab */}
      <mesh
        geometry={slabGeometry}
        position={[0, -height / 2, 0]}
        onPointerOver={handleFloorPointerOver}
        onPointerOut={handleFloorPointerOut}
        onClick={handleFloorClick}
      >
        <meshStandardMaterial
          color={slabColor}
          roughness={0.78}
          metalness={0.08}
          transparent={transparent}
          opacity={opacity}
          depthWrite={!isFaded}
        />
      </mesh>

      {/* Non-residential floors (B1, Commercial 1-2): unified L-shaped massing volume */}
      {floor.category !== 'residential' ? (
        <mesh
          geometry={commercialVolumeGeometry}
          position={[0, -height / 2 + 0.08, 0]}
          scale={[1, (height - 0.12) / COMMERCIAL_FLOOR_HEIGHT, 1]}
          onPointerOver={handleFloorPointerOver}
          onPointerOut={handleFloorPointerOut}
          onClick={handleFloorClick}
        >
          <meshStandardMaterial
            color={
              isSelected
                ? '#1A5247'
                : isHovered
                ? '#265F53'
                : floor.category === 'parking'
                ? '#252928'
                : floor.floorNumber === 1
                ? '#363C3B'
                : '#1F5638'
            }
            roughness={0.62}
            metalness={0.14}
            transparent={transparent}
            opacity={isFaded ? 0.12 : 0.96}
            depthWrite={!isFaded}
          />
        </mesh>
      ) : (
        /* Residential floors (3-12): individual semantically named apartment volumes */
        <group name={`${floor.objectName}_UNITS`}>
          {/* Central stair & corridor core volume */}
          <mesh
            position={[-0.95, 0, -0.35]}
            onPointerOver={handleFloorPointerOver}
            onPointerOut={handleFloorPointerOut}
            onClick={handleFloorClick}
          >
            <boxGeometry args={[2.5, height - 0.14, 2.2]} />
            <meshStandardMaterial
              color={isSelected ? '#D8D3C6' : '#B9BEB8'}
              roughness={0.85}
              metalness={0.05}
              transparent={transparent}
              opacity={isFaded ? 0.1 : 0.95}
              depthWrite={!isFaded}
            />
          </mesh>

          {apartments.map((apt: ApartmentInstance) => {
            const isAptSelected = selectedApartmentId === apt.id;
            const isAptHovered = hoveredApartmentId === apt.id;
            const facadeBase = getResidentialFacadeColor(floor.floorNumber);

            let unitColor = facadeBase;
            let emissive = '#000000';
            let emissiveIntensity = 0;

            if (isAptSelected) {
              unitColor = '#C6A56B';
              emissive = '#C6A56B';
              emissiveIntensity = 0.28;
            } else if (isAptHovered) {
              unitColor = '#DFC48E';
              emissive = '#C6A56B';
              emissiveIntensity = 0.16;
            } else if (isSelected) {
              unitColor = apt.accentHex;
            } else if (isHovered) {
              unitColor = '#D5DFD8';
            }

            return (
              <mesh
                key={apt.id}
                name={apt.objectName}
                position={[
                  apt.blockoutVolume.x,
                  0.02,
                  apt.blockoutVolume.z,
                ]}
                onPointerOver={(e) => {
                  e.stopPropagation();
                  onHoverFloor(floor.floorNumber);
                  if (isSelected) {
                    onHoverApartment(apt.id);
                  }
                  document.body.style.cursor = 'pointer';
                }}
                onPointerOut={(e) => {
                  e.stopPropagation();
                  onHoverFloor(null);
                  if (hoveredApartmentId === apt.id) {
                    onHoverApartment(null);
                  }
                  document.body.style.cursor = 'auto';
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  if (isSelected) {
                    onSelectApartment(apt.id);
                  } else {
                    onSelectFloor(floor.floorNumber);
                  }
                }}
              >
                <boxGeometry
                  args={[
                    apt.blockoutVolume.width,
                    height - 0.13,
                    apt.blockoutVolume.depth,
                  ]}
                />
                <meshStandardMaterial
                  color={unitColor}
                  emissive={emissive}
                  emissiveIntensity={emissiveIntensity}
                  roughness={isSelected ? 0.45 : 0.65}
                  metalness={0.12}
                  transparent={transparent}
                  opacity={isFaded ? 0.11 : isSelected ? 0.96 : 0.98}
                  depthWrite={!isFaded}
                />

                {/* Show apartment unit label badge directly on the isolated 3D floor */}
                {isSelected && (
                  <Html
                    position={[0, height * 0.55, 0]}
                    center
                    distanceFactor={18}
                    zIndexRange={[10, 0]}
                    style={{ pointerEvents: 'none' }}
                  >
                    <div
                      className={`px-1.5 py-0.5 text-[10px] font-semibold tracking-wide rounded border shadow-sm whitespace-nowrap transition-transform ${
                        isAptSelected
                          ? 'bg-[#0F332D] text-white border-[#C6A56B] scale-110'
                          : isAptHovered
                          ? 'bg-[#C6A56B] text-[#171A19] border-[#171A19]/30 scale-105'
                          : 'bg-white/95 text-[#171A19] border-[#171A19]/15'
                      }`}
                    >
                      {apt.unitLabel}
                    </div>
                  </Html>
                )}
              </mesh>
            );
          })}
        </group>
      )}

      {/* Architectural Floor Label (toggleable) */}
      {showFloorLabels &&
        (!hasSelection || isSelected) &&
        (floor.floorNumber === -1 ||
          floor.floorNumber === 1 ||
          floor.floorNumber === 3 ||
          floor.floorNumber === 7 ||
          floor.floorNumber === 10 ||
          floor.floorNumber === 12 ||
          isSelected ||
          isHovered) && (
          <Html
            position={[-7.55, 0, -5.8]}
            center
            distanceFactor={24}
            zIndexRange={[10, 0]}
            style={{ pointerEvents: 'none' }}
          >
            <div
              className={`px-2 py-0.5 text-[10px] font-medium tracking-wider uppercase rounded-sm border whitespace-nowrap ${
                isSelected
                  ? 'bg-[#C6A56B] text-[#171A19] border-[#C6A56B] font-semibold'
                  : isHovered
                  ? 'bg-[#0F332D] text-white border-[#C6A56B]'
                  : 'bg-[#171A19]/85 text-white/90 border-white/15'
              }`}
            >
              {floor.floorNumber === -1
                ? 'B1 Зогсоол'
                : `${floor.shortLabel}F`}
            </div>
          </Html>
        )}
    </group>
  );
}

/**
 * TEMPORARY ARCHITECTURAL MASSING BLOCKOUT
 * --------------------------------------------------------------------------
 * Clearly separated from the final photorealistic Blender GLB model loader.
 * Preserves the exact IMARK_BUILDING -> BASE / COMMERCIAL / RESIDENTIAL -> FLOOR_XX
 * scene hierarchy and L-shaped footprint derived from supplied floor plans so all
 * floor separation, highlighting, and unit selection interactions work end-to-end
 * while awaiting `/models/imark-palace.glb`.
 */
export function TemporaryBlockoutModel(props: BuildingSceneProps) {
  const slabGeometry = useMemo(() => createLSlabGeometry(0.11, 0.12), []);
  const commercialVolumeGeometry = useMemo(
    () => createLSlabGeometry(COMMERCIAL_FLOOR_HEIGHT - 0.12, -0.02),
    []
  );
  const roofParapetGeometry = useMemo(() => createLSlabGeometry(0.28, 0.14), []);

  useEffect(() => {
    return () => {
      slabGeometry.dispose();
      commercialVolumeGeometry.dispose();
      roofParapetGeometry.dispose();
    };
  }, [slabGeometry, commercialVolumeGeometry, roofParapetGeometry]);

  const baseFloors = FLOORS_CONFIG.filter((f) => f.parentGroupName === 'BASE');
  const commercialFloors = FLOORS_CONFIG.filter(
    (f) => f.parentGroupName === 'COMMERCIAL'
  );
  const residentialFloors = FLOORS_CONFIG.filter(
    (f) => f.parentGroupName === 'RESIDENTIAL'
  );

  const roofY = getFloorCenterY(12) + FLOOR_HEIGHT * 0.52;
  const roofFaded = props.selectedFloor !== null;

  return (
    <group name={MODEL_PIPELINE_CONFIG.rootObjectName}>
      {/* Ground context plinth */}
      <mesh position={[0, -BASEMENT_HEIGHT - 0.15, 0]} receiveShadow={false}>
        <cylinderGeometry args={[14.5, 15.2, 0.24, 48]} />
        <meshStandardMaterial color="#232827" roughness={0.92} metalness={0.04} />
      </mesh>

      {/* Subtle architectural compass / courtyard ring */}
      <mesh
        position={[0, -0.02, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[11.2, 11.35, 64]} />
        <meshBasicMaterial color="#C6A56B" transparent opacity={0.28} />
      </mesh>

      <group name={MODEL_PIPELINE_CONFIG.hierarchy.base}>
        {baseFloors.map((floor) => (
          <FloorLevelGroup
            key={floor.id}
            floor={floor}
            {...props}
            slabGeometry={slabGeometry}
            commercialVolumeGeometry={commercialVolumeGeometry}
          />
        ))}
      </group>

      <group name={MODEL_PIPELINE_CONFIG.hierarchy.commercial}>
        {commercialFloors.map((floor) => (
          <FloorLevelGroup
            key={floor.id}
            floor={floor}
            {...props}
            slabGeometry={slabGeometry}
            commercialVolumeGeometry={commercialVolumeGeometry}
          />
        ))}
      </group>

      <group name={MODEL_PIPELINE_CONFIG.hierarchy.residential}>
        {residentialFloors.map((floor) => (
          <FloorLevelGroup
            key={floor.id}
            floor={floor}
            {...props}
            slabGeometry={slabGeometry}
            commercialVolumeGeometry={commercialVolumeGeometry}
          />
        ))}
      </group>

      {/* Rooftop parapet & technical penthouse massing */}
      <group
        name="ROOF"
        position={[0, roofFaded ? roofY + 0.42 : roofY, 0]}
      >
        <mesh geometry={roofParapetGeometry}>
          <meshStandardMaterial
            color="#363B39"
            roughness={0.82}
            metalness={0.08}
            transparent={roofFaded}
            opacity={roofFaded ? 0.12 : 1}
            depthWrite={!roofFaded}
          />
        </mesh>
        <mesh position={[-1.0, 0.48, -0.4]}>
          <boxGeometry args={[2.8, 0.62, 2.6]} />
          <meshStandardMaterial
            color="#E3E6E2"
            roughness={0.75}
            transparent={roofFaded}
            opacity={roofFaded ? 0.1 : 0.96}
            depthWrite={!roofFaded}
          />
        </mesh>
      </group>
    </group>
  );
}
