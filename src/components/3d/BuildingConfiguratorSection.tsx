'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  ArrowLeft,
  Box,
  Building2,
  Car,
  ChevronRight,
  Compass,
  Layers,
  MapPin,
  Recycle,
  Shield,
  Trees,
} from 'lucide-react';
import {
  FLOORS_CONFIG,
  MODEL_PIPELINE_CONFIG,
  PROJECT_INFO,
  type FloorGroupId,
} from '@/config/building.config';
import {
  FLOOR_GROUPS_CONFIG,
  getApartmentById,
  getApartmentsForFloor,
  getFloorGroupById,
  getFloorGroupForFloor,
} from '@/config/apartments.config';
import { ApartmentSelector } from './ApartmentSelector';
import { ApartmentPlanViewer } from '@/components/apartment/ApartmentPlanViewer';
import { ApartmentDetailPanel } from '@/components/apartment/ApartmentDetailPanel';
import { Reveal } from '@/components/ui/Reveal';
import { formatArea } from '@/lib/format';
import {
  EXTERIOR_ZONES,
  type ExteriorZoneId,
  type ViewerCameraRequest,
} from './types';

const BuildingViewer = dynamic(() => import('./BuildingViewer'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-[#F4F2EC] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-48 space-y-3">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#0F332D] font-semibold">
          360° орчин бэлтгэж байна
        </p>
        <div className="h-[2px] w-full bg-[#171A19]/12 overflow-hidden">
          <div className="h-full w-2/3 bg-[#0F332D] animate-pulse" />
        </div>
      </div>
    </div>
  ),
});

