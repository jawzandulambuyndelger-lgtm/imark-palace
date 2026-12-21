'use client';

import * as THREE from 'three';
import type {
  ApartmentLayout3D,
  FloorZoneFinish,
  FurnitureItem,
  WallSpec,
} from '@/config/apartmentLayouts3D';

interface ArchitecturalUnit3DProps {
  layout: ApartmentLayout3D;
  /** Target bounding box width in Three.js units */
  targetWidth: number;
  /** Target bounding box depth in Three.js units */
  targetDepth: number;
  /** Height of cutaway walls */
  wallHeight?: number;
  /** Shared herringbone oak wood texture */
  woodTexture: THREE.Texture | null;
  /** When true (single-apartment 360 viewer), draws per-zone stepped floor slabs and full exterior walls */
  showOuterShell?: boolean;
  /** Subtle golden tint when hovered/selected on the floor plate */
  highlighted?: boolean;
}

function getZoneColor(finish: FloorZoneFinish, highlighted: boolean): string {
  if (highlighted) {
    if (finish === 'balcony') return '#CBA677';
    if (finish === 'tile') return '#EAE4D7';
    if (finish === 'closet') return '#C4B9A9';
    return '#E9DDC8';
  }
  switch (finish) {
    case 'balcony':
      return '#C49F74';
    case 'tile':
      return '#E7E4DD';
    case 'closet':
      return '#C2B8AA';
    case 'wood':
    default:
      return '#FFFFFF';
  }
}

