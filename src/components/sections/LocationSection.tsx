import Image from 'next/image';
import { ExternalLink, MapPin, Navigation } from 'lucide-react';
import {
  MODEL_PIPELINE_CONFIG,
  PROJECT_INFO,
} from '@/config/building.config';
import { Reveal } from '@/components/ui/Reveal';

export function LocationSection() {
  const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    'Жуковын хөшөө, Баянзүрх дүүрэг, Улаанбаатар'
  )}`;

  const landmarks = PROJECT_INFO.location.verifiedNearbyFromSuppliedMaterials;

  return (
    <section
      id="location"
      aria-labelledby="location-heading"
      className="py-20 lg:py-28 bg-white border-t border-[#171A19]/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Header */}
        <Reveal className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs uppercase tracking-[0.26em] text-[#A5854D] font-semibold">
              Байршил &amp; Орчин
            </p>
            <h2
              id="location-heading"
              className="font-heading text-3xl sm:text-4xl font-semibold text-[#171A19] mt-2 tracking-tight"
            >
              {PROJECT_INFO.location.landmarkMn}
            </h2>
            <p className="text-sm sm:text-base text-[#171A19]/75 mt-3 flex items-start gap-2">
              <MapPin
                className="w-4 h-4 text-[#A5854D] shrink-0 mt-1"
                aria-hidden="true"
              />
              <span>{PROJECT_INFO.location.fullAddressMn}.</span>
            </p>
          </div>

          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-3 border border-[#0F332D] text-[#0F332D] font-heading text-xs font-semibold uppercase tracking-wider hover:bg-[#0F332D] hover:text-white transition-colors self-start lg:self-auto"
          >
            <Navigation className="w-4 h-4" aria-hidden="true" />
            <span>Газрын зураг дээр нээх</span>
            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
          </a>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Left Column: Supplied Official Location Reference Photo (Replaced OpenStreetMap Embed) */}
          <Reveal delayMs={80} className="lg:col-span-6 flex flex-col">
            <div className="flex-1 bg-[#F5F5F2] border border-[#171A19]/12 p-3 flex flex-col group">
              <div className="relative flex-1 min-h-[340px] sm:min-h-[440px] w-full overflow-hidden bg-white">
                <Image
                  src={MODEL_PIPELINE_CONFIG.locationAerialImage}
                  alt="IMARK Palace байршлын зураглал — Жуковын талбай болон Шуудан 51 салбарын орчим"
                  fill
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                />
              </div>
            </div>
          </Reveal>

          {/* Right Column: Nearby Landmarks (2-Column Editorial Card Grid) */}
          <Reveal delayMs={160} className="lg:col-span-6 flex flex-col">
            <div className="flex-1 bg-[#F5F5F2] border border-[#171A19]/10 p-5 sm:p-6 flex flex-col">
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#A5854D] font-semibold mb-4">
                Зэргэлдээ цэгүүд
              </p>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 flex-1">
                {landmarks.map((landmark, idx) => {
                  const isLastOdd =
                    landmarks.length % 2 === 1 && idx === landmarks.length - 1;
                  return (
                    <li
                      key={landmark.nameMn}
                      className={`flex items-start gap-3 p-4 bg-white border border-[#171A19]/8 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300 ${
                        isLastOdd ? 'sm:col-span-2' : ''
                      }`}
                    >
                      <span className="w-6 h-6 bg-[#0F332D] text-[#C6A56B] flex items-center justify-center shrink-0 mt-0.5">
                        <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="font-heading text-sm font-semibold text-[#171A19] leading-snug">
                          {landmark.nameMn}
                        </p>
                        <p className="text-xs text-[#171A19]/65 mt-1 leading-relaxed">
                          {landmark.noteMn}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
