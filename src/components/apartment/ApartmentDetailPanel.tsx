'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import Image from 'next/image';
import {
  X,
  Phone,
  ExternalLink,
  AlertTriangle,
  Clock,
  Box,
  Image as ImageIcon,
  Expand,
} from 'lucide-react';
import type { ApartmentInstance } from '@/config/apartments.config';
import { PROJECT_INFO } from '@/config/building.config';
import { formatArea } from '@/lib/format';

const ApartmentCutaway3D = dynamic(
  () => import('@/components/3d/ApartmentCutaway3D'),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-full min-h-[360px] bg-[#F4F2EC] flex items-center justify-center text-xs text-[#171A19]/60">
        360° 3D загвар ачаалж байна...
      </div>
    ),
  }
);

interface ApartmentDetailPanelProps {
  apartment: ApartmentInstance | null;
  onClose: () => void;
}

export function ApartmentDetailPanel({
  apartment,
  onClose,
}: ApartmentDetailPanelProps) {
  const [mediaTab, setMediaTab] = useState<'plan' | '3d'>('plan');
  const [zoomOpen, setZoomOpen] = useState(false);

  // Reset to supplied plan card whenever switching to another apartment
  useEffect(() => {
    setMediaTab('plan');
    setZoomOpen(false);
  }, [apartment?.id]);

  useEffect(() => {
    if (!apartment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (zoomOpen) {
          setZoomOpen(false);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [apartment, onClose, zoomOpen]);

  if (!apartment) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-[100] bg-[#171A19]/55 backdrop-blur-[2px] transition-opacity flex items-end lg:items-center justify-center p-0 lg:p-6"
        onClick={onClose}
      >
        {/* Centered Editorial Modal on Desktop / Bottom Sheet on Mobile (Matching IMG_5467.mp4) */}
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`${apartment.floorNumber}-р давхар, ${apartment.unitLabel} сууцны дэлгэрэнгүй мэдээлэл`}
          onClick={(e) => e.stopPropagation()}
          className="animate-modal-enter relative z-[101] w-full lg:max-w-[1080px] max-h-[90vh] bg-white rounded-t-2xl lg:rounded-none shadow-2xl border border-[#171A19]/12 flex flex-col overflow-hidden"
        >
          {/* Mobile handle */}
          <div className="lg:hidden flex justify-center pt-2.5 pb-1">
            <span className="w-10 h-1 rounded-full bg-[#171A19]/20" />
          </div>

          {/* Editorial Header */}
          <div className="shrink-0 flex items-start justify-between gap-4 px-6 sm:px-8 pt-5 pb-4 border-b border-[#171A19]/10 bg-white">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5854D] font-semibold">
                {apartment.floorGroupLabelMn} &nbsp;|&nbsp; {apartment.floorNumber}-р давхар &nbsp;|&nbsp;{' '}
                <span className="font-mono">{apartment.id}</span>
              </p>
              <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[#171A19] mt-1 tracking-tight">
                Таны шинэ гэр. {apartment.unitLabel} сууц
              </h2>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-2 text-[#171A19]/60 hover:text-[#171A19] hover:bg-[#F5F5F2] transition-colors cursor-pointer"
              aria-label="Хаах"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Two-Column Content Body */}
          <div className="flex-1 min-h-0 overflow-y-auto lg:overflow-hidden grid grid-cols-1 lg:grid-cols-12">
            {/* Left Stage: Official 3D Furnished Plan Image OR Live 360° 3D Cutaway */}
            <div className="lg:col-span-7 bg-[#F4F2EC] p-5 sm:p-6 flex flex-col border-b lg:border-b-0 lg:border-r border-[#171A19]/10 min-h-0">
              {/* Media Mode Tabs matching IMG_5467.mp4 */}
              <div className="flex items-center justify-between gap-3 mb-4">
                <div
                  className="inline-flex bg-white border border-[#171A19]/12 p-1"
                  role="tablist"
                  aria-label="Орон сууцны харагдах горим"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mediaTab === 'plan'}
                    onClick={() => setMediaTab('plan')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      mediaTab === 'plan'
                        ? 'bg-[#0F332D] text-white'
                        : 'text-[#171A19]/75 hover:text-[#171A19]'
                    }`}
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>Албан ёсны план</span>
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mediaTab === '3d'}
                    onClick={() => setMediaTab('3d')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                      mediaTab === '3d'
                        ? 'bg-[#0F332D] text-white'
                        : 'text-[#171A19]/75 hover:text-[#171A19]'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>360° 3D харах</span>
                  </button>
                </div>

                {mediaTab === 'plan' && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#171A19]/12 text-xs font-medium text-[#171A19]/80 hover:border-[#0F332D] hover:text-[#0F332D] transition-colors cursor-pointer"
                  >
                    <Expand className="w-3.5 h-3.5" />
                    <span>Томруулах</span>
                  </button>
                )}
              </div>

              {/* Viewport */}
              <div className="flex-1 bg-white border border-[#171A19]/10 overflow-hidden relative min-h-[320px] sm:min-h-[400px]">
                {mediaTab === 'plan' ? (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="relative w-full h-full min-h-[320px] sm:min-h-[400px] block cursor-zoom-in group"
                    aria-label={`${apartment.unitLabel} сууцны дотоод план зургийг томруулах`}
                  >
                    <Image
                      src={apartment.interiorPlanImage}
                      alt={`IMARK Palace ${apartment.floorGroupLabelMn} ${apartment.unitLabel} сууцны 3D дотоод план`}
                      fill
                      className="object-contain p-3 transition-transform duration-300 group-hover:scale-[1.02]"
                      sizes="(max-width: 1024px) 100vw, 55vw"
                    />
                  </button>
                ) : (
                  <ApartmentCutaway3D apartment={apartment} />
                )}
              </div>
            </div>

            {/* Right Editorial Details Column */}
            <div className="lg:col-span-5 p-6 sm:p-7 flex flex-col justify-between gap-6 lg:overflow-y-auto">
              <div className="space-y-6">
                {/* Large Editorial Numerals (Matches IMG_5467.mp4 right panel) */}
                <div className="grid grid-cols-3 gap-4 pb-5 border-b border-[#171A19]/10">
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-semibold text-[#171A19]">
                      {apartment.rooms}
                    </p>
                    <span className="text-[11px] uppercase tracking-wider text-[#171A19]/55">
                      Өрөөний тоо
                    </span>
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-semibold text-[#171A19]">
                      {apartment.areaSqm}
                    </p>
                    <span className="text-[11px] uppercase tracking-wider text-[#171A19]/55">
                      Нийт талбай (м²)
                    </span>
                  </div>
                  <div>
                    <p className="font-heading text-2xl sm:text-3xl font-semibold text-[#0F332D]">
                      {apartment.floorNumber}F
                    </p>
                    <span className="text-[11px] uppercase tracking-wider text-[#171A19]/55">
                      Давхар
                    </span>
                  </div>
                </div>

                {/* Verification Flag if Discrepancy Exists (Unit I 3-6F) */}
                {apartment.verificationNoteMn && (
                  <div className="flex items-start gap-2.5 p-3.5 bg-[#C6A56B]/14 border border-[#C6A56B]/45 text-xs text-[#171A19] leading-relaxed">
                    <AlertTriangle className="w-4 h-4 text-[#A5854D] shrink-0 mt-0.5" />
                    <p>{apartment.verificationNoteMn}</p>
                  </div>
                )}

                {/* Structured Architectural Summary Rows */}
                <div>
                  <h3 className="text-xs uppercase tracking-[0.2em] text-[#A5854D] font-semibold mb-3">
                    Орон сууцны мэдээлэл
                  </h3>
                  <dl className="divide-y divide-[#171A19]/10 text-sm">
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-[#171A19]/65">Орон сууцны код</dt>
                      <dd className="font-mono font-semibold text-[#171A19]">
                        {apartment.id} ({apartment.unitLabel} сууц)
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-[#171A19]/65">Төлөвлөлтийн бүлэг</dt>
                      <dd className="font-medium text-[#171A19]">
                        {apartment.floorGroupLabelMn}
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-[#171A19]/65">Талбай</dt>
                      <dd className="font-heading font-semibold text-[#171A19]">
                        {formatArea(apartment.areaSqm)}
                      </dd>
                    </div>
                    <div className="py-2.5 flex items-center justify-between gap-4">
                      <dt className="text-[#171A19]/65">Ашиглалтад орох</dt>
                      <dd className="font-medium text-[#171A19]">
                        {PROJECT_INFO.building.handoverTargetMn}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              {/* Action Footer */}
              <div className="space-y-2.5 pt-2 border-t border-[#171A19]/10">
                <a
                  href={PROJECT_INFO.sales.phoneHref}
                  className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-5 bg-[#0F332D] text-white font-heading text-sm font-semibold tracking-wide hover:bg-[#184A42] transition-colors"
                >
                  <Phone className="w-4 h-4 text-[#C6A56B]" />
                  <span>
                    {PROJECT_INFO.sales.ctaLabelMn} — {PROJECT_INFO.sales.phoneDisplay}
                  </span>
                </a>

                <div className="flex items-center justify-between text-xs text-[#171A19]/65">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#A5854D]" />
                    Цагийн хуваарь: {PROJECT_INFO.sales.hoursMn}
                  </span>
                  <a
                    href={PROJECT_INFO.sales.facebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#0F332D] hover:text-[#A5854D] font-medium"
                  >
                    <span>Facebook</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Fullscreen Lightbox for Supplied Interior Plan */}
      {zoomOpen && (
        <div
          className="fixed inset-0 z-[120] bg-[#171A19]/92 flex items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={`${apartment.unitLabel} сууцны дотоод план зураг`}
          onClick={() => setZoomOpen(false)}
        >
          <div
            className="relative w-full max-w-4xl bg-white p-4 sm:p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#171A19]/10">
              <div>
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5854D] font-semibold">
                  {apartment.floorGroupLabelMn} • {apartment.id}
                </p>
                <h3 className="font-heading text-base font-semibold text-[#171A19]">
                  {apartment.unitLabel} сууц — {formatArea(apartment.areaSqm)} ({apartment.rooms} өрөө)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setZoomOpen(false)}
                className="p-2 text-[#171A19]/70 hover:text-[#171A19] hover:bg-[#F5F5F2] cursor-pointer"
                aria-label="Хаах"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="relative w-full aspect-[4/3] bg-white">
              <Image
                src={apartment.interiorPlanImage}
                alt={`IMARK Palace ${apartment.unitLabel} сууцны дотоод 3D төлөвлөлт`}
                fill
                className="object-contain"
                sizes="100vw"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