function WallSegment3D({
  wall,
  targetWidth,
  targetDepth,
  wallHeight,
  showOuterShell,
}: {
  wall: WallSpec;
  targetWidth: number;
  targetDepth: number;
  wallHeight: number;
  showOuterShell: boolean;
}) {
  // When embedded inside the full floor plate, outer solid walls are already drawn by the floor plate's party walls;
  // keep interior partitions, glazed balconies, and interior window/balcony dividers!
  const isOnPerimeter =
    (Math.abs(wall.x1 - wall.x2) < 0.001 && (wall.x1 <= 0.01 || wall.x1 >= 0.99)) ||
    (Math.abs(wall.z1 - wall.z2) < 0.001 && (wall.z1 <= 0.01 || wall.z1 >= 0.99));

  if (!showOuterShell && wall.exterior && isOnPerimeter && !wall.balconyGlass) {
    return null;
  }

  const x1 = (wall.x1 - 0.5) * targetWidth;
  const z1 = (wall.z1 - 0.5) * targetDepth;
  const x2 = (wall.x2 - 0.5) * targetWidth;
  const z2 = (wall.z2 - 0.5) * targetDepth;

  const dx = x2 - x1;
  const dz = z2 - z1;
  const length = Math.hypot(dx, dz);
  if (length < 0.04) return null;

  const cx = (x1 + x2) / 2;
  const cz = (z1 + z2) / 2;
  const angle = -Math.atan2(dz, dx);

  // Bronze / dark-wood framed balcony glazing matching IMARK Palace official 3D renders
  if (wall.balconyGlass) {
    const railH = wallHeight * 0.86;
    const postCount = Math.max(2, Math.round(length / 0.85) + 1);
    return (
      <group position={[cx, 0, cz]} rotation={[0, angle, 0]}>
        {/* Low concrete curb */}
        <mesh position={[0, 0.06, 0]}>
          <boxGeometry args={[length + 0.04, 0.12, 0.08]} />
          <meshStandardMaterial color="#D8D3C8" roughness={0.8} />
        </mesh>
        {/* Translucent glazing */}
        <mesh position={[0, railH * 0.5 + 0.04, 0]}>
          <boxGeometry args={[length, railH - 0.08, 0.028]} />
          <meshStandardMaterial
            color="#9BB7C4"
            roughness={0.18}
            metalness={0.22}
            transparent
            opacity={0.34}
          />
        </mesh>
        {/* Warm bronze/wood top & mid frame rails */}
        <mesh position={[0, railH, 0]}>
          <boxGeometry args={[length + 0.05, 0.055, 0.075]} />
          <meshStandardMaterial color="#6D503A" roughness={0.55} />
        </mesh>
        <mesh position={[0, railH * 0.48, 0]}>
          <boxGeometry args={[length, 0.03, 0.05]} />
          <meshStandardMaterial color="#6D503A" roughness={0.55} />
        </mesh>
        {/* Vertical mullions */}
        {Array.from({ length: postCount }).map((_, idx) => {
          const t = postCount === 1 ? 0 : idx / (postCount - 1) - 0.5;
          return (
            <mesh key={idx} position={[t * length, railH * 0.5, 0]}>
              <boxGeometry args={[0.045, railH, 0.06]} />
              <meshStandardMaterial color="#6D503A" roughness={0.55} />
            </mesh>
          );
        })}
      </group>
    );
  }

  const thickness = wall.exterior
    ? showOuterShell
      ? 0.12
      : 0.085
    : showOuterShell
    ? 0.085
    : 0.065;

  // Exterior window wall with knee wall, glass pane, slim frame & sheer curtain accents
  if (wall.window) {
    const sillH = wallHeight * 0.25;
    const glassH = wallHeight * 0.72;
    const mullionCount = Math.max(2, Math.round(length / 1.1) + 1);
    return (
      <group position={[cx, 0, cz]} rotation={[0, angle, 0]}>
        {/* Lower knee wall */}
        <mesh position={[0, sillH / 2, 0]}>
          <boxGeometry args={[length + thickness * 0.5, sillH, thickness]} />
          <meshStandardMaterial color="#F7F5F0" roughness={0.74} />
        </mesh>
        {/* Window glass */}
        <mesh position={[0, sillH + glassH / 2, 0]}>
          <boxGeometry args={[length, glassH, 0.03]} />
          <meshStandardMaterial
            color="#A9C4D0"
            roughness={0.18}
            metalness={0.25}
            transparent
            opacity={0.3}
          />
        </mesh>
        {/* Top dark frame cap */}
        <mesh position={[0, wallHeight, 0]}>
          <boxGeometry args={[length + thickness * 0.5, 0.038, thickness + 0.01]} />
          <meshStandardMaterial color="#2C3432" roughness={0.62} />
        </mesh>
        {/* Slim dark window mullions */}
        {Array.from({ length: mullionCount }).map((_, idx) => {
          const t = mullionCount === 1 ? 0 : idx / (mullionCount - 1) - 0.5;
          return (
            <mesh key={idx} position={[t * length, sillH + glassH / 2, 0]}>
              <boxGeometry args={[0.04, glassH, 0.065]} />
              <meshStandardMaterial color="#3E4442" roughness={0.6} />
            </mesh>
          );
        })}
        {/* Subtle sheer ivory curtain panels framing the window (signature detail on official 3D plans) */}
        {showOuterShell && length > 0.75 && (
          <>
            <mesh position={[-length * 0.42, wallHeight * 0.48, thickness * 0.65]}>
              <boxGeometry args={[Math.min(0.22, length * 0.14), wallHeight * 0.9, 0.04]} />
              <meshStandardMaterial color="#FAF7F1" roughness={0.95} transparent opacity={0.82} />
            </mesh>
            <mesh position={[length * 0.42, wallHeight * 0.48, thickness * 0.65]}>
              <boxGeometry args={[Math.min(0.22, length * 0.14), wallHeight * 0.9, 0.04]} />
              <meshStandardMaterial color="#FAF7F1" roughness={0.95} transparent opacity={0.82} />
            </mesh>
          </>
        )}
      </group>
    );
  }

  // Standard crisp off-white architectural wall with dark section-cut top cap
  return (
    <group position={[cx, wallHeight / 2, cz]} rotation={[0, angle, 0]}>
      <mesh>
        <boxGeometry args={[length + thickness * 0.4, wallHeight, thickness]} />
        <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
      </mesh>
      <mesh position={[0, wallHeight / 2 + 0.012, 0]}>
        <boxGeometry args={[length + thickness * 0.45, 0.028, thickness + 0.012]} />
        <meshStandardMaterial color="#2A312F" roughness={0.68} />
      </mesh>
    </group>
  );
}

