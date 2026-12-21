import Image from 'next/image';
import { Car, Shield } from 'lucide-react';
import {
  MODEL_PIPELINE_CONFIG,
  PROJECT_INFO,
} from '@/config/building.config';
import { Reveal } from '@/components/ui/Reveal';

export function ParkingSection() {
  return (
    <section
      id="parking"
      aria-labelledby="parking-heading"
      className="py-20 lg:py-28 bg-[#F5F5F2] border-t border-[#171A19]/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Aerial Parking Render */}
          <Reveal className="lg:col-span-7 order-2 lg:order-1">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-[#171A19] border border-[#171A19]/12 group">
              <Image
                src={MODEL_PIPELINE_CONFIG.aerialImage}
                alt="IMARK Palace гадна зогсоол болон орчны дээрээс авсан зураглал"
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 58vw"
              />
            </div>
            <p className="text-xs text-[#171A19]/60 mt-2.5">
              Төслийн дээрээс авсан зураглал — гадна авто зогсоолын төлөвлөлт болон барилгын орц.
            </p>
          </Reveal>

          {/* Parking Capacity Specifications */}
          <Reveal delayMs={120} className="lg:col-span-5 order-1 lg:order-2 space-y-6">
            <div>
              <p className="text-xs uppercase tracking-[0.26em] text-[#A5854D] font-semibold">
                Авто зогсоол
              </p>
              <h2
                id="parking-heading"
                className="font-heading text-3xl sm:text-4xl font-semibold text-[#171A19] mt-2 tracking-tight"
              >
                Дотор болон гадна зогсоолын шийдэл
              </h2>
              <p className="text-sm sm:text-base text-[#171A19]/70 mt-3 leading-relaxed">
                Оршин суугчид болон үйлчлүүлэгчдийн тав тухыг хангах B1 давхрын дулаан зогсоол болон барилгын гадна ил зогсоолын багтаамжтай.
              </p>
            </div>

            <div className="space-y-4">
              <Reveal
                delayMs={180}
                yOffset={16}
                className="bg-white border border-[#171A19]/10 p-6 flex items-start gap-4 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-[#0F332D] text-[#C6A56B] flex items-center justify-center shrink-0">
                  <Shield className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-xs uppercase tracking-[0.18em] text-[#A5854D] font-semibold">
                    {PROJECT_INFO.parking.indoorLevelMn}
                  </span>
                  <p className="font-heading text-2xl font-bold text-[#171A19] mt-1">
                    {PROJECT_INFO.parking.indoorCapacityMn}
                  </p>
                  <p className="text-xs text-[#171A19]/65 mt-1">
                    Барилгын доорх B1 давхарт байрлах дулаан авто зогсоол.
                  </p>
                </div>
              </Reveal>

              <Reveal
                delayMs={260}
                yOffset={16}
                className="bg-white border border-[#171A19]/10 p-6 flex items-start gap-4 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-[#0F332D] text-[#C6A56B] flex items-center justify-center shrink-0">
                  <Car className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <span className="block text-xs uppercase tracking-[0.18em] text-[#A5854D] font-semibold">
                    {PROJECT_INFO.parking.outdoorLabelMn}
                  </span>
                  <p className="font-heading text-2xl font-bold text-[#171A19] mt-1">
                    {PROJECT_INFO.parking.outdoorCapacityMn}
                  </p>
                  <p className="text-xs text-[#171A19]/65 mt-1">
                    Барилгын гадна талбайд төлөвлөгдсөн ил авто зогсоол.
                  </p>
                </div>
              </Reveal>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
