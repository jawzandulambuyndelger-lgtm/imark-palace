'use client';

import React, { Component, useEffect, useState } from 'react';
import Image from 'next/image';
import { Canvas } from '@react-three/fiber';
import {
  Compass,
  Eye,
  EyeOff,
  Layers,
  Maximize2,
  RotateCcw,
  AlertTriangle,
} from 'lucide-react';
import { MODEL_PIPELINE_CONFIG } from '@/config/building.config';
import type {
  ApartmentInstance,
  FloorGroupConfig,
} from '@/config/apartments.config';
import { ImarkSiteAndBuilding } from './ImarkSiteAndBuilding';
import { FloorCutaway3D } from './FloorCutaway3D';
import { LowerFloorCutaway3D } from './LowerFloorCutaway3D';
import { BuildingModel } from './BuildingModel';
import { CameraControls } from './CameraControls';
import { useBuildingModelLoader } from './ModelLoader';
import type { ExteriorZoneId, ViewerCameraRequest } from './types';

function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

interface BuildingViewerProps {
  stage: 'building' | 'floor';
  floorSurfaceStyle: 'furnished' | 'cad';
  hideHtmlLabels: boolean;
  selectedFloor: number | null;
  activeDisplayFloor: number;
  activeFloorGroup: FloorGroupConfig;
  floorApartments: ApartmentInstance[];
  hoveredFloor: number | null;
  activeExteriorZone: ExteriorZoneId;
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  showFloorLabels: boolean;
  cameraRequest: ViewerCameraRequest;
  onSelectFloor: (floorNumber: number | null) => void;
  onHoverFloor: (floorNumber: number | null) => void;
  onSelectExteriorZone: (zoneId: ExteriorZoneId) => void;
  onSelectApartment: (apartmentId: string) => void;
  onHoverApartment: (apartmentId: string | null) => void;
  onResetCamera: () => void;
  onTopDownCamera: () => void;
  onToggleLabels: () => void;
  onToggleFloorSurfaceStyle: () => void;
  onSwitchTo2DPlan?: () => void;
}

