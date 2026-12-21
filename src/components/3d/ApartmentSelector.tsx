'use client';

import { useMemo, useState } from 'react';
import { ArrowUpRight, CheckCircle2, AlertCircle } from 'lucide-react';
import type { ApartmentInstance } from '@/config/apartments.config';
import { formatArea } from '@/lib/format';

interface ApartmentSelectorProps {
  floorNumber: number;
  floorGroupLabelMn: string;
  apartments: ApartmentInstance[];
  selectedApartmentId: string | null;
  hoveredApartmentId: string | null;
  onSelectApartment: (apartmentId: string) => void;
  onHoverApartment: (apartmentId: string | null) => void;
}

export function ApartmentSelector({
  floorNumber,
  floorGroupLabelMn,
  apartments,
  selectedApartmentId,
  hoveredApartmentId,
  onSelectApartment,
  onHoverApartment,
}: ApartmentSelectorProps) {
  const [roomFilter, setRoomFilter] = useState<number | 'all'>('all');

  const availableRoomCounts = useMemo(() => {
    const set = new Set(apartments.map((a) => a.rooms));
    return Array.from(set).sort((a, b) => a - b);
  }, [apartments]);

  // Reset invalid room filter automatically if switching floor groups
  const effectiveFilter =
    roomFilter === 'all' || availableRoomCounts.includes(roomFilter)
      ? roomFilter
      : 'all';

  const filtered = useMemo(() => {
    if (effectiveFilter === 'all') return apartments;
    return apartments.filter((a) => a.rooms === effectiveFilter);
  }, [apartments, effectiveFilter]);

  return (
    <div className="bg-white border border-[#171A19]/10 p-5 flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[#171A19]/10">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5854D] font-semibold">
            Орон сууцны жагсаалт
          </p>
          <h3 className="text-base font-heading font-semibold text-[#171A19] mt-0.5">
            {floorNumber}-р давхар ({floorGroupLabelMn}) — {apartments.length} айл
          </h3>
        </div>

        {/* Room Count Filter */}
        <div
          className="flex flex-wrap items-center gap-1"
          role="group"
          aria-label="Өрөөний тоогоор шүүх"
        >
          <button
            type="button"
            onClick={() => setRoomFilter('all')}
            aria-pressed={effectiveFilter === 'all'}
            className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
              effectiveFilter === 'all'
                ? 'bg-[#0F332D] text-white border-[#0F332D]'
                : 'bg-[#F5F5F2] text-[#171A19]/75 border-transparent hover:border-[#0F332D]/30'
            }`}
          >
            Бүгд
          </button>
          {availableRoomCounts.map((rooms) => (
            <button
              key={rooms}
              type="button"
              onClick={() => setRoomFilter(rooms)}
              aria-pressed={effectiveFilter === rooms}
              className={`px-2.5 py-1 text-xs font-medium border transition-colors cursor-pointer ${
                effectiveFilter === rooms
                  ? 'bg-[#0F332D] text-white border-[#0F332D]'
                  : 'bg-[#F5F5F2] text-[#171A19]/75 border-transparent hover:border-[#0F332D]/30'
              }`}
            >
              {rooms} өрөө
            </button>
          ))}
        </div>
      </div>

      {/* Apartment Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5 mt-4 max-h-[420px] overflow-y-auto pr-1">
        {filtered.map((apt) => {
          const isSelected = selectedApartmentId === apt.id;
          const isHovered = hoveredApartmentId === apt.id;

          return (
            <button
              key={apt.id}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectApartment(apt.id)}
              onMouseEnter={() => onHoverApartment(apt.id)}
              onMouseLeave={() => onHoverApartment(null)}
              onFocus={() => onHoverApartment(apt.id)}
              onBlur={() => onHoverApartment(null)}
              className={`group relative text-left p-3 border transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#0F332D] text-white border-[#0F332D] shadow-xs'
                  : isHovered
                  ? 'bg-[#F5F5F2] text-[#171A19] border-[#C6A56B]'
                  : 'bg-white text-[#171A19] border-[#171A19]/12 hover:border-[#0F332D]/50'
              }`}
            >
              {/* Left color-coded accent edge */}
              <span
                className="absolute left-0 top-0 bottom-0 w-1"
                style={{ backgroundColor: isSelected ? '#C6A56B' : apt.accentHex }}
                aria-hidden="true"
              />

              <div className="flex items-start justify-between gap-2 pl-1.5">
                <div>
                  <span className="inline-flex items-center gap-1 font-heading text-sm font-bold">
                    {apt.unitLabel} сууц
                    {isSelected && (
                      <CheckCircle2
                        className="w-3.5 h-3.5 text-[#C6A56B]"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                  <span
                    className={`block text-[11px] font-mono mt-0.5 ${
                      isSelected ? 'text-white/65' : 'text-[#171A19]/45'
                    }`}
                  >
                    {apt.id}
                  </span>
                </div>
                <ArrowUpRight
                  className={`w-4 h-4 shrink-0 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 ${
                    isSelected ? 'text-[#C6A56B]' : 'text-[#171A19]/40'
                  }`}
                  aria-hidden="true"
                />
              </div>

              <div className="mt-2.5 pl-1.5 flex items-baseline justify-between gap-2">
                <span className="font-heading text-sm font-semibold">
                  {formatArea(apt.areaSqm)}
                </span>
                <span
                  className={`text-xs ${
                    isSelected ? 'text-white/80' : 'text-[#171A19]/65'
                  }`}
                >
                  {apt.rooms} өрөө
                </span>
              </div>

              {apt.verificationNoteMn && (
                <div
                  className={`mt-1.5 pl-1.5 flex items-center gap-1 text-[10px] ${
                    isSelected ? 'text-[#C6A56B]' : 'text-[#A5854D]'
                  }`}
                >
                  <AlertCircle className="w-3 h-3 shrink-0" aria-hidden="true" />
                  <span>Талбай тодруулах</span>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
