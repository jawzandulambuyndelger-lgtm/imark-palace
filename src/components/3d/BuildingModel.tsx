'use client';

import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import type { ThreeEvent } from '@react-three/fiber';
import type { GLTF } from 'three/examples/jsm/loaders/GLTFLoader.js';
import gsap from 'gsap';
import { FLOORS_CONFIG } from '@/config/building.config';
import { ALL_APARTMENTS } from '@/config/apartments.config';
import { TemporaryBlockoutModel } from './TemporaryBlockoutModel';
import type { BuildingSceneProps, ModelSourceMode } from './types';

interface GlbBuildingAdapterProps extends BuildingSceneProps {
  gltf: GLTF;
}

/**
 * Adapter for the final Blender-authored GLB (/models/imark-palace.glb).
 * Preserves original positions, binds FLOOR_XX separation & opacity fading,
 * and maps UNIT_XX_Y mesh clicks directly to ApartmentInstance IDs.
 */
function GlbBuildingAdapter({
  gltf,
  selectedFloor,
  selectedApartmentId,
  hoveredApartmentId,
  reducedMotion,
  onSelectFloor,
  onHoverFloor,
  onSelectApartment,
  onHoverApartment,
}: GlbBuildingAdapterProps) {
  const rootRef = useRef<THREE.Group>(null);
  const originalPositions = useRef<Map<string, THREE.Vector3>>(new Map());
  const originalMaterials = useRef<
    Map<string, { color: THREE.Color; emissive?: THREE.Color; opacity: number; transparent: boolean }>
  >(new Map());

  // Clone scene safely so materials can be faded per floor/unit without mutating cached GLTF
  const sceneClone = useMemo(() => {
    const clone = gltf.scene.clone(true);
    clone.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (Array.isArray(child.material)) {
          child.material = child.material.map((m) => m.clone());
        } else if (child.material) {
          child.material = child.material.clone();
        }
      }
    });
    return clone;
  }, [gltf]);

  // Capture initial transforms & base material states once
  useEffect(() => {
    originalPositions.current.clear();
    originalMaterials.current.clear();

    FLOORS_CONFIG.forEach((floor) => {
      const node = sceneClone.getObjectByName(floor.objectName);
      if (node) {
        originalPositions.current.set(floor.objectName, node.position.clone());
      }
    });

    sceneClone.traverse((child) => {
      if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
        originalMaterials.current.set(child.uuid, {
          color: child.material.color.clone(),
          emissive: child.material.emissive.clone(),
          opacity: child.material.opacity,
          transparent: child.material.transparent,
        });
      }
    });
  }, [sceneClone]);

  // Animate floor separation and opacity fading when selectedFloor changes
  useEffect(() => {
    const hasSelection = selectedFloor !== null;

    FLOORS_CONFIG.forEach((floor) => {
      const floorNode = sceneClone.getObjectByName(floor.objectName);
      if (!floorNode) return;

      const basePos = originalPositions.current.get(floor.objectName) ?? new THREE.Vector3();
      const isSelected = selectedFloor === floor.floorNumber;
      const isFaded = hasSelection && !isSelected;

      const targetX = isSelected ? basePos.x + 3.2 : basePos.x;
      const targetZ = isSelected ? basePos.z + 2.6 : basePos.z;
      const targetY =
        isSelected
          ? basePos.y + 0.16
          : hasSelection && selectedFloor !== null && floor.floorNumber > selectedFloor
          ? basePos.y + 0.42
          : basePos.y;

      if (reducedMotion) {
        floorNode.position.set(targetX, targetY, targetZ);
      } else {
        gsap.killTweensOf(floorNode.position);
        gsap.to(floorNode.position, {
          x: targetX,
          y: targetY,
          z: targetZ,
          duration: 0.72,
          ease: 'power3.out',
        });
      }

      floorNode.traverse((child) => {
        if (child instanceof THREE.Mesh && child.material instanceof THREE.MeshStandardMaterial) {
          const orig = originalMaterials.current.get(child.uuid);
          const aptMatch = ALL_APARTMENTS.find((a) => a.objectName === child.name);
          const isAptSelected = aptMatch && aptMatch.id === selectedApartmentId;
          const isAptHovered = aptMatch && aptMatch.id === hoveredApartmentId;

          child.material.transparent = isFaded || Boolean(orig?.transparent);
          child.material.opacity = isFaded ? 0.16 : orig?.opacity ?? 1;
          child.material.depthWrite = !isFaded;

          if (isAptSelected) {
            child.material.emissive.set('#C6A56B');
            child.material.emissiveIntensity = 0.35;
          } else if (isAptHovered) {
            child.material.emissive.set('#C6A56B');
            child.material.emissiveIntensity = 0.18;
          } else if (orig?.emissive) {
            child.material.emissive.copy(orig.emissive);
            child.material.emissiveIntensity = 0;
          }
          child.material.needsUpdate = true;
        }
      });
    });
  }, [hoveredApartmentId, reducedMotion, sceneClone, selectedApartmentId, selectedFloor]);

  const findFloorAndApartment = (obj: THREE.Object3D | null) => {
    let curr: THREE.Object3D | null = obj;
    let foundFloor: number | null = null;
    let foundAptId: string | null = null;

    while (curr) {
      if (!foundAptId) {
        const apt = ALL_APARTMENTS.find((a) => a.objectName === curr?.name);
        if (apt) {
          foundAptId = apt.id;
          foundFloor = apt.floorNumber;
        }
      }
      if (foundFloor === null) {
        const fl = FLOORS_CONFIG.find((f) => f.objectName === curr?.name);
        if (fl) foundFloor = fl.floorNumber;
      }
      curr = curr.parent;
    }

    return { foundFloor, foundAptId };
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    const { foundFloor, foundAptId } = findFloorAndApartment(e.object);
    if (foundFloor !== null) {
      if (selectedFloor === foundFloor && foundAptId) {
        onSelectApartment(foundAptId);
      } else {
        onSelectFloor(foundFloor);
      }
    }
  };

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    const { foundFloor, foundAptId } = findFloorAndApartment(e.object);
    if (foundFloor !== null) {
      onHoverFloor(foundFloor);
      document.body.style.cursor = 'pointer';
    }
    if (foundAptId && selectedFloor === foundFloor) {
      onHoverApartment(foundAptId);
    }
  };

  const handlePointerOut = () => {
    onHoverFloor(null);
    onHoverApartment(null);
    document.body.style.cursor = 'auto';
  };

  return (
    <group ref={rootRef}>
      <primitive
        object={sceneClone}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      />
    </group>
  );
}

interface BuildingModelProps extends BuildingSceneProps {
  mode: ModelSourceMode;
  gltf: GLTF | null;
}

export function BuildingModel({ mode, gltf, ...sceneProps }: BuildingModelProps) {
  if ((mode === 'glb-final' || mode === 'glb-blockout') && gltf) {
    return <GlbBuildingAdapter gltf={gltf} {...sceneProps} />;
  }

  return <TemporaryBlockoutModel {...sceneProps} />;
}
