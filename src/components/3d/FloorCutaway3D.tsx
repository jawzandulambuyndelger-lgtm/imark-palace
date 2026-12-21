'use client';

import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import { Html } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import type {
  ApartmentInstance,
  FloorGroupConfig,
} from '@/config/apartments.config';
import { formatArea } from '@/lib/format';
import { createHerringboneWoodTexture } from './FurnishedUnitInterior';
import { ArchitecturalUnit3D } from './ArchitecturalUnit3D';
import {
  APARTMENT_LAYOUTS_3D,
  resolveApartmentArchetype,
} from '@/config/apartmentLayouts3D';

const CROP_X = 150;
const CROP_Y = 215;
const CROP_W = 696;
const CROP_H = 610;
const PLAN_SCALE = 0.02;

function useCroppedFloorPlanTexture(
  imageUrl: string,
  enabled: boolean
): THREE.CanvasTexture | null {
  const [texture, setTexture] = useState<THREE.CanvasTexture | null>(null);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    const img = new window.Image();
    img.crossOrigin = 'anonymous';
    img.src = imageUrl;

    img.onload = () => {
      if (!active) return;
      const canvas = document.createElement('canvas');
      canvas.width = 1024;
      canvas.height = 1024;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, 1024, 1024);

      const sx = (CROP_X / 1000) * img.naturalWidth;
      const sy = (CROP_Y / 1000) * img.naturalHeight;
      const sw = (CROP_W / 1000) * img.naturalWidth;
      const sh = (CROP_H / 1000) * img.naturalHeight;

      ctx.save();
      ctx.beginPath();
      const innerX = ((510 - CROP_X) / CROP_W) * 1024;
      const innerY = ((508 - CROP_Y) / CROP_H) * 1024;
      ctx.moveTo(0, 0);
      ctx.lineTo(innerX, 0);
      ctx.lineTo(innerX, innerY);
      ctx.lineTo(1024, innerY);
      ctx.lineTo(1024, 1024);
      ctx.lineTo(0, 1024);
      ctx.closePath();
      ctx.clip();

      ctx.drawImage(img, sx, sy, sw, sh, 0, 0, 1024, 1024);
      ctx.restore();

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.anisotropy = 8;
      tex.needsUpdate = true;

      setTexture((prev) => {
        prev?.dispose();
        return tex;
      });
    };

    return () => {
      active = false;
    };
  }, [enabled, imageUrl]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  return texture;
}

/** Creates an L-shaped floor slab matching IMARK Palace's exact L-shaped footprint */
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

interface WallSegment {
  x: number;
  z: number;
  w: number;
  d: number;
  height?: number;
}

function getFloorWallSegments(): WallSegment[] {
  const h = 0.92;
  const t = 0.16;
  const xMin = -6.96;
  const xMax = 6.96;
  const xInner = 0.24;
  const zNorth = -6.1;
  const zSouth = 6.1;
  const zInner = -0.24;

  return [
    { x: xMin, z: 0, w: t, d: zSouth - zNorth, height: h },
    { x: 0, z: zSouth, w: xMax - xMin, d: t, height: h },
    { x: xMax, z: (zInner + zSouth) / 2, w: t, d: zSouth - zInner, height: h },
    { x: (xInner + xMax) / 2, z: zInner, w: xMax - xInner, d: t, height: h },
    { x: xInner, z: (zNorth + zInner) / 2, w: t, d: zInner - zNorth, height: h },
    { x: (xMin + xInner) / 2, z: zNorth, w: xInner - xMin, d: t, height: h },
  ];
}

interface FloorCutaway3DProps {
  floorNumber: number;
  floorGroup: FloorGroupConfig;
  apartments: ApartmentInstance[];
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  /** 'furnished' renders full 3D interiors + hovered supplied 3D render preview; 'cad' overlays the supplied 2D CAD plan */
  surfaceStyle: 'furnished' | 'cad';
  /** Prevents Html overlays from ever appearing above an open modal */
  hideHtmlLabels: boolean;
  onSelectApartment: (apartmentId: string) => void;
  onHoverApartment: (apartmentId: string | null) => void;
}

