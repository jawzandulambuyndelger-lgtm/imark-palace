'use client';

import { Check, Layers, Building2, Car } from 'lucide-react';
import {
  FLOORS_CONFIG,
  type FloorGroupId,
} from '@/config/building.config';
import { FLOOR_GROUPS_CONFIG } from '@/config/apartments.config';

interface FloorSelectorProps {
  selectedFloor: number | null;
  activeGroupId: FloorGroupId;
  onSelectFloor: (floorNumber: number | null) => void;
  onSelectGroup: (groupId: FloorGroupId) => void;
}

export function FloorSelector({
  selectedFloor,
  activeGroupId,
  onSelectFloor,
  onSelectGroup,
}: FloorSelectorProps) {
  const activeGroup =
    FLOOR_GROUPS_CONFIG.find((g) => g.id === activeGroupId) ??
    FLOOR_GROUPS_CONFIG[0];

  const nonResidentialFloors = FLOORS_CONFIG.filter(
    (f) => f.category !== 'residential'
  ).reverse(); // 2, 1, B1

  return (
    <div className="bg-white border border-[#171A19]/10 p-5 space-y-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5854D] font-semibold">
            Давхрын сонголт
          </p>
          <h3 className="text-lg font-heading font-semibold text-[#171A19] mt-0.5">
            {selectedFloor === null
              ? 'Бүх барилга (12 давхар)'
              : selectedFloor === -1
              ? 'B1 давхар — Дулаан зогсоол'
              : `${selectedFloor}-р давхар`}
          </h3>
        </div>

        {selectedFloor !== null && (
          <button
            type="button"
            onClick={() => onSelectFloor(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#0F332D] text-white hover:bg-[#184A42] transition-colors shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#C6A56B]" />
            Бүх барилгыг харах
          </button>
        )}
      </div>

      {/* Floor Group Tabs (3–6, 7–9, 10–12) */}
      <div>
        <span className="block text-[11px] uppercase tracking-[0.16em] text-[#171A19]/55 mb-2 font-medium">
          Орон сууцны бүлэг (3–12 давхар)
        </span>
        <div
          className="grid grid-cols-3 gap-1.5"
          role="tablist"
          aria-label="Давхрын бүлгийн сонголт"
        >
          {FLOOR_GROUPS_CONFIG.map((group) => {
            const isActive = group.id === activeGroupId;
            return (
              <button
                key={group.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectGroup(group.id)}
                className={`relative px-2.5 py-2.5 text-left border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[#0F332D] text-white border-[#0F332D]'
                    : 'bg-[#F5F5F2] text-[#171A19] border-transparent hover:border-[#0F332D]/30'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-0 bottom-0 w-1 bg-[#C6A56B]"
                    aria-hidden="true"
                  />
                )}
                <span className="block font-heading text-xs font-semibold">
                  {group.labelMn}
                </span>
                <span
                  className={`block text-[11px] mt-0.5 ${
                    isActive ? 'text-white/75' : 'text-[#171A19]/60'
                  }`}
                >
                  {group.unitsPerFloor} айл / давхар
                </span>
              </button>
            );
          })}
        </div>
        <p className="text-xs text-[#171A19]/65 mt-2 leading-relaxed">
          {activeGroup.descriptionMn}
        </p>
      </div>

      {/* Individual Floors inside Active Group */}
      <div>
        <span className="block text-[11px] uppercase tracking-[0.16em] text-[#171A19]/55 mb-2 font-medium">
          Давхар сонгож 3D загвараас салгах
        </span>
        <div className="grid grid-cols-4 gap-2" role="group" aria-label="Орон сууцны давхар сонгох">
          {activeGroup.floors.map((floorNum) => {
            const isSelected = selectedFloor === floorNum;
            return (
              <button
                key={floorNum}
                type="button"
                aria-pressed={isSelected}
                aria-label={`${floorNum}-р давхар сонгох`}
                onClick={() => onSelectFloor(floorNum)}
                className={`flex items-center justify-center gap-1.5 py-2.5 px-2 border text-sm font-heading font-semibold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[#C6A56B] text-[#171A19] border-[#A5854D] shadow-xs'
                    : 'bg-white text-[#171A19] border-[#171A19]/15 hover:border-[#0F332D] hover:bg-[#F5F5F2]'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                <span>{floorNum}F</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Commercial (1–2) & Parking (B1) inspection controls */}
      <div className="pt-3 border-t border-[#171A19]/10">
        <span className="block text-[11px] uppercase tracking-[0.16em] text-[#171A19]/55 mb-2 font-medium">
          Үйлчилгээ болон зогсоолын давхар
        </span>
        <div className="grid grid-cols-3 gap-2">
          {nonResidentialFloors.map((floor) => {
            const isSelected = selectedFloor === floor.floorNumber;
            return (
              <button
                key={floor.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectFloor(floor.floorNumber)}
                className={`flex items-center justify-center gap-1.5 py-2 px-2 border text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F332D] text-white border-[#0F332D]'
                    : 'bg-[#F5F5F2] text-[#171A19]/80 border-[#171A19]/10 hover:border-[#0F332D]/40'
                }`}
              >
                {floor.category === 'parking' ? (
                  <Car className="w-3.5 h-3.5 shrink-0 text-[#C6A56B]" aria-hidden="true" />
                ) : (
                  <Building2 className="w-3.5 h-3.5 shrink-0 text-[#C6A56B]" aria-hidden="true" />
                )}
                <span>
                  {floor.floorNumber === -1 ? 'B1' : `${floor.floorNumber} давхар`}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
