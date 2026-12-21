'use client';

import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { Compass } from 'lucide-react';
import type { ApartmentInstance } from '@/config/apartments.config';
import {
  APARTMENT_LAYOUTS_3D,
  resolveApartmentArchetype,
} from '@/config/apartmentLayouts3D';
import { createHerringboneWoodTexture } from './FurnishedUnitInterior';
import { ArchitecturalUnit3D } from './ArchitecturalUnit3D';

function ApartmentCutawayMesh({ apartment }: { apartment: ApartmentInstance }) {
  const woodTexture = useMemo(() => createHerringboneWoodTexture(), []);

  useEffect(() => {
    return () => woodTexture.dispose();
  }, [woodTexture]);

  const archetypeKey = resolveApartmentArchetype(
    apartment.floorGroupId,
    apartment.unitLabel
  );
  const layout = APARTMENT_LAYOUTS_3D[archetypeKey];

  const maxDim = 6.6;
  const width = layout.aspect >= 1 ? maxDim : maxDim * layout.aspect;
  const depth = layout.aspect >= 1 ? maxDim / layout.aspect : maxDim;

  return (
    <group position={[0, -0.18, 0]}>
      {/* Exact Official IMARK Palace Architectural 3D Cutaway Layout */}
      <ArchitecturalUnit3D
        layout={layout}
        targetWidth={width}
        targetDepth={depth}
        wallHeight={1.36}
        woodTexture={woodTexture}
        showOuterShell
        highlighted={false}
      />

      {/* Subtle architectural drop-shadow beneath stepped apartment model */}
      <mesh position={[0.14, -0.32, 0.18]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width + 0.55, depth + 0.55]} />
        <meshBasicMaterial color="#D2CBBF" transparent opacity={0.28} />
      </mesh>
    </group>
  );
}

export default function ApartmentCutaway3D({
  apartment,
}: {
  apartment: ApartmentInstance;
}) {
  return (
    <div className="relative w-full h-full min-h-[340px] sm:min-h-[420px] bg-[#F4F2EC] select-none overflow-hidden">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0.8, 7.2, 6.0], fov: 35, near: 0.2, far: 60 }}
        gl={{ antialias: true, powerPreference: 'high-performance' }}
      >
        <color attach="background" args={['#F4F2EC']} />
        <ambientLight intensity={0.85} />
        <hemisphereLight args={['#FFFFFF', '#DCD6C9', 0.68]} />
        <directionalLight position={[7, 14, 8]} intensity={0.96} color="#FFFDF8" />
        <directionalLight position={[-8, 9, -6]} intensity={0.44} color="#E2EAE7" />

        <ApartmentCutawayMesh apartment={apartment} />

        <OrbitControls
          makeDefault
          enableDamping
          dampingFactor={0.07}
          enableRotate
          enableZoom
          enablePan={false}
          minDistance={4.2}
          maxDistance={15}
          minPolarAngle={0.18}
          maxPolarAngle={Math.PI / 2 - 0.1}
        />
      </Canvas>

      <div className="absolute bottom-3 left-3 z-10 pointer-events-none inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/92 border border-[#171A19]/10 text-[11px] text-[#171A19]/75 shadow-xs">
        <Compass className="w-3.5 h-3.5 text-[#A5854D]" />
        <span>Чирж 360° эргүүлэх • Scroll томруулах</span>
      </div>
    </div>
  );
}