export function FloorCutaway3D({
  floorNumber,
  floorGroup,
  apartments,
  selectedApartmentId,
  hoveredApartmentId,
  surfaceStyle,
  hideHtmlLabels,
  onSelectApartment,
  onHoverApartment,
}: FloorCutaway3DProps) {
  const cadTexture = useCroppedFloorPlanTexture(
    floorGroup.floorPlanImage,
    surfaceStyle === 'cad'
  );
  const woodTexture = useMemo(() => createHerringboneWoodTexture(), []);
  const slabGeometry = useMemo(() => createCutawayLSlab(0.32, 0.04), []);
  const shadowGeometry = useMemo(() => createCutawayLSlab(0.02, 0.36), []);
  const walls = useMemo(() => getFloorWallSegments(), []);

  useEffect(() => {
    return () => {
      woodTexture.dispose();
      slabGeometry.dispose();
      shadowGeometry.dispose();
    };
  }, [slabGeometry, shadowGeometry, woodTexture]);

  const planeW = CROP_W * PLAN_SCALE;
  const planeD = CROP_H * PLAN_SCALE;

  return (
    <group name={`FLOOR_CUTAWAY_${floorNumber}`} position={[0, 0.2, 0]}>
      {/* L-Shaped Architectural Floor Slab (Warm Limestone Hallway Surface) */}
      <mesh geometry={slabGeometry} position={[0, -0.32, 0]}>
        <meshStandardMaterial color="#E9E5DC" roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Clean L-Shaped Soft Drop Shadow (replaces distracting rectangular backdrop!) */}
      <mesh geometry={shadowGeometry} position={[0.18, -0.36, 0.22]}>
        <meshBasicMaterial color="#CFC9BD" transparent opacity={0.34} />
      </mesh>

      {/* Central Elevator Shafts & Architectural Stairwell Core */}
      <group name="CENTRAL_CORE" position={[-1.05, 0, -0.15]}>
        {/* Light stone lobby floor */}
        <mesh position={[0, 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[2.45, 2.3]} />
          <meshStandardMaterial color="#E2DFD7" roughness={0.7} />
        </mesh>
        {/* Elevator shaft walls */}
        <mesh position={[-0.65, 0.42, -0.35]}>
          <boxGeometry args={[0.92, 0.84, 0.92]} />
          <meshStandardMaterial color="#DDD9D0" roughness={0.78} />
        </mesh>
        <mesh position={[-0.65, 0.85, -0.35]}>
          <boxGeometry args={[0.94, 0.03, 0.94]} />
          <meshStandardMaterial color="#2C3331" roughness={0.7} />
        </mesh>
        {/* Architectural staircase steps */}
        {Array.from({ length: 7 }).map((_, i) => (
          <mesh key={i} position={[0.45, 0.07 + i * 0.09, -0.6 + i * 0.2]}>
            <boxGeometry args={[0.88, 0.08, 0.2]} />
            <meshStandardMaterial color="#CFCBC2" roughness={0.82} />
          </mesh>
        ))}
      </group>

      {/* Optional CAD Blueprint Overlay Mode */}
      {surfaceStyle === 'cad' && cadTexture && (
        <mesh position={[0, 0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[planeW, planeD]} />
          <meshStandardMaterial
            map={cadTexture}
            transparent
            roughness={0.85}
            metalness={0.02}
          />
        </mesh>
      )}

      {/* Perimeter 3D Cutaway Walls with Crisp Dark Section Caps */}
      <group name="CUTAWAY_PERIMETER_WALLS">
        {walls.map((wall, idx) => {
          const wh = wall.height ?? 0.92;
          return (
            <group key={idx} position={[wall.x, wh / 2, wall.z]}>
              <mesh>
                <boxGeometry args={[wall.w, wh, wall.d]} />
                <meshStandardMaterial color="#F7F5F0" roughness={0.74} />
              </mesh>
              <mesh position={[0, wh / 2 + 0.012, 0]}>
                <boxGeometry args={[wall.w + 0.015, 0.03, wall.d + 0.015]} />
                <meshStandardMaterial color="#2A312F" roughness={0.68} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* Every Apartment Unit: Furnished 3D Interior + Party Walls + Hover Preview of Supplied 3D Plan */}
      <group name="CUTAWAY_APARTMENT_ZONES">
        {apartments.map((apt) => {
          const isSelected = selectedApartmentId === apt.id;
          const isHovered = hoveredApartmentId === apt.id;
          const { x, z, width, depth } = apt.blockoutVolume;
          const wallH = 0.82;
          const wt = 0.09;

          const handleOver = (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            onHoverApartment(apt.id);
            document.body.style.cursor = 'pointer';
          };

          const handleOut = (e: ThreeEvent<PointerEvent>) => {
            e.stopPropagation();
            if (hoveredApartmentId === apt.id) onHoverApartment(null);
            document.body.style.cursor = 'auto';
          };

          const handleClick = (e: ThreeEvent<MouseEvent>) => {
            e.stopPropagation();
            onSelectApartment(apt.id);
          };

          const archetypeKey = resolveApartmentArchetype(
            apt.floorGroupId,
            apt.unitLabel
          );
          const layout = APARTMENT_LAYOUTS_3D[archetypeKey];
          const innerW = Math.max(width - 0.14, 0.5);
          const innerD = Math.max(depth - 0.14, 0.5);
          const needsQuarterTurn =
            (layout.aspect > 1.15 && innerD > innerW * 1.1) ||
            (layout.aspect < 0.9 && innerW > innerD * 1.1);

          return (
            <group key={apt.id} name={apt.objectName} position={[x, 0, z]}>
              {/* Exact Official IMARK Palace Architectural 3D Interior per Apartment */}
              {surfaceStyle === 'furnished' && (
                <group rotation={[0, needsQuarterTurn ? Math.PI / 2 : 0, 0]}>
                  <ArchitecturalUnit3D
                    layout={layout}
                    targetWidth={needsQuarterTurn ? innerD : innerW}
                    targetDepth={needsQuarterTurn ? innerW : innerD}
                    wallHeight={0.68}
                    woodTexture={woodTexture}
                    showOuterShell={false}
                    highlighted={isSelected || isHovered}
                  />
                </group>
              )}

              {/* Unit Party-Wall Frame with Dark Architectural Section Cut Cap */}
              <group>
                {/* North & South unit walls */}
                <mesh position={[0, wallH / 2, -depth / 2]}>
                  <boxGeometry args={[width, wallH, wt]} />
                  <meshStandardMaterial
                    color={isSelected || isHovered ? '#C6A56B' : '#F4F1EA'}
                    roughness={0.72}
                  />
                </mesh>
                <mesh position={[0, wallH + 0.01, -depth / 2]}>
                  <boxGeometry args={[width + 0.01, 0.025, wt + 0.01]} />
                  <meshStandardMaterial color="#313937" roughness={0.7} />
                </mesh>

                <mesh position={[0, wallH / 2, depth / 2]}>
                  <boxGeometry args={[width, wallH, wt]} />
                  <meshStandardMaterial
                    color={isSelected || isHovered ? '#C6A56B' : '#F4F1EA'}
                    roughness={0.72}
                  />
                </mesh>
                <mesh position={[0, wallH + 0.01, depth / 2]}>
                  <boxGeometry args={[width + 0.01, 0.025, wt + 0.01]} />
                  <meshStandardMaterial color="#313937" roughness={0.7} />
                </mesh>

                {/* West & East unit walls */}
                <mesh position={[-width / 2, wallH / 2, 0]}>
                  <boxGeometry args={[wt, wallH, depth]} />
                  <meshStandardMaterial
                    color={isSelected || isHovered ? '#C6A56B' : '#F4F1EA'}
                    roughness={0.72}
                  />
                </mesh>
                <mesh position={[-width / 2, wallH + 0.01, 0]}>
                  <boxGeometry args={[wt + 0.01, 0.025, depth + 0.01]} />
                  <meshStandardMaterial color="#313937" roughness={0.7} />
                </mesh>

                <mesh position={[width / 2, wallH / 2, 0]}>
                  <boxGeometry args={[wt, wallH, depth]} />
                  <meshStandardMaterial
                    color={isSelected || isHovered ? '#C6A56B' : '#F4F1EA'}
                    roughness={0.72}
                  />
                </mesh>
                <mesh position={[width / 2, wallH + 0.01, 0]}>
                  <boxGeometry args={[wt + 0.01, 0.025, depth + 0.01]} />
                  <meshStandardMaterial color="#313937" roughness={0.7} />
                </mesh>
              </group>

              {/* Clickable / Hoverable Interactive Volume */}
              <mesh
                position={[0, 0.42, 0]}
                onPointerOver={handleOver}
                onPointerOut={handleOut}
                onClick={handleClick}
              >
                <boxGeometry
                  args={[
                    Math.max(width - 0.14, 0.4),
                    0.78,
                    Math.max(depth - 0.14, 0.4),
                  ]}
                />
                <meshStandardMaterial
                  color={isSelected ? '#0F332D' : '#C6A56B'}
                  emissive={isSelected ? '#0F332D' : '#C6A56B'}
                  emissiveIntensity={isSelected ? 0.32 : isHovered ? 0.22 : 0}
                  transparent
                  opacity={isSelected ? 0.28 : isHovered ? 0.22 : 0.001}
                  depthWrite={false}
                />
              </mesh>

              {/* Unit Floating Badge + Rich Supplied 3D Interior Plan Preview Card on Hover */}
              {!hideHtmlLabels && (
                <Html
                  position={[0, 1.08, 0]}
                  center
                  distanceFactor={20}
                  zIndexRange={[10, 0]}
                  style={{ pointerEvents: 'auto' }}
                >
                  <button
                    type="button"
                    onClick={() => onSelectApartment(apt.id)}
                    onMouseEnter={() => onHoverApartment(apt.id)}
                    onMouseLeave={() => onHoverApartment(null)}
                    className={`flex flex-col items-center transition-transform cursor-pointer ${
                      isSelected || isHovered ? 'scale-105' : 'hover:scale-105'
                    }`}
                    aria-label={`${floorNumber}-р давхар, ${apt.unitLabel} сууц, ${formatArea(
                      apt.areaSqm
                    )}, ${apt.rooms} өрөө`}
                  >
                    <span
                      className={`px-2.5 py-0.5 text-[11px] font-heading font-bold tracking-wide shadow-md border whitespace-nowrap transition-colors ${
                        isSelected
                          ? 'bg-[#0F332D] text-white border-[#C6A56B]'
                          : isHovered
                          ? 'bg-[#0F332D] text-[#C6A56B] border-[#C6A56B]'
                          : 'bg-white/95 text-[#171A19] border-[#171A19]/20'
                      }`}
                    >
                      {apt.unitLabel}
                    </span>
                  </button>
                </Html>
              )}
            </group>
          );
        })}
      </group>
    </group>
  );
}
