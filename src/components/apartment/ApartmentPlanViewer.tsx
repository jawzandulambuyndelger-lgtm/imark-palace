'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Expand, X, Info } from 'lucide-react';
import type {
  ApartmentInstance,
  FloorGroupConfig,
} from '@/config/apartments.config';
import { formatArea } from '@/lib/format';

interface ApartmentPlanViewerProps {
  floorGroup: FloorGroupConfig;
  floorNumber: number;
  apartments: ApartmentInstance[];
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  onSelectApartment: (apartmentId: string) => void;
  onHoverApartment: (apartmentId: string | null) => void;
}

export function ApartmentPlanViewer({
  floorGroup,
  floorNumber,
  apartments,
  selectedApartmentId,
  hoveredApartmentId,
  onSelectApartment,
  onHoverApartment,
}: ApartmentPlanViewerProps) {
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const hoveredApt = apartments.find((a) => a.id === hoveredApartmentId) ?? null;

  const renderInteractiveSvg = () => (
    <div className="relative w-full aspect-square bg-[#EDEDEB] overflow-hidden border border-[#171A19]/10">
      <Image
        src={floorGroup.floorPlanImage}
        alt={`IMARK Palace ${floorGroup.labelMn} төлөвлөлтийн план зураг`}
        fill
        className="object-contain select-none"
        sizes="(max-width: 1024px) 100vw, 50vw"
      />

      {/* Interactive SVG unit hotspot overlay mapped to exact 0..1000 plan coordinates */}
      <svg
        viewBox="0 0 1000 1000"
        className="absolute inset-0 w-full h-full"
        role="group"
        aria-label={`${floorNumber}-р давхрын орон сууцны төлөвлөлт (${floorGroup.labelMn})`}
      >
        {apartments.map((apt) => {
          const isSelected = selectedApartmentId === apt.id;
          const isHovered = hoveredApartmentId === apt.id;

          return (
            <g
              key={apt.id}
              role="button"
              tabIndex={0}
              aria-label={`${floorNumber}-р давхар, ${apt.unitLabel} сууц, ${formatArea(
                apt.areaSqm
              )}, ${apt.rooms} өрөө`}
              aria-pressed={isSelected}
              className="cursor-pointer outline-none focus-visible:opacity-100"
              onClick={() => onSelectApartment(apt.id)}
              onMouseEnter={() => onHoverApartment(apt.id)}
              onMouseLeave={() => onHoverApartment(null)}
              onFocus={() => onHoverApartment(apt.id)}
              onBlur={() => onHoverApartment(null)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectApartment(apt.id);
                }
              }}
            >
              <polygon
                points={apt.planHotspot.points}
                fill={
                  isSelected
                    ? 'rgba(15, 51, 45, 0.36)'
                    : isHovered
                    ? 'rgba(198, 165, 107, 0.36)'
                    : 'rgba(15, 51, 45, 0.01)'
                }
                stroke={
                  isSelected
                    ? '#0F332D'
                    : isHovered
                    ? '#A5854D'
                    : 'rgba(15, 51, 45, 0.14)'
                }
                strokeWidth={isSelected ? 7 : isHovered ? 5 : 2}
                strokeDasharray={isSelected ? undefined : isHovered ? '10 4' : undefined}
                className="transition-all duration-150"
              />

              {/* Accessible non-color-only indicator pill when selected or hovered */}
              {(isSelected || isHovered) && (
                <g transform={`translate(${apt.planHotspot.labelX}, ${apt.planHotspot.labelY})`}>
                  <rect
                    x={-48}
                    y={-22}
                    width={96}
                    height={44}
                    rx={4}
                    fill={isSelected ? '#0F332D' : '#171A19'}
                    stroke="#C6A56B"
                    strokeWidth={3}
                  />
                  <text
                    x={0}
                    y={-2}
                    textAnchor="middle"
                    fill="#FFFFFF"
                    fontSize={22}
                    fontWeight={700}
                    fontFamily="var(--font-montserrat), sans-serif"
                  >
                    {apt.unitLabel}
                  </text>
                  <text
                    x={0}
                    y={16}
                    textAnchor="middle"
                    fill="#C6A56B"
                    fontSize={13}
                    fontWeight={600}
                    fontFamily="var(--font-inter), sans-serif"
                  >
                    {apt.areaSqm} м²
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Top-right expand plan button */}
      <button
        type="button"
        onClick={() => setLightboxOpen(true)}
        className="absolute top-3 right-3 z-10 inline-flex items-center gap-1.5 px-2.5 py-1.5 bg-white/95 text-[#171A19] border border-[#171A19]/15 text-xs font-medium hover:border-[#0F332D] hover:text-[#0F332D] transition-colors shadow-xs cursor-pointer"
        aria-label="Давхрын планг томруулах"
      >
        <Expand className="w-3.5 h-3.5" />
        <span>Томруулах</span>
      </button>

      {/* Bottom hover quick bar */}
      <div className="absolute bottom-3 left-3 right-3 z-10 pointer-events-none flex items-center justify-between gap-2">
        <div className="bg-[#171A19]/90 text-white px-3 py-1.5 text-xs flex items-center gap-2">
          <Info className="w-3.5 h-3.5 text-[#C6A56B] shrink-0" />
          {hoveredApt ? (
            <span>
              <strong className="text-[#C6A56B]">{hoveredApt.unitLabel} сууц</strong> •{' '}
              {formatArea(hoveredApt.areaSqm)} • {hoveredApt.rooms} өрөө — дарж дэлгэрэнгүй үзэх
            </span>
          ) : (
            <span>План дээрх аль ч орон сууц дээр дарж дэлгэрэнгүй үзнэ үү</span>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {renderInteractiveSvg()}

      {/* Fullscreen Lightbox for Floor Plan Inspection */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#171A19]/90 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${floorGroup.labelMn} давхрын план зураг`}
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className="relative w-full max-w-3xl bg-white p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 pb-3 mb-3 border-b border-[#171A19]/10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5854D] font-semibold">
                  IMARK Palace — Давхрын ерөнхий план
                </p>
                <h4 className="font-heading text-base font-semibold text-[#171A19]">
                  {floorNumber}-р давхар ({floorGroup.labelMn})
                </h4>
              </div>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="p-2 text-[#171A19]/70 hover:text-[#171A19] hover:bg-[#F5F5F2] transition-colors cursor-pointer"
                aria-label="Хаах"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderInteractiveSvg()}
          </div>
        </div>
      )}
    </>
  );
}