function FurnitureMesh3D({
  item,
  targetWidth,
  targetDepth,
  heightScale,
}: {
  item: FurnitureItem;
  targetWidth: number;
  targetDepth: number;
  heightScale: number;
}) {
  const cx = (item.x - 0.5) * targetWidth;
  const cz = (item.z - 0.5) * targetDepth;
  const worldW = Math.max(item.w * targetWidth, 0.12);
  const worldD = Math.max(item.d * targetDepth, 0.12);
  const rot = item.rot ?? 0;

  // All (w, d) in apartmentLayouts3D.ts are authored in world space (X, Z).
  // When rotated by ±90deg, swap local W/D so the world footprint stays exact.
  const isQuarterTurn = Math.abs(Math.sin(rot)) > 0.7;
  const lw = isQuarterTurn ? worldD : worldW;
  const ld = isQuarterTurn ? worldW : worldD;
  const hs = heightScale;

  switch (item.kind) {
    case 'rug':
      return (
        <mesh position={[cx, 0.022, cz]} rotation={[-Math.PI / 2, 0, rot]}>
          <planeGeometry args={[lw, ld]} />
          <meshStandardMaterial color={item.color ?? '#D9D2C5'} roughness={0.96} />
        </mesh>
      );

    case 'sofa': {
      const fabric = item.color ?? '#ECE7DC';
      const cushion = '#F4F0E7';
      return (
        <group position={[cx, 0.02, cz]} rotation={[0, rot, 0]}>
          {/* Base frame */}
          <mesh position={[0, 0.11 * hs, 0]}>
            <boxGeometry args={[lw, 0.22 * hs, ld]} />
            <meshStandardMaterial color={fabric} roughness={0.9} />
          </mesh>
          {/* Backrest along -Z (sofa faces +Z) */}
          <mesh position={[0, 0.27 * hs, -ld * 0.34]}>
            <boxGeometry args={[lw, 0.30 * hs, ld * 0.28]} />
            <meshStandardMaterial color="#E1DACE" roughness={0.92} />
          </mesh>
          {/* Armrests */}
          <mesh position={[-lw * 0.45, 0.22 * hs, 0]}>
            <boxGeometry args={[lw * 0.1, 0.24 * hs, ld * 0.96]} />
            <meshStandardMaterial color="#E1DACE" roughness={0.92} />
          </mesh>
          <mesh position={[lw * 0.45, 0.22 * hs, 0]}>
            <boxGeometry args={[lw * 0.1, 0.24 * hs, ld * 0.96]} />
            <meshStandardMaterial color="#E1DACE" roughness={0.92} />
          </mesh>
          {/* Accent throw pillows */}
          <mesh position={[-lw * 0.26, 0.29 * hs, -ld * 0.14]} rotation={[0.18, 0.2, 0]}>
            <boxGeometry args={[Math.min(0.24, lw * 0.22), 0.16 * hs, 0.09]} />
            <meshStandardMaterial color="#C6A56B" roughness={0.9} />
          </mesh>
          <mesh position={[lw * 0.26, 0.29 * hs, -ld * 0.14]} rotation={[0.18, -0.2, 0]}>
            <boxGeometry args={[Math.min(0.24, lw * 0.22), 0.16 * hs, 0.09]} />
            <meshStandardMaterial color={cushion} roughness={0.9} />
          </mesh>
        </group>
      );
    }

    case 'l_sofa': {
      const fabric = item.color ?? '#EAE4D8';
      return (
        <group position={[cx, 0.02, cz]} rotation={[0, rot, 0]}>
          {/* Main sofa run */}
          <mesh position={[0, 0.11 * hs, ld * 0.12]}>
            <boxGeometry args={[lw, 0.22 * hs, ld * 0.72]} />
            <meshStandardMaterial color={fabric} roughness={0.9} />
          </mesh>
          {/* Chaise return on left side */}
          <mesh position={[-lw * 0.32, 0.11 * hs, -ld * 0.15]}>
            <boxGeometry args={[lw * 0.36, 0.22 * hs, ld * 0.7]} />
            <meshStandardMaterial color={fabric} roughness={0.9} />
          </mesh>
          {/* Backrest */}
          <mesh position={[0, 0.27 * hs, ld * 0.36]}>
            <boxGeometry args={[lw, 0.28 * hs, ld * 0.22]} />
            <meshStandardMaterial color="#DDD6C8" roughness={0.92} />
          </mesh>
          {/* Accent pillow */}
          <mesh position={[lw * 0.22, 0.29 * hs, ld * 0.18]}>
            <boxGeometry args={[Math.min(0.22, lw * 0.2), 0.15 * hs, 0.09]} />
            <meshStandardMaterial color="#BFA273" roughness={0.9} />
          </mesh>
        </group>
      );
    }

    case 'table_coffee':
      return (
        <group position={[cx, 0.02, cz]} rotation={[0, rot, 0]}>
          <mesh position={[0, 0.13 * hs, 0]}>
            <boxGeometry args={[lw, 0.05 * hs, ld]} />
            <meshStandardMaterial color="#8E7557" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.06 * hs, 0]}>
            <boxGeometry args={[lw * 0.74, 0.11 * hs, ld * 0.74]} />
            <meshStandardMaterial color="#3B3A38" roughness={0.65} />
          </mesh>
        </group>
      );

    case 'tv_console': {
      const alongX = worldW >= worldD;
      return (
        <group position={[cx, 0.02, cz]}>
          {/* Low wooden media console */}
          <mesh position={[0, 0.12 * hs, 0]}>
            <boxGeometry args={[worldW, 0.22 * hs, worldD]} />
            <meshStandardMaterial color="#9E8260" roughness={0.65} />
          </mesh>
          {/* Slim flat-screen TV */}
          <mesh position={[0, 0.38 * hs, 0]}>
            <boxGeometry
              args={[
                alongX ? worldW * 0.72 : 0.035,
                0.32 * hs,
                alongX ? 0.035 : worldD * 0.72,
              ]}
            />
            <meshStandardMaterial color="#1E2221" roughness={0.28} metalness={0.3} />
          </mesh>
        </group>
      );
    }

    case 'bed':
    case 'single_bed': {
      const blanket =
        item.color ?? (item.kind === 'single_bed' ? '#B9C4C8' : '#C8BBA5');
      const isDouble = item.kind === 'bed';
      return (
        <group position={[cx, 0.02, cz]} rotation={[0, rot, 0]}>
          {/* Bed base */}
          <mesh position={[0, 0.08 * hs, 0]}>
            <boxGeometry args={[lw * 0.96, 0.16 * hs, ld * 0.96]} />
            <meshStandardMaterial color="#D5CBB8" roughness={0.8} />
          </mesh>
          {/* Crisp white mattress */}
          <mesh position={[0, 0.18 * hs, 0.02]}>
            <boxGeometry args={[lw * 0.9, 0.12 * hs, ld * 0.9]} />
            <meshStandardMaterial color="#FAF8F3" roughness={0.86} />
          </mesh>
          {/* Folded duvet / comforter on lower 65% */}
          <mesh position={[0, 0.23 * hs, ld * 0.14]}>
            <boxGeometry args={[lw * 0.92, 0.07 * hs, ld * 0.58]} />
            <meshStandardMaterial color={blanket} roughness={0.92} />
          </mesh>
          {/* Upholstered headboard at -Z */}
          <mesh position={[0, 0.32 * hs, -ld * 0.45]}>
            <boxGeometry args={[lw * 0.98, 0.46 * hs, Math.max(0.06, ld * 0.08)]} />
            <meshStandardMaterial color="#8F7A61" roughness={0.78} />
          </mesh>
          {/* Pillows */}
          {isDouble ? (
            <>
              <mesh position={[-lw * 0.22, 0.27 * hs, -ld * 0.28]}>
                <boxGeometry args={[lw * 0.36, 0.07 * hs, ld * 0.18]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
              </mesh>
              <mesh position={[lw * 0.22, 0.27 * hs, -ld * 0.28]}>
                <boxGeometry args={[lw * 0.36, 0.07 * hs, ld * 0.18]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
              </mesh>
            </>
          ) : (
            <mesh position={[0, 0.27 * hs, -ld * 0.28]}>
              <boxGeometry args={[lw * 0.62, 0.07 * hs, ld * 0.18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
          )}
        </group>
      );
    }

    case 'dining_rect': {
      const alongX = worldW >= worldD;
      const chairsPerSide = Math.max(worldW, worldD) > 0.9 ? 3 : 2;
      const chairOffsets =
        chairsPerSide === 3 ? [-0.3, 0, 0.3] : [-0.24, 0.24];
      return (
        <group position={[cx, 0.02, cz]}>
          {/* Table top */}
          <mesh position={[0, 0.30 * hs, 0]}>
            <boxGeometry args={[worldW * 0.72, 0.045 * hs, worldD * 0.72]} />
            <meshStandardMaterial color="#EFECE5" roughness={0.5} />
          </mesh>
          {/* Pedestal */}
          <mesh position={[0, 0.14 * hs, 0]}>
            <boxGeometry args={[worldW * 0.36, 0.28 * hs, worldD * 0.36]} />
            <meshStandardMaterial color="#6D5A47" roughness={0.7} />
          </mesh>
          {/* Chairs along both long sides */}
          {chairOffsets.map((off, idx) =>
            alongX ? (
              <group key={idx}>
                <mesh position={[off * worldW, 0.18 * hs, -worldD * 0.44]}>
                  <boxGeometry args={[0.14, 0.26 * hs, 0.12]} />
                  <meshStandardMaterial color="#A38B6E" roughness={0.82} />
                </mesh>
                <mesh position={[off * worldW, 0.18 * hs, worldD * 0.44]}>
                  <boxGeometry args={[0.14, 0.26 * hs, 0.12]} />
                  <meshStandardMaterial color="#A38B6E" roughness={0.82} />
                </mesh>
              </group>
            ) : (
              <group key={idx}>
                <mesh position={[-worldW * 0.44, 0.18 * hs, off * worldD]}>
                  <boxGeometry args={[0.12, 0.26 * hs, 0.14]} />
                  <meshStandardMaterial color="#A38B6E" roughness={0.82} />
                </mesh>
                <mesh position={[worldW * 0.44, 0.18 * hs, off * worldD]}>
                  <boxGeometry args={[0.12, 0.26 * hs, 0.14]} />
                  <meshStandardMaterial color="#A38B6E" roughness={0.82} />
                </mesh>
              </group>
            )
          )}
        </group>
      );
    }

    case 'dining_round': {
      const radius = Math.min(worldW, worldD) * 0.36;
      return (
        <group position={[cx, 0.02, cz]}>
          <mesh position={[0, 0.30 * hs, 0]}>
            <cylinderGeometry args={[radius, radius, 0.045 * hs, 20]} />
            <meshStandardMaterial color="#EFECE5" roughness={0.48} />
          </mesh>
          <mesh position={[0, 0.15 * hs, 0]}>
            <cylinderGeometry args={[radius * 0.22, radius * 0.35, 0.28 * hs, 12]} />
            <meshStandardMaterial color="#6D5A47" roughness={0.7} />
          </mesh>
          {[0, Math.PI / 2, Math.PI, (3 * Math.PI) / 2].map((a, idx) => (
            <mesh
              key={idx}
              position={[
                Math.cos(a) * (radius + 0.11),
                0.18 * hs,
                Math.sin(a) * (radius + 0.11),
              ]}
            >
              <boxGeometry args={[0.14, 0.26 * hs, 0.14]} />
              <meshStandardMaterial color="#A58E72" roughness={0.82} />
            </mesh>
          ))}
        </group>
      );
    }

    case 'kitchen':
    case 'kitchen_dark':
    case 'island': {
      const isDark = item.kind === 'kitchen_dark';
      const isIsland = item.kind === 'island';
      const bodyColor =
        item.color ?? (isDark ? '#464A49' : isIsland ? '#D8D1C4' : '#E7E2D8');
      const topColor = isDark ? '#D5CFC5' : '#F6F4EF';
      const alongX = worldW >= worldD;
      return (
        <group position={[cx, 0.02, cz]}>
          {/* Base cabinetry */}
          <mesh position={[0, 0.20 * hs, 0]}>
            <boxGeometry args={[worldW, 0.40 * hs, worldD]} />
            <meshStandardMaterial color={bodyColor} roughness={0.62} />
          </mesh>
          {/* Stone countertop */}
          <mesh position={[0, 0.415 * hs, 0]}>
            <boxGeometry args={[worldW + 0.02, 0.04 * hs, worldD + 0.02]} />
            <meshStandardMaterial color={topColor} roughness={0.35} />
          </mesh>
          {/* Cooktop & sink detail */}
          {!isIsland && (
            <>
              <mesh
                position={[
                  alongX ? -worldW * 0.24 : 0,
                  0.44 * hs,
                  alongX ? 0 : -worldD * 0.24,
                ]}
              >
                <boxGeometry
                  args={[
                    alongX ? Math.min(0.28, worldW * 0.24) : worldW * 0.65,
                    0.015,
                    alongX ? worldD * 0.65 : Math.min(0.28, worldD * 0.24),
                  ]}
                />
                <meshStandardMaterial color="#232625" roughness={0.3} />
              </mesh>
              <mesh
                position={[
                  alongX ? worldW * 0.24 : 0,
                  0.44 * hs,
                  alongX ? 0 : worldD * 0.24,
                ]}
              >
                <boxGeometry
                  args={[
                    alongX ? Math.min(0.26, worldW * 0.22) : worldW * 0.62,
                    0.015,
                    alongX ? worldD * 0.62 : Math.min(0.26, worldD * 0.22),
                  ]}
                />
                <meshStandardMaterial color="#AEB6B8" roughness={0.28} metalness={0.5} />
              </mesh>
            </>
          )}
        </group>
      );
    }

    case 'bathtub': {
      return (
        <group position={[cx, 0.02, cz]}>
          {/* Outer porcelain tub */}
          <mesh position={[0, 0.14 * hs, 0]}>
            <boxGeometry args={[worldW, 0.28 * hs, worldD]} />
            <meshStandardMaterial color="#FBFBF9" roughness={0.25} />
          </mesh>
          {/* Recessed inner water/basin */}
          <mesh position={[0, 0.285 * hs, 0]}>
            <boxGeometry args={[worldW * 0.78, 0.02, worldD * 0.78]} />
            <meshStandardMaterial color="#DCE6EA" roughness={0.2} />
          </mesh>
        </group>
      );
    }

    case 'shower': {
      const alongX = worldW >= worldD;
      return (
        <group position={[cx, 0.02, cz]}>
          {/* Stone shower tray */}
          <mesh position={[0, 0.03 * hs, 0]}>
            <boxGeometry args={[worldW, 0.06 * hs, worldD]} />
            <meshStandardMaterial color="#E2E0DA" roughness={0.5} />
          </mesh>
          {/* Architectural frameless glass screen */}
          <mesh
            position={[
              alongX ? 0 : worldW * 0.45,
              0.42 * hs,
              alongX ? worldD * 0.45 : 0,
            ]}
          >
            <boxGeometry
              args={[
                alongX ? worldW : 0.025,
                0.78 * hs,
                alongX ? 0.025 : worldD,
              ]}
            />
            <meshStandardMaterial
              color="#A5C0CB"
              roughness={0.14}
              metalness={0.2}
              transparent
              opacity={0.42}
            />
          </mesh>
        </group>
      );
    }

    case 'vanity': {
      const alongX = worldW >= worldD;
      return (
        <group position={[cx, 0.02, cz]}>
          {/* Vanity cabinet */}
          <mesh
            position={[
              alongX ? -worldW * 0.18 : 0,
              0.18 * hs,
              alongX ? 0 : -worldD * 0.18,
            ]}
          >
            <boxGeometry
              args={[
                alongX ? worldW * 0.56 : worldW * 0.9,
                0.34 * hs,
                alongX ? worldD * 0.9 : worldD * 0.56,
              ]}
            />
            <meshStandardMaterial color="#E6E1D7" roughness={0.5} />
          </mesh>
          {/* Porcelain basin */}
          <mesh
            position={[
              alongX ? -worldW * 0.18 : 0,
              0.36 * hs,
              alongX ? 0 : -worldD * 0.18,
            ]}
          >
            <boxGeometry
              args={[
                alongX ? worldW * 0.34 : worldW * 0.65,
                0.03,
                alongX ? worldD * 0.65 : worldD * 0.34,
              ]}
            />
            <meshStandardMaterial color="#FFFFFF" roughness={0.22} />
          </mesh>
          {/* Adjacent ceramic WC */}
          <mesh
            position={[
              alongX ? worldW * 0.32 : 0,
              0.13 * hs,
              alongX ? 0 : worldD * 0.32,
            ]}
          >
            <boxGeometry
              args={[
                alongX ? worldW * 0.28 : worldW * 0.62,
                0.24 * hs,
                alongX ? worldD * 0.62 : worldD * 0.28,
              ]}
            />
            <meshStandardMaterial color="#FBFBF9" roughness={0.25} />
          </mesh>
        </group>
      );
    }

    case 'wardrobe':
      return (
        <group position={[cx, 0.02, cz]}>
          <mesh position={[0, 0.36 * hs, 0]}>
            <boxGeometry args={[worldW, 0.72 * hs, worldD]} />
            <meshStandardMaterial color={item.color ?? '#C7B8A1'} roughness={0.72} />
          </mesh>
          <mesh position={[0, 0.725 * hs, 0]}>
            <boxGeometry args={[worldW + 0.01, 0.02, worldD + 0.01]} />
            <meshStandardMaterial color="#8E7B63" roughness={0.75} />
          </mesh>
        </group>
      );

    case 'desk':
      return (
        <group position={[cx, 0.02, cz]}>
          <mesh position={[0, 0.28 * hs, 0]}>
            <boxGeometry args={[worldW, 0.04 * hs, worldD]} />
            <meshStandardMaterial color="#B99C79" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.14 * hs, 0]}>
            <boxGeometry args={[worldW * 0.85, 0.26 * hs, worldD * 0.72]} />
            <meshStandardMaterial color="#4D4842" roughness={0.75} />
          </mesh>
        </group>
      );

    default:
      return null;
  }
}

