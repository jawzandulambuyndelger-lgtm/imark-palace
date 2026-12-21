'use client';

import { useEffect, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import gsap from 'gsap';
import { EXTERIOR_ZONES, type ViewerCameraRequest } from './types';

interface CameraControlsProps {
  stage: 'building' | 'floor';
  cameraRequest: ViewerCameraRequest;
  reducedMotion: boolean;
}

const BUILDING_OVERVIEW_POS = { x: -18.5, y: 15.8, z: 20.5 };
const BUILDING_OVERVIEW_TARGET = { x: 0.4, y: 3.6, z: 0.4 };

const BUILDING_TOPDOWN_POS = { x: -9.5, y: 24.5, z: 14.2 };
const BUILDING_TOPDOWN_TARGET = { x: 0.2, y: 1.5, z: 0.6 };

const FLOOR_OVERVIEW_POS = { x: -9.8, y: 13.8, z: 12.2 };
const FLOOR_OVERVIEW_TARGET = { x: 0, y: 0.2, z: 0.3 };

const FLOOR_TOPDOWN_POS = { x: 0.2, y: 18.2, z: 2.2 };
const FLOOR_TOPDOWN_TARGET = { x: 0, y: 0.2, z: 0.2 };

export function CameraControls({
  stage,
  cameraRequest,
  reducedMotion,
}: CameraControlsProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const controls = controlsRef.current;
    if (!controls) return;

    let pos =
      stage === 'floor' ? { ...FLOOR_OVERVIEW_POS } : { ...BUILDING_OVERVIEW_POS };
    let target =
      stage === 'floor'
        ? { ...FLOOR_OVERVIEW_TARGET }
        : { ...BUILDING_OVERVIEW_TARGET };
    let duration = 0.95;

    if (cameraRequest.preset === 'top-down') {
      pos =
        stage === 'floor' ? { ...FLOOR_TOPDOWN_POS } : { ...BUILDING_TOPDOWN_POS };
      target =
        stage === 'floor'
          ? { ...FLOOR_TOPDOWN_TARGET }
          : { ...BUILDING_TOPDOWN_TARGET };
    } else if (
      stage === 'building' &&
      cameraRequest.preset === 'exterior-zone' &&
      cameraRequest.exteriorZoneId
    ) {
      const zone = EXTERIOR_ZONES.find((z) => z.id === cameraRequest.exteriorZoneId);
      if (zone) {
        pos = { ...zone.cameraPos };
        target = { ...zone.cameraTarget };
        duration = 1.15;
      }
    }

    if (reducedMotion) {
      camera.position.set(pos.x, pos.y, pos.z);
      controls.target.set(target.x, target.y, target.z);
      controls.update();
      return;
    }

    gsap.killTweensOf(camera.position);
    gsap.killTweensOf(controls.target);

    gsap.to(camera.position, {
      x: pos.x,
      y: pos.y,
      z: pos.z,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });

    gsap.to(controls.target, {
      x: target.x,
      y: target.y,
      z: target.z,
      duration,
      ease: 'power3.inOut',
      onUpdate: () => controls.update(),
    });
  }, [camera, cameraRequest, reducedMotion, stage]);

  const isZoneFocused =
    stage === 'building' &&
    cameraRequest.preset === 'exterior-zone' &&
    cameraRequest.exteriorZoneId &&
    cameraRequest.exteriorZoneId !== 'overview';

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enableRotate
      enableZoom
      enablePan
      screenSpacePanning={false}
      minDistance={stage === 'floor' ? 7.5 : isZoneFocused ? 5.2 : 11}
      maxDistance={stage === 'floor' ? 28 : 48}
      minPolarAngle={0.14}
      maxPolarAngle={Math.PI / 2 - 0.06}
      rotateSpeed={0.75}
      zoomSpeed={0.85}
      panSpeed={0.65}
    />
  );
}
