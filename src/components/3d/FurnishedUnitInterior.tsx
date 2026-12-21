'use client';

import * as THREE from 'three';

/**
 * Generates warm architectural oak herringbone wood floor texture
 * matching the supplied IMARK Palace 3D furnished apartment cards.
 */
export function createHerringboneWoodTexture(): THREE.CanvasTexture {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.fillStyle = '#D9C8AE';
    ctx.fillRect(0, 0, size, size);

    const plankW = 32;
    const plankH = 12;
    const tones = ['#D7C3A5', '#CEB896', '#DFCFAF', '#C7B08D', '#D3BF9F'];

    for (let y = 0; y < size; y += plankH) {
      const rowIdx = Math.floor(y / plankH);
      const offset = (rowIdx % 2) * (plankW / 2);
      for (let x = -plankW; x < size + plankW; x += plankW) {
        const colIdx = Math.floor((x + offset) / plankW);
        const tone = tones[Math.abs(rowIdx * 7 + colIdx * 13) % tones.length];
        ctx.fillStyle = tone;
        ctx.fillRect(x + offset, y, plankW - 1, plankH - 1);

        ctx.strokeStyle = 'rgba(120, 96, 68, 0.18)';
        ctx.lineWidth = 0.8;
        ctx.strokeRect(x + offset + 0.5, y + 0.5, plankW - 1, plankH - 1);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

interface FurnishedUnitInteriorProps {
  /** Unit footprint width in Three.js units */
  width: number;
  /** Unit footprint depth in Three.js units */
  depth: number;
  /** Verified room count (2, 3, 4, or 5 rooms) */
  rooms: number;
  /** Wall height for interior partitions */
  wallHeight?: number;
  /** Shared wood floor texture */
  woodTexture: THREE.Texture | null;
  /** Whether this unit is hovered or selected */
  highlighted?: boolean;
  /** Scale factor for furniture (1 for floor cutaway, ~1.25 for single apartment closeup) */
  detailScale?: number;
}

/**
 * Architectural 3D furnished apartment cutaway interior matching the warm beige/oak/cream
 * aesthetic of IMARK Palace's supplied 3D interior plans and the reference video:
 * - Warm oak hardwood floor + light stone bathroom & entryway tiles
 * - Interior room partitions matching verified room count (living + 1–4 bedrooms + bath)
 * - Clean architectural furniture: cream sofa, rug, coffee table, dining set, kitchen counter,
 *   beds with pillows, wardrobes, and bathroom vanity/tub.
 */
export function FurnishedUnitInterior({
  width,
  depth,
  rooms,
  wallHeight = 0.68,
  woodTexture,
  highlighted = false,
  detailScale = 1,
}: FurnishedUnitInteriorProps) {
  const innerW = Math.max(width - 0.2, 0.8);
  const innerD = Math.max(depth - 0.2, 0.8);
  const isWide = innerW >= innerD;

  // Work in canonical local orientation where long axis = L, short axis = S
  const L = isWide ? innerW : innerD;
  const S = isWide ? innerD : innerW;
  const rotY = isWide ? 0 : Math.PI / 2;

  const bedroomCount = Math.max(1, Math.min(rooms - 1, 4));
  const partT = 0.065 * detailScale;
  const partH = wallHeight * 0.92;

  // Zone splits along long axis L:
  // Left side (-L/2 .. livingSplit): Living + Dining + Kitchen
  // Right side (livingSplit .. +L/2): Bedrooms + Bathroom
  const livingRatio = bedroomCount >= 3 ? 0.44 : bedroomCount === 2 ? 0.50 : 0.56;
  const splitX = -L / 2 + L * livingRatio;
  const livingW = L * livingRatio;
  const bedZoneW = L - livingW;

  // Bathroom sits in top-left corner of the living/entry zone
  const bathW = Math.min(livingW * 0.42, S * 0.46, 1.35 * detailScale);
  const bathD = Math.min(S * 0.4, 1.15 * detailScale);
  const bathX = -L / 2 + bathW / 2 + 0.04;
  const bathZ = -S / 2 + bathD / 2 + 0.04;

  // Living lounge center (bottom-left)
  const loungeX = -L / 2 + livingW * 0.54;
  const loungeZ = S * 0.16;

  // Kitchen counter along top wall next to bathroom
  const kitW = Math.max(livingW - bathW - 0.18, 0.55);
  const kitX = -L / 2 + bathW + kitW / 2 + 0.1;
  const kitZ = -S / 2 + 0.24 * detailScale;

  // Bedroom layout in right zone
  const bedSlots: Array<{ cx: number; cz: number; bw: number; bd: number }> = [];
  if (bedroomCount === 1) {
    bedSlots.push({
      cx: splitX + bedZoneW / 2,
      cz: 0,
      bw: bedZoneW - 0.12,
      bd: S - 0.12,
    });
  } else if (bedroomCount === 2) {
    const halfD = S / 2;
    bedSlots.push(
      { cx: splitX + bedZoneW / 2, cz: -halfD / 2, bw: bedZoneW - 0.12, bd: halfD - 0.1 },
      { cx: splitX + bedZoneW / 2, cz: halfD / 2, bw: bedZoneW - 0.12, bd: halfD - 0.1 }
    );
  } else if (bedroomCount === 3) {
    const halfW = bedZoneW / 2;
    const halfD = S / 2;
    bedSlots.push(
      { cx: splitX + halfW / 2, cz: -halfD / 2, bw: halfW - 0.1, bd: halfD - 0.1 },
      { cx: splitX + halfW / 2, cz: halfD / 2, bw: halfW - 0.1, bd: halfD - 0.1 },
      { cx: splitX + halfW * 1.5, cz: 0, bw: halfW - 0.1, bd: S - 0.12 }
    );
  } else {
    // 4 bedrooms (5-room unit B on 7-12F)
    const halfW = bedZoneW / 2;
    const halfD = S / 2;
    bedSlots.push(
      { cx: splitX + halfW / 2, cz: -halfD / 2, bw: halfW - 0.1, bd: halfD - 0.1 },
      { cx: splitX + halfW / 2, cz: halfD / 2, bw: halfW - 0.1, bd: halfD - 0.1 },
      { cx: splitX + halfW * 1.5, cz: -halfD / 2, bw: halfW - 0.1, bd: halfD - 0.1 },
      { cx: splitX + halfW * 1.5, cz: halfD / 2, bw: halfW - 0.1, bd: halfD - 0.1 }
    );
  }

  return (
    <group rotation={[0, rotY, 0]}>
      {/* Warm Oak Hardwood Main Floor */}
      <mesh position={[0, 0.015, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[L, S]} />
        <meshStandardMaterial
          map={woodTexture ?? undefined}
          color={highlighted ? '#EDE0C8' : '#DFCFAF'}
          roughness={0.78}
          metalness={0.04}
        />
      </mesh>

      {/* Light Porcelain Tile Floor for Bathroom */}
      <mesh position={[bathX, 0.022, bathZ]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[bathW, bathD]} />
        <meshStandardMaterial color="#E7E9E8" roughness={0.55} metalness={0.06} />
      </mesh>

      {/* Bathroom Partition Walls */}
      <group>
        {/* Right bath wall */}
        <mesh position={[bathX + bathW / 2, partH / 2, bathZ]}>
          <boxGeometry args={[partT, partH, bathD]} />
          <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
        </mesh>
        <mesh position={[bathX + bathW / 2, partH + 0.01, bathZ]}>
          <boxGeometry args={[partT + 0.01, 0.02, bathD + 0.01]} />
          <meshStandardMaterial color="#3A4240" roughness={0.7} />
        </mesh>
        {/* Bottom bath wall (with doorway gap) */}
        <mesh position={[bathX - bathW * 0.14, partH / 2, bathZ + bathD / 2]}>
          <boxGeometry args={[bathW * 0.72, partH, partT]} />
          <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
        </mesh>
        <mesh position={[bathX - bathW * 0.14, partH + 0.01, bathZ + bathD / 2]}>
          <boxGeometry args={[bathW * 0.73, 0.02, partT + 0.01]} />
          <meshStandardMaterial color="#3A4240" roughness={0.7} />
        </mesh>
      </group>

      {/* Bathroom Fixtures (Bathtub + Vanity) */}
      <group position={[bathX, 0.02, bathZ]}>
        <mesh position={[-bathW * 0.22, 0.12 * detailScale, -bathD * 0.1]}>
          <boxGeometry args={[bathW * 0.42, 0.22 * detailScale, bathD * 0.68]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.3} />
        </mesh>
        <mesh position={[bathW * 0.24, 0.14 * detailScale, -bathD * 0.28]}>
          <boxGeometry args={[bathW * 0.32, 0.26 * detailScale, bathD * 0.26]} />
          <meshStandardMaterial color="#D6D9D8" roughness={0.45} />
        </mesh>
      </group>

      {/* Main Partition Wall Separating Living Zone & Bedroom Wing (with corridor opening) */}
      <group>
        <mesh position={[splitX, partH / 2, -S * 0.24]}>
          <boxGeometry args={[partT, partH, S * 0.46]} />
          <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
        </mesh>
        <mesh position={[splitX, partH + 0.01, -S * 0.24]}>
          <boxGeometry args={[partT + 0.01, 0.02, S * 0.47]} />
          <meshStandardMaterial color="#3A4240" roughness={0.7} />
        </mesh>
        <mesh position={[splitX, partH / 2, S * 0.34]}>
          <boxGeometry args={[partT, partH, S * 0.3]} />
          <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
        </mesh>
        <mesh position={[splitX, partH + 0.01, S * 0.34]}>
          <boxGeometry args={[partT + 0.01, 0.02, S * 0.31]} />
          <meshStandardMaterial color="#3A4240" roughness={0.7} />
        </mesh>
      </group>

      {/* Bedroom Sub-Partitions */}
      {bedroomCount >= 2 && (
        <group>
          <mesh position={[splitX + bedZoneW / 2, partH / 2, 0]}>
            <boxGeometry args={[bedZoneW * 0.82, partH, partT]} />
            <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
          </mesh>
          <mesh position={[splitX + bedZoneW / 2, partH + 0.01, 0]}>
            <boxGeometry args={[bedZoneW * 0.83, 0.02, partT + 0.01]} />
            <meshStandardMaterial color="#3A4240" roughness={0.7} />
          </mesh>
        </group>
      )}
      {bedroomCount >= 3 && (
        <group>
          <mesh position={[splitX + bedZoneW / 2, partH / 2, 0]}>
            <boxGeometry args={[partT, partH, S * 0.82]} />
            <meshStandardMaterial color="#F7F5F0" roughness={0.75} />
          </mesh>
          <mesh position={[splitX + bedZoneW / 2, partH + 0.01, 0]}>
            <boxGeometry args={[partT + 0.01, 0.02, S * 0.83]} />
            <meshStandardMaterial color="#3A4240" roughness={0.7} />
          </mesh>
        </group>
      )}

      {/* Living Room Furniture (Area Rug + Cream Sofa + Coffee Table + TV Console) */}
      <group position={[loungeX, 0.02, loungeZ]}>
        {/* Soft Warm Neutral Rug */}
        <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry
            args={[
              Math.min(livingW * 0.62, 1.45 * detailScale),
              Math.min(S * 0.42, 1.15 * detailScale),
            ]}
          />
          <meshStandardMaterial color="#ECE7DE" roughness={0.95} />
        </mesh>
        {/* Cream Modern Sofa */}
        <mesh position={[0, 0.12 * detailScale, Math.min(S * 0.16, 0.42 * detailScale)]}>
          <boxGeometry
            args={[
              Math.min(livingW * 0.54, 1.25 * detailScale),
              0.22 * detailScale,
              0.36 * detailScale,
            ]}
          />
          <meshStandardMaterial color="#F3EFE8" roughness={0.85} />
        </mesh>
        {/* Sofa Backrest */}
        <mesh position={[0, 0.23 * detailScale, Math.min(S * 0.16, 0.42 * detailScale) + 0.14 * detailScale]}>
          <boxGeometry
            args={[
              Math.min(livingW * 0.54, 1.25 * detailScale),
              0.16 * detailScale,
              0.1 * detailScale,
            ]}
          />
          <meshStandardMaterial color="#E6E0D6" roughness={0.85} />
        </mesh>
        {/* Coffee Table */}
        <mesh position={[0, 0.09 * detailScale, 0]}>
          <boxGeometry args={[0.42 * detailScale, 0.14 * detailScale, 0.28 * detailScale]} />
          <meshStandardMaterial color="#4A443C" roughness={0.5} />
        </mesh>
        {/* Dining Table (if living zone has space) */}
        {livingW > 1.7 && (
          <group position={[-livingW * 0.26, 0, -S * 0.04]}>
            <mesh position={[0, 0.18 * detailScale, 0]}>
              <boxGeometry args={[0.44 * detailScale, 0.05 * detailScale, 0.64 * detailScale]} />
              <meshStandardMaterial color="#C8B494" roughness={0.6} />
            </mesh>
          </group>
        )}
      </group>

      {/* Kitchen Countertop & Cabinetry */}
      <group position={[kitX, 0.02, kitZ]}>
        <mesh position={[0, 0.18 * detailScale, 0]}>
          <boxGeometry args={[kitW, 0.34 * detailScale, 0.34 * detailScale]} />
          <meshStandardMaterial color="#4C5250" roughness={0.55} />
        </mesh>
        {/* Light stone countertop surface */}
        <mesh position={[0, 0.36 * detailScale, 0]}>
          <boxGeometry args={[kitW + 0.02, 0.03 * detailScale, 0.36 * detailScale]} />
          <meshStandardMaterial color="#EFECE6" roughness={0.35} />
        </mesh>
      </group>

      {/* Bedrooms Furniture (Beds with Crisp White Linens, Warm Accent Throws & Pillows) */}
      {bedSlots.map((slot, idx) => {
        const bedW = Math.min(slot.bw * 0.58, 0.88 * detailScale);
        const bedD = Math.min(slot.bd * 0.56, 1.05 * detailScale);
        const throwTone = idx % 2 === 0 ? '#9EA99C' : '#C6B394';

        return (
          <group key={idx} position={[slot.cx, 0.02, slot.cz]}>
            {/* Bed frame / mattress */}
            <mesh position={[0, 0.11 * detailScale, 0]}>
              <boxGeometry args={[bedW, 0.2 * detailScale, bedD]} />
              <meshStandardMaterial color="#F7F6F2" roughness={0.85} />
            </mesh>
            {/* Warm folded blanket throw */}
            <mesh position={[0, 0.215 * detailScale, bedD * 0.16]}>
              <boxGeometry args={[bedW + 0.01, 0.04 * detailScale, bedD * 0.55]} />
              <meshStandardMaterial color={throwTone} roughness={0.88} />
            </mesh>
            {/* Headboard */}
            <mesh position={[0, 0.24 * detailScale, -bedD / 2 - 0.03 * detailScale]}>
              <boxGeometry args={[bedW + 0.06, 0.34 * detailScale, 0.06 * detailScale]} />
              <meshStandardMaterial color="#7C7061" roughness={0.75} />
            </mesh>
            {/* Twin pillows */}
            <mesh position={[-bedW * 0.22, 0.23 * detailScale, -bedD * 0.34]}>
              <boxGeometry args={[bedW * 0.36, 0.07 * detailScale, bedD * 0.18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
            <mesh position={[bedW * 0.22, 0.23 * detailScale, -bedD * 0.34]}>
              <boxGeometry args={[bedW * 0.36, 0.07 * detailScale, bedD * 0.18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
            </mesh>
            {/* Built-in Wardrobe Cabinet */}
            {slot.bw > 1.1 && (
              <mesh position={[slot.bw * 0.38, 0.26 * detailScale, 0]}>
                <boxGeometry args={[0.2 * detailScale, 0.5 * detailScale, Math.min(slot.bd * 0.52, 0.9 * detailScale)]} />
                <meshStandardMaterial color="#D8D2C6" roughness={0.68} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}