/**
 * Renders any of IMARK Palace's 14 official furnished 3D apartment plans with exact
 * room layout, stepped silhouette, balconies, wet tile zones, curtains, and furniture.
 */
export function ArchitecturalUnit3D({
  layout,
  targetWidth,
  targetDepth,
  wallHeight = 1.25,
  woodTexture,
  showOuterShell = true,
  highlighted = false,
}: ArchitecturalUnit3DProps) {
  const heightScale = showOuterShell ? 1.0 : 0.64;

  return (
    <group name={`ARCH_UNIT_${layout.key}`}>
      {/* Per-Zone Architectural Floor Slabs & Surface Finishes */}
      {layout.zones.map((zone, idx) => {
        const zw = zone.w * targetWidth;
        const zd = zone.d * targetDepth;
        const zx = (zone.x + zone.w / 2 - 0.5) * targetWidth;
        const zz = (zone.z + zone.d / 2 - 0.5) * targetDepth;
        // Layer specialty zones slightly above base wood floor so there's zero Z-fighting
        const yOffset =
          zone.finish === 'wood'
            ? 0.012
            : zone.finish === 'balcony'
            ? 0.016
            : zone.finish === 'tile'
            ? 0.018
            : 0.02;

        return (
          <group key={idx}>
            {/* Stepped solid architectural floor slab underneath (for single-apartment cutaway silhouette) */}
            {showOuterShell && (
              <mesh position={[zx, -0.14, zz]}>
                <boxGeometry args={[zw + 0.16, 0.28, zd + 0.16]} />
                <meshStandardMaterial color="#E3DDD2" roughness={0.84} />
              </mesh>
            )}

            {/* Room surface finish (oak herringbone wood, porcelain tile, warm timber balcony, or dark closet) */}
            <mesh position={[zx, yOffset, zz]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[zw, zd]} />
              <meshStandardMaterial
                map={zone.finish === 'wood' ? woodTexture : null}
                color={getZoneColor(zone.finish, highlighted)}
                roughness={zone.finish === 'tile' ? 0.55 : 0.84}
                metalness={0.03}
              />
            </mesh>
          </group>
        );
      })}

      {/* Exact Interior Partitions, Window Walls with Sheer Curtains & Glazed Balconies */}
      {layout.walls.map((wall, idx) => (
        <WallSegment3D
          key={idx}
          wall={wall}
          targetWidth={targetWidth}
          targetDepth={targetDepth}
          wallHeight={wallHeight}
          showOuterShell={showOuterShell}
        />
      ))}

      {/* Exact Furnished Interior Pieces Transcribed from Official IMARK Palace 3D Plans */}
      {layout.furniture.map((item, idx) => (
        <FurnitureMesh3D
          key={idx}
          item={item}
          targetWidth={targetWidth}
          targetDepth={targetDepth}
          heightScale={heightScale}
        />
      ))}
    </group>
  );
}