function StaticWebGLFallback({
  reasonMn,
  onSwitchTo2DPlan,
}: {
  reasonMn: string;
  onSwitchTo2DPlan?: () => void;
}) {
  return (
    <div className="relative h-full w-full overflow-hidden bg-[#F4F2EC] flex flex-col items-center justify-center">
      <Image
        src={MODEL_PIPELINE_CONFIG.aerialImage}
        alt="IMARK Palace гадна орчин болон барилгын зураглал"
        fill
        className="object-cover opacity-30"
        sizes="(max-width: 1024px) 100vw, 85vw"
      />
      <div className="relative z-10 max-w-md mx-auto px-6 py-6 bg-white/95 border border-[#171A19]/15 text-center shadow-lg">
        <AlertTriangle className="w-7 h-7 text-[#A5854D] mx-auto mb-3" />
        <h3 className="text-[#171A19] font-heading text-base font-semibold mb-2">
          3D харагдац түр боломжгүй байна
        </h3>
        <p className="text-[#171A19]/75 text-sm leading-relaxed mb-4">{reasonMn}</p>
        {onSwitchTo2DPlan && (
          <button
            type="button"
            onClick={onSwitchTo2DPlan}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[#0F332D] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#184A42] transition-colors cursor-pointer"
          >
            <Layers className="w-4 h-4 text-[#C6A56B]" />
            2D давхрын планаар үзэх
          </button>
        )}
      </div>
    </div>
  );
}

export default function BuildingViewer({
  stage,
  floorSurfaceStyle,
  hideHtmlLabels,
  selectedFloor,
  activeDisplayFloor,
  activeFloorGroup,
  floorApartments,
  hoveredFloor,
  activeExteriorZone,
  selectedApartmentId,
  hoveredApartmentId,
  showFloorLabels,
  cameraRequest,
  onSelectFloor,
  onHoverFloor,
  onSelectExteriorZone,
  onSelectApartment,
  onHoverApartment,
  onResetCamera,
  onTopDownCamera,
  onToggleLabels,
  onToggleFloorSurfaceStyle,
  onSwitchTo2DPlan,
}: BuildingViewerProps) {
  const [webglAvailable, setWebglAvailable] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [maxDpr, setMaxDpr] = useState(1.5);

  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const listener = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', listener);

    const isNarrow = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    setMaxDpr(isNarrow || cores <= 4 ? 1.25 : 1.75);

    return () => mq.removeEventListener('change', listener);
  }, []);

  const modelState = useBuildingModelLoader(webglAvailable);

  if (!webglAvailable) {
    return (
      <StaticWebGLFallback
        reasonMn="Таны төхөөрөмж WebGL 3D дүрслэлийг дэмжихгүй байна. Доорх 2D давхрын план болон орон сууцны жагсаалтаас бүрэн сонголт хийх боломжтой."
        onSwitchTo2DPlan={onSwitchTo2DPlan}
      />
    );
  }

  const isLoading = modelState.mode === 'checking' || modelState.progress < 100;
  const isLowerFloor =
    activeDisplayFloor === -1 ||
    activeDisplayFloor === 1 ||
    activeDisplayFloor === 2;
  const hasFinalGlb =
    (modelState.mode === 'glb-final' || modelState.mode === 'glb-blockout') &&
    Boolean(modelState.gltf);

  return (
    <div className="relative h-full w-full bg-[#F4F2EC] select-none overflow-hidden">
      <CanvasErrorBoundary
        fallback={
          <StaticWebGLFallback
            reasonMn="3D орчныг ачаалах үед саатал гарлаа. 2D давхрын планг ашиглан орон сууц сонгоно уу."
            onSwitchTo2DPlan={onSwitchTo2DPlan}
          />
        }
      >
        <Canvas
          dpr={[1, maxDpr]}
          camera={{ position: [-18.5, 15.8, 20.5], fov: 35, near: 0.4, far: 180 }}
          gl={{
            antialias: maxDpr > 1.25,
            powerPreference: 'high-performance',
            alpha: false,
          }}
        >
          {/* Bright Warm Architectural Studio Backdrop (Matching IMG_5467.mp4!) */}
          <color attach="background" args={['#F4F2EC']} />
          <fog attach="fog" args={['#F4F2EC', 42, 95]} />

          {/* Clean Bright Architectural Daylight Lighting */}
          <ambientLight intensity={0.78} />
          <hemisphereLight args={['#FFFFFF', '#D8D2C5', 0.62]} />
          <directionalLight position={[18, 30, 16]} intensity={1.08} color="#FFFDF7" />
          <directionalLight position={[-18, 16, -12]} intensity={0.42} color="#DDE7E3" />

          {stage === 'floor' ? (
            isLowerFloor ? (
              <LowerFloorCutaway3D
                floorNumber={activeDisplayFloor as -1 | 1 | 2}
                hideHtmlLabels={hideHtmlLabels}
              />
            ) : (
              <FloorCutaway3D
                floorNumber={activeDisplayFloor}
                floorGroup={activeFloorGroup}
                apartments={floorApartments}
                selectedApartmentId={selectedApartmentId}
                hoveredApartmentId={hoveredApartmentId}
                surfaceStyle={floorSurfaceStyle}
                hideHtmlLabels={hideHtmlLabels}
                onSelectApartment={onSelectApartment}
                onHoverApartment={onHoverApartment}
              />
            )
          ) : hasFinalGlb ? (
            <BuildingModel
              mode={modelState.mode}
              gltf={modelState.gltf}
              selectedFloor={selectedFloor}
              hoveredFloor={hoveredFloor}
              selectedApartmentId={selectedApartmentId}
              hoveredApartmentId={hoveredApartmentId}
              showFloorLabels={showFloorLabels && !hideHtmlLabels}
              reducedMotion={reducedMotion}
              onSelectFloor={onSelectFloor}
              onHoverFloor={onHoverFloor}
              onSelectApartment={onSelectApartment}
              onHoverApartment={onHoverApartment}
            />
          ) : (
            <ImarkSiteAndBuilding
              selectedFloor={selectedFloor}
              hoveredFloor={hoveredFloor}
              activeExteriorZone={activeExteriorZone}
              showLabels={showFloorLabels && !hideHtmlLabels}
              onSelectFloor={(fn) => onSelectFloor(fn)}
              onHoverFloor={onHoverFloor}
              onSelectExteriorZone={onSelectExteriorZone}
            />
          )}

          <CameraControls
            stage={stage}
            cameraRequest={cameraRequest}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </CanvasErrorBoundary>

      {/* Loading Overlay */}
      {isLoading && (
        <div
          className="absolute inset-0 z-20 bg-[#F4F2EC]/92 flex flex-col items-center justify-center px-6"
          role="status"
          aria-live="polite"
        >
          <div className="w-56 space-y-3 text-center">
            <p className="text-xs uppercase tracking-[0.22em] text-[#0F332D] font-semibold">
              360° Барилга ачаалж байна
            </p>
            <div className="h-[2px] w-full bg-[#171A19]/12 overflow-hidden">
              <div
                className="h-full bg-[#0F332D] transition-all duration-300"
                style={{ width: `${Math.max(15, modelState.progress)}%` }}
              />
            </div>
            <p className="text-[11px] text-[#171A19]/55">{modelState.progress}%</p>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Left Interaction & Model Pipeline Note */}
      <div className="hidden sm:flex absolute bottom-3 left-3 z-10 items-center gap-2.5 px-3 py-1.5 bg-white/90 border border-[#171A19]/10 text-[11px] text-[#171A19]/75 shadow-xs">
        <Compass className="w-3.5 h-3.5 text-[#A5854D] shrink-0" />
        <span>
          {stage === 'building'
            ? '360° чирж эргүүлэх • Давхар дээр дарж 3D план руу орох'
            : isLowerFloor
            ? '360° давхрын 3D план • Чирж эргүүлэх, Scroll томруулах'
            : '360° давхрын 3D план • Орон сууц дээр дарж дэлгэрэнгүй үзэх'}
        </span>
        {!hasFinalGlb && (
          <span className="hidden xl:inline text-[10px] text-[#171A19]/45 border-l border-[#171A19]/15 pl-2">
            Web 3D загвар (GLB: /models/imark-palace.glb бэлэн)
          </span>
        )}
      </div>

      {/* Bottom-Right Camera Toolbar (offset left of right floor ladder on desktop) */}
      <div className="absolute bottom-3 right-3 sm:right-20 z-10 flex items-center gap-1.5">
        {stage === 'floor' && !isLowerFloor && (
          <button
            type="button"
            onClick={onToggleFloorSurfaceStyle}
            className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#0F332D] text-white border border-[#0F332D] text-xs font-medium hover:bg-[#184A42] transition-colors shadow-xs cursor-pointer"
            title="Давхрын 3D тавилга болон ерөнхий план хооронд солих"
          >
            <Layers className="w-3.5 h-3.5 text-[#C6A56B]" />
            <span>
              {floorSurfaceStyle === 'furnished' ? 'Ерөнхий план харах' : '3D Тавилга харах'}
            </span>
          </button>
        )}

        <button
          type="button"
          onClick={onTopDownCamera}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 bg-white/92 text-[#171A19] border border-[#171A19]/12 text-xs font-medium hover:border-[#0F332D] hover:text-[#0F332D] transition-colors shadow-xs cursor-pointer"
          title="Дээрээс харах"
          aria-label="Дээрээс харах"
        >
          <Maximize2 className="w-3.5 h-3.5 text-[#A5854D]" />
          <span className="hidden md:inline">Дээрээс</span>
        </button>

        {stage === 'building' && (
          <button
            type="button"
            onClick={onToggleLabels}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 bg-white/92 text-[#171A19] border border-[#171A19]/12 text-xs font-medium hover:border-[#0F332D] hover:text-[#0F332D] transition-colors shadow-xs cursor-pointer"
            title={showFloorLabels ? 'Шошго нуух' : 'Шошго харуулах'}
            aria-label={showFloorLabels ? 'Шошго нуух' : 'Шошго харуулах'}
            aria-pressed={showFloorLabels}
          >
            {showFloorLabels ? (
              <Eye className="w-3.5 h-3.5 text-[#0F332D]" />
            ) : (
              <EyeOff className="w-3.5 h-3.5 text-[#171A19]/50" />
            )}
            <span className="hidden md:inline">Шошго</span>
          </button>
        )}

        <button
          type="button"
          onClick={onResetCamera}
          className="inline-flex items-center gap-1.5 px-2.5 py-2 bg-white/92 text-[#171A19] border border-[#171A19]/12 text-xs font-medium hover:border-[#0F332D] hover:text-[#0F332D] transition-colors shadow-xs cursor-pointer"
          title="Камер шинэчлэх"
          aria-label="Камер шинэчлэх"
        >
          <RotateCcw className="w-3.5 h-3.5 text-[#A5854D]" />
          <span className="hidden md:inline">Шинэчлэх</span>
        </button>
      </div>
    </div>
  );
}