export function BuildingConfiguratorSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [shouldMount3D, setShouldMount3D] = useState(false);

  // Stage 01: 'building' (360° Building + Courtyard Site) | Stage 02: 'floor' (360° 3D Cutaway Floor Plan)
  const [stage, setStage] = useState<'building' | 'floor'>('building');
  const [floorSurfaceStyle, setFloorSurfaceStyle] = useState<'furnished' | 'cad'>('furnished');
  const [show2DPanel, setShow2DPanel] = useState(false);

  const [selectedFloor, setSelectedFloor] = useState<number | null>(null);
  const [hoveredFloor, setHoveredFloor] = useState<number | null>(null);
  const [activeExteriorZone, setActiveExteriorZone] =
    useState<ExteriorZoneId>('overview');
  const [activeGroupId, setActiveGroupId] = useState<FloorGroupId>('group-3-6');
  const [selectedApartmentId, setSelectedApartmentId] = useState<string | null>(
    null
  );
  const [hoveredApartmentId, setHoveredApartmentId] = useState<string | null>(
    null
  );
  const [showFloorLabels, setShowFloorLabels] = useState(true);

  const [cameraRequest, setCameraRequest] = useState<ViewerCameraRequest>({
    preset: 'overview',
    floorNumber: null,
    nonce: 0,
  });

  // Lazy-initialize 3D scene as user approaches the configurator
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || shouldMount3D) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setShouldMount3D(true);
          observer.disconnect();
        }
      },
      { rootMargin: '280px 0px' }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [shouldMount3D]);

  const handleReturnToBuilding = useCallback(() => {
    setStage('building');
    setSelectedFloor(null);
    setSelectedApartmentId(null);
    setHoveredApartmentId(null);
    setActiveExteriorZone('overview');
    setCameraRequest((prev) => ({
      preset: 'overview',
      floorNumber: null,
      exteriorZoneId: 'overview',
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleSelectExteriorZone = useCallback((zoneId: ExteriorZoneId) => {
    if (zoneId === 'b1-parking') {
      setShow2DPanel(false);
      setSelectedFloor(-1);
      setSelectedApartmentId(null);
      setHoveredApartmentId(null);
      setActiveExteriorZone('b1-parking');
      setStage('floor');
      setCameraRequest((prev) => ({
        preset: 'overview',
        floorNumber: -1,
        nonce: prev.nonce + 1,
      }));
      return;
    }

    setStage('building');
    setShow2DPanel(false);
    setSelectedFloor(null);
    setActiveExteriorZone(zoneId);
    setCameraRequest((prev) => ({
      preset: zoneId === 'overview' ? 'overview' : 'exterior-zone',
      floorNumber: null,
      exteriorZoneId: zoneId,
      nonce: prev.nonce + 1,
    }));
  }, []);

  const handleSelectFloor = useCallback((floorNumber: number | null) => {
    if (floorNumber === null) {
      handleReturnToBuilding();
      return;
    }

    setSelectedFloor(floorNumber);
    setHoveredApartmentId(null);
    setSelectedApartmentId(null);

    const matchingGroup = getFloorGroupForFloor(floorNumber);
    if (matchingGroup) {
      setActiveGroupId(matchingGroup.id);
    }

    // All levels (B1, 1F, 2F, and 3–12F) smoothly open their aligned 360° 3D cutaway floor plan!
    setStage('floor');
    setShow2DPanel(false);
    setCameraRequest((prev) => ({
      preset: 'overview',
      floorNumber,
      nonce: prev.nonce + 1,
    }));
  }, [handleReturnToBuilding]);

  const handleSelectGroup = useCallback((groupId: FloorGroupId) => {
    setActiveGroupId(groupId);
    const group = getFloorGroupById(groupId);
    if (!group) return;
    const nextFloor = group.floors[0];
    setSelectedFloor(nextFloor);
    setSelectedApartmentId(null);
    setHoveredApartmentId(null);
    if (stage === 'floor') {
      setCameraRequest((prev) => ({
        preset: 'overview',
        floorNumber: nextFloor,
        nonce: prev.nonce + 1,
      }));
    }
  }, [stage]);

  const handleSelectApartment = useCallback((apartmentId: string) => {
    const apt = getApartmentById(apartmentId);
    if (!apt) return;
    setSelectedApartmentId(apartmentId);
    setSelectedFloor(apt.floorNumber);
    setActiveGroupId(apt.floorGroupId);
  }, []);

  const handleResetCamera = useCallback(() => {
    setActiveExteriorZone('overview');
    setCameraRequest((prev) => ({
      preset: 'overview',
      floorNumber: selectedFloor,
      exteriorZoneId: 'overview',
      nonce: prev.nonce + 1,
    }));
  }, [selectedFloor]);

  const handleTopDownCamera = useCallback(() => {
    setCameraRequest((prev) => ({
      preset: 'top-down',
      floorNumber: selectedFloor,
      nonce: prev.nonce + 1,
    }));
  }, [selectedFloor]);

  const activeGroup = useMemo(
    () => getFloorGroupById(activeGroupId)!,
    [activeGroupId]
  );

  const activeResidentialFloor = useMemo(() => {
    if (selectedFloor !== null && selectedFloor >= 3 && selectedFloor <= 12) {
      return selectedFloor;
    }
    return activeGroup.floors[0];
  }, [activeGroup.floors, selectedFloor]);

  const activeDisplayFloor =
    selectedFloor !== null ? selectedFloor : activeResidentialFloor;
  const isLowerFloor =
    activeDisplayFloor === -1 ||
    activeDisplayFloor === 1 ||
    activeDisplayFloor === 2;
  const activeDisplayFloorConfig = useMemo(
    () => FLOORS_CONFIG.find((f) => f.floorNumber === activeDisplayFloor) ?? null,
    [activeDisplayFloor]
  );

  const floorApartments = useMemo(
    () => getApartmentsForFloor(activeResidentialFloor),
    [activeResidentialFloor]
  );

  const selectedApartment = useMemo(
    () =>
      selectedApartmentId ? getApartmentById(selectedApartmentId) ?? null : null,
    [selectedApartmentId]
  );

  const hoveredApartment = useMemo(
    () =>
      hoveredApartmentId ? getApartmentById(hoveredApartmentId) ?? null : null,
    [hoveredApartmentId]
  );

  // Determine what the left floating info card shows
  const previewFloorNum = hoveredFloor ?? selectedFloor;
  const previewFloorConfig = useMemo(
    () =>
      previewFloorNum !== null
        ? FLOORS_CONFIG.find((f) => f.floorNumber === previewFloorNum) ?? null
        : null,
    [previewFloorNum]
  );

  // Right vertical floor ladder order: 12 down to 3, then 2, 1, B1
  const residentialLadderFloors = useMemo(
    () => FLOORS_CONFIG.filter((f) => f.category === 'residential').reverse(),
    []
  );
  const baseLadderFloors = useMemo(
    () => FLOORS_CONFIG.filter((f) => f.category !== 'residential').reverse(),
    []
  );

  return (
    <section
      ref={sectionRef}
      id="configurator"
      aria-labelledby="configurator-heading"
      className="py-16 lg:py-24 bg-[#EFECE5] border-t border-[#171A19]/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* =================================================================
            TOP STEP NAVIGATION BAR (Matches IMG_5467.mp4 01 / 02 / 03 Bar!)
           ================================================================= */}
        <Reveal className="flex flex-wrap items-center justify-between gap-4 mb-5" yOffset={16}>
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="3D сонголтын алхам">
            <button
              type="button"
              role="tab"
              aria-selected={stage === 'building' && !show2DPanel}
              onClick={() => {
                setShow2DPanel(false);
                handleReturnToBuilding();
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-heading font-semibold border transition-colors cursor-pointer ${
                stage === 'building' && !show2DPanel
                  ? 'bg-[#0F332D] text-white border-[#0F332D]'
                  : 'bg-white text-[#171A19]/80 border-[#171A19]/12 hover:border-[#0F332D]'
              }`}
            >
              <Building2 className="w-3.5 h-3.5 text-[#C6A56B]" />
              <span>01. Барилга &amp; Орчин</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={stage === 'floor' && !show2DPanel}
              onClick={() => {
                setShow2DPanel(false);
                setShouldMount3D(true);
                handleSelectFloor(activeDisplayFloor);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-heading font-semibold border transition-colors cursor-pointer ${
                stage === 'floor' && !show2DPanel
                  ? 'bg-[#0F332D] text-white border-[#0F332D]'
                  : 'bg-white text-[#171A19]/80 border-[#171A19]/12 hover:border-[#0F332D]'
              }`}
            >
              <Layers className="w-3.5 h-3.5 text-[#C6A56B]" />
              <span>
                02.{' '}
                {activeDisplayFloor === -1
                  ? 'B1 давхар (3D)'
                  : `${activeDisplayFloor}-р давхар (3D)`}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={Boolean(selectedApartment)}
              onClick={() => {
                if (selectedApartment) return;
                const firstApt = floorApartments[0];
                if (firstApt) handleSelectApartment(firstApt.id);
              }}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-heading font-semibold border transition-colors cursor-pointer ${
                selectedApartment
                  ? 'bg-[#0F332D] text-white border-[#0F332D]'
                  : 'bg-white text-[#171A19]/80 border-[#171A19]/12 hover:border-[#0F332D]'
              }`}
            >
              <Box className="w-3.5 h-3.5 text-[#C6A56B]" />
              <span>
                03. {selectedApartment ? `${selectedApartment.unitLabel} сууц` : 'Орон сууц'}
              </span>
            </button>
          </div>

          {/* Right Quick Toggle: Switch between 360° 3D Studio and Classic 2D Plan */}
          <div className="flex items-center gap-2">
            {stage === 'floor' && !show2DPanel && (
              <button
                type="button"
                onClick={handleReturnToBuilding}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white border border-[#171A19]/15 text-xs font-semibold text-[#171A19] hover:border-[#0F332D] hover:text-[#0F332D] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Бүх барилгыг харах</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShow2DPanel((v) => !v)}
              aria-pressed={show2DPanel}
              className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                show2DPanel
                  ? 'bg-[#C6A56B] text-[#171A19] border-[#A5854D]'
                  : 'bg-white text-[#171A19]/80 border-[#171A19]/15 hover:border-[#0F332D]'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>{show2DPanel ? '360° 3D рүү буцах' : '2D План харах'}</span>
            </button>
          </div>
        </Reveal>

        {/* =================================================================
            MAIN FULL-WIDTH ARCHITECTURAL 360° STUDIO VIEWPORT (IMG_5467.mp4)
           ================================================================= */}
        <Reveal delayMs={100} className="relative w-full h-[560px] sm:h-[650px] lg:h-[720px] bg-[#F4F2EC] border border-[#171A19]/12 overflow-hidden shadow-sm">
          {show2DPanel ? (
            /* Accessible Non-3D 2D Floor Plan Mode */
            <div className="h-full w-full bg-white p-4 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              <div className="lg:col-span-7 max-w-xl mx-auto w-full">
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="font-heading text-lg font-semibold text-[#171A19]">
                    {activeResidentialFloor}-р давхар ({activeGroup.labelMn})
                  </h2>
                  <span className="text-xs text-[#171A19]/60">
                    {activeGroup.unitsPerFloor} айл / давхар
                  </span>
                </div>
                <ApartmentPlanViewer
                  floorGroup={activeGroup}
                  floorNumber={activeResidentialFloor}
                  apartments={floorApartments}
                  selectedApartmentId={selectedApartmentId}
                  hoveredApartmentId={hoveredApartmentId}
                  onSelectApartment={handleSelectApartment}
                  onHoverApartment={setHoveredApartmentId}
                />
              </div>
              <div className="lg:col-span-5">
                <ApartmentSelector
                  floorNumber={activeResidentialFloor}
                  floorGroupLabelMn={activeGroup.labelMn}
                  apartments={floorApartments}
                  selectedApartmentId={selectedApartmentId}
                  hoveredApartmentId={hoveredApartmentId}
                  onSelectApartment={handleSelectApartment}
                  onHoverApartment={setHoveredApartmentId}
                />
              </div>
            </div>
          ) : (
            <>
              {/* 360° WebGL Studio Canvas */}
              {shouldMount3D ? (
                <BuildingViewer
                  stage={stage}
                  floorSurfaceStyle={floorSurfaceStyle}
                  hideHtmlLabels={Boolean(selectedApartment)}
                  selectedFloor={selectedFloor}
                  activeDisplayFloor={activeDisplayFloor}
                  activeFloorGroup={activeGroup}
                  floorApartments={floorApartments}
                  hoveredFloor={hoveredFloor}
                  activeExteriorZone={activeExteriorZone}
                  selectedApartmentId={selectedApartmentId}
                  hoveredApartmentId={hoveredApartmentId}
                  showFloorLabels={showFloorLabels}
                  cameraRequest={cameraRequest}
                  onSelectFloor={handleSelectFloor}
                  onHoverFloor={setHoveredFloor}
                  onSelectExteriorZone={handleSelectExteriorZone}
                  onSelectApartment={handleSelectApartment}
                  onHoverApartment={setHoveredApartmentId}
                  onResetCamera={handleResetCamera}
                  onTopDownCamera={handleTopDownCamera}
                  onToggleLabels={() => setShowFloorLabels((v) => !v)}
                  onToggleFloorSurfaceStyle={() =>
                    setFloorSurfaceStyle((prev) =>
                      prev === 'furnished' ? 'cad' : 'furnished'
                    )
                  }
                  onSwitchTo2DPlan={() => setShow2DPanel(true)}
                />
              ) : (
                <div className="relative h-full w-full flex flex-col items-center justify-center p-6">
                  <Image
                    src={MODEL_PIPELINE_CONFIG.aerialImage}
                    alt="IMARK Palace гадна орчин болон барилгын дээрээс авсан зураглал"
                    fill
                    className="object-cover opacity-35"
                    sizes="100vw"
                  />
                  <button
                    type="button"
                    onClick={() => setShouldMount3D(true)}
                    className="relative z-10 inline-flex items-center gap-2.5 px-6 py-3.5 bg-[#0F332D] text-white border border-[#C6A56B] font-heading text-sm font-semibold hover:bg-[#184A42] transition-colors shadow-lg cursor-pointer"
                  >
                    <Box className="w-4 h-4 text-[#C6A56B]" />
                    <span>360° 3D Барилгыг нээх</span>
                  </button>
                </div>
              )}

              {/* LEFT FLOATING ARCHITECTURAL INFO OVERLAY (Exact layout of IMG_5467.mp4!) */}
              <div className="pointer-events-none absolute top-5 left-5 z-10 max-w-[270px] sm:max-w-[300px]">
                <div className="pointer-events-auto bg-[#F4F2EC]/88 backdrop-blur-sm border border-[#171A19]/10 p-4 sm:p-5 shadow-xs space-y-3">
                  <div>
                    <p className="font-heading text-xs font-bold tracking-[0.22em] text-[#0F332D] uppercase">
                      {PROJECT_INFO.name}
                    </p>
                    <p className="text-[11px] text-[#171A19]/60 mt-0.5 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-[#A5854D] shrink-0" />
                      <span>БЗД, 41-р хороо • Жуковын зүүн талд</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#171A19]/10">
                    {stage === 'floor' ? (
                      isLowerFloor ? (
                        <>
                          <h2
                            id="configurator-heading"
                            className="font-heading text-xl sm:text-2xl font-semibold text-[#171A19]"
                          >
                            {activeDisplayFloor === -1
                              ? 'B1 давхар'
                              : `${activeDisplayFloor}-р давхар`}
                          </h2>
                          <p className="text-xs text-[#171A19]/75 mt-1 leading-relaxed">
                            {activeDisplayFloorConfig?.descriptionMn}.
                          </p>
                        </>
                      ) : (
                        <>
                          <h2
                            id="configurator-heading"
                            className="font-heading text-xl sm:text-2xl font-semibold text-[#171A19]"
                          >
                            {hoveredApartment
                              ? `${hoveredApartment.unitLabel} сууц`
                              : `${activeDisplayFloor}-р давхар`}
                          </h2>
                          <p className="text-xs text-[#171A19]/70 mt-1 leading-relaxed">
                            {hoveredApartment ? (
                              <>
                                <strong>{hoveredApartment.rooms} өрөө</strong> •{' '}
                                <strong>{formatArea(hoveredApartment.areaSqm)}</strong> — дарж дотоод план болон 360° загвар үзэх
                              </>
                            ) : (
                              <>
                                {activeGroup.labelMn} ({activeGroup.unitsPerFloor} айл). 3D план дээрх орон сууцны дугаар дээр дарж сонгоно уу.
                              </>
                            )}
                          </p>
                        </>
                      )
                    ) : (
                      <>
                        <h2
                          id="configurator-heading"
                          className="font-heading text-xl sm:text-2xl font-semibold text-[#171A19]"
                        >
                          {previewFloorConfig
                            ? previewFloorConfig.floorNumber === -1
                              ? 'B1 давхар'
                              : `${previewFloorConfig.floorNumber}-р давхар`
                            : activeExteriorZone !== 'overview'
                            ? EXTERIOR_ZONES.find((z) => z.id === activeExteriorZone)
                                ?.labelMn ?? 'Гадна орчин'
                            : 'Давхраа сонгоорой'}
                        </h2>
                        <p className="text-xs text-[#171A19]/70 mt-1 leading-relaxed">
                          {previewFloorConfig
                            ? `${previewFloorConfig.descriptionMn}.${
                                previewFloorConfig.category === 'residential'
                                  ? ' Дарж 360° давхрын план руу орно уу.'
                                  : ''
                              }`
                            : activeExteriorZone !== 'overview'
                            ? EXTERIOR_ZONES.find((z) => z.id === activeExteriorZone)
                                ?.descriptionMn
                            : 'Гадна орчны цэгүүд эсвэл баруун талын давхар дээр дарж 360° харах боломжтой.'}
                        </p>

                        {/* Interactive Exterior Zone Focus List (Matches last_video (1).mp4!) */}
                        <div className="pt-3 mt-3 border-t border-[#171A19]/10 space-y-1">
                          <p className="text-[10px] uppercase tracking-[0.18em] text-[#A5854D] font-semibold mb-1.5">
                            Гадна талбай &amp; орчин
                          </p>
                          {EXTERIOR_ZONES.map((zone) => {
                            const isActive = activeExteriorZone === zone.id;
                            const Icon =
                              zone.id === 'outdoor-parking'
                                ? Car
                                : zone.id === 'playground'
                                ? Trees
                                : zone.id === 'b1-parking'
                                ? Shield
                                : zone.id === 'waste-station'
                                ? Recycle
                                : Building2;

                            return (
                              <button
                                key={zone.id}
                                type="button"
                                onClick={() => handleSelectExteriorZone(zone.id)}
                                className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 text-left text-[11px] font-medium border transition-all duration-200 cursor-pointer ${
                                  isActive
                                    ? 'bg-[#0F332D] text-white border-[#0F332D] shadow-xs translate-x-0.5'
                                    : 'bg-white/90 text-[#171A19]/80 border-[#171A19]/10 hover:border-[#0F332D] hover:text-[#0F332D] hover:translate-x-0.5'
                                }`}
                              >
                                <span className="inline-flex items-center gap-2 truncate">
                                  <Icon
                                    className={`w-3.5 h-3.5 shrink-0 ${
                                      isActive ? 'text-[#C6A56B]' : 'text-[#A5854D]'
                                    }`}
                                  />
                                  <span className="truncate">{zone.labelMn}</span>
                                </span>
                                <ChevronRight
                                  className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                                    isActive
                                      ? 'text-[#C6A56B] translate-x-0.5'
                                      : 'text-[#171A19]/35'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      </>
                    )}
                  </div>

                  {/* Quick Floor-Group Pills inside the Left Card */}
                  <div className="pt-2 flex flex-wrap gap-1.5">
                    {FLOOR_GROUPS_CONFIG.map((g) => {
                      const isActive = g.id === activeGroupId;
                      return (
                        <button
                          key={g.id}
                          type="button"
                          onClick={() => handleSelectGroup(g.id)}
                          className={`px-2 py-1 text-[10px] font-semibold border transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-[#0F332D] text-white border-[#0F332D]'
                              : 'bg-white text-[#171A19]/75 border-[#171A19]/15 hover:border-[#0F332D]'
                          }`}
                        >
                          {g.shortRangeMn}F
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* TOP-RIGHT COMPASS INDICATOR (Matching IMG_5467.mp4!) */}
              <div className="hidden sm:flex absolute top-5 right-20 z-10 pointer-events-none flex-col items-center">
                <div className="w-11 h-11 rounded-full bg-white/90 border border-[#171A19]/12 flex items-center justify-center shadow-xs">
                  <Compass className="w-5 h-5 text-[#0F332D]" />
                </div>
                <span className="text-[9px] uppercase tracking-[0.2em] text-[#171A19]/55 font-semibold mt-1">
                  Хойд
                </span>
              </div>

              {/* RIGHT VERTICAL FLOOR LADDER (12 -> 03 + 02/01/B1 — Signature UX of IMG_5467.mp4!) */}
              <aside
                aria-label="Давхрын жагсаалт"
                className="absolute top-3 bottom-3 right-3 z-10 w-14 sm:w-16 bg-white/92 backdrop-blur-sm border border-[#171A19]/12 shadow-sm flex flex-col items-center py-2.5 overflow-y-auto"
              >
                <span className="text-[9px] uppercase tracking-[0.18em] text-[#171A19]/55 font-semibold pb-2 mb-1 border-b border-[#171A19]/10 w-full text-center">
                  Давхар
                </span>

                <div className="flex flex-col items-center gap-0.5 w-full px-1.5 flex-1 justify-center">
                  {residentialLadderFloors.map((floor) => {
                    const isSelected =
                      (stage === 'floor' && activeDisplayFloor === floor.floorNumber) ||
                      selectedFloor === floor.floorNumber;
                    const isHovered = hoveredFloor === floor.floorNumber;
                    const padded = String(floor.floorNumber).padStart(2, '0');

                    return (
                      <button
                        key={floor.id}
                        type="button"
                        aria-label={`${floor.floorNumber}-р давхар сонгох`}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectFloor(floor.floorNumber)}
                        onMouseEnter={() => setHoveredFloor(floor.floorNumber)}
                        onMouseLeave={() => setHoveredFloor(null)}
                        className={`w-full py-1.5 text-xs font-heading font-semibold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#0F332D] text-white shadow-xs'
                            : isHovered
                            ? 'bg-[#C6A56B]/30 text-[#0F332D]'
                            : 'text-[#171A19]/70 hover:text-[#0F332D] hover:bg-[#F4F2EC]'
                        }`}
                      >
                        {padded}
                      </button>
                    );
                  })}

                  {/* Divider before Commercial & B1 Parking */}
                  <div className="w-8 h-[1px] bg-[#171A19]/15 my-1" />

                  {baseLadderFloors.map((floor) => {
                    const isSelected = selectedFloor === floor.floorNumber;
                    const isHovered = hoveredFloor === floor.floorNumber;
                    const label =
                      floor.floorNumber === -1
                        ? 'B1'
                        : String(floor.floorNumber).padStart(2, '0');

                    return (
                      <button
                        key={floor.id}
                        type="button"
                        aria-label={floor.labelMn}
                        aria-pressed={isSelected}
                        onClick={() => handleSelectFloor(floor.floorNumber)}
                        onMouseEnter={() => setHoveredFloor(floor.floorNumber)}
                        onMouseLeave={() => setHoveredFloor(null)}
                        className={`w-full py-1 text-[11px] font-heading font-semibold transition-colors cursor-pointer flex items-center justify-center gap-0.5 ${
                          isSelected
                            ? 'bg-[#C6A56B] text-[#171A19]'
                            : isHovered
                            ? 'bg-[#F4F2EC] text-[#0F332D]'
                            : 'text-[#171A19]/50 hover:text-[#0F332D]'
                        }`}
                        title={floor.labelMn}
                      >
                        {floor.category === 'parking' && (
                          <Car className="w-2.5 h-2.5 shrink-0" />
                        )}
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </div>
              </aside>
            </>
          )}
        </Reveal>
      </div>

      {/* Stage 03: Centered Luxury Editorial Apartment Modal with 360° 3D View */}
      <ApartmentDetailPanel
        apartment={selectedApartment}
        onClose={() => setSelectedApartmentId(null)}
      />
    </section>
  );
}
