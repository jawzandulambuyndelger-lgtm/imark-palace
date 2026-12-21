import Image from 'next/image';
import {
  Building2,
  CalendarClock,
  HardHat,
  Layers,
  MapPin,
  ShieldCheck,
} from 'lucide-react';
import {
  MODEL_PIPELINE_CONFIG,
  PROJECT_INFO,
} from '@/config/building.config';
import { Reveal } from '@/components/ui/Reveal';

const OVERVIEW_FACTS = [
  {
    icon: Building2,
    label: 'Давхрын тоо',
    value: '12 давхар',
    detail: '1–2 давхар үйлчилгээ, 3–12 давхар орон сууц',
  },
  {
    icon: Layers,
    label: 'Нийт орон сууц',
    value: '108 айл',
    detail: '3–6 давхарт 48, 7–9 давхарт 30, 10–12 давхарт 30 айл',
  },
  {
    icon: ShieldCheck,
    label: 'Үндсэн хийц',
    value: 'Бүрэн цутгамал',
    detail: 'Бүрэн цутгамал төмөр бетон хийцтэй',
  },
  {
    icon: CalendarClock,
    label: 'Ашиглалтад орох',
    value: PROJECT_INFO.building.handoverTargetMn,
    detail: 'Төлөвлөгөөт хүлээлгэн өгөх хугацаа',
  },
  {
    icon: HardHat,
    label: 'Гүйцэтгэгч',
    value: PROJECT_INFO.building.contractorMn,
    detail: PROJECT_INFO.building.contractorEn,
  },
  {
    icon: MapPin,
    label: 'Байршил',
    value: 'Баянзүрх, 41-р хороо',
    detail: 'Жуковын хөшөөний зүүн талд, Улаанбаатар хот',
  },
] as const;

export function ProjectOverview() {
  return (
    <section
      id="overview"
      aria-labelledby="overview-heading"
      className="py-20 lg:py-28 bg-white"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Editorial Text Column */}
          <Reveal className="lg:col-span-6 space-y-6">
            <p className="text-xs uppercase tracking-[0.26em] text-[#A5854D] font-semibold">
              Төслийн танилцуулга
            </p>
            <h2
              id="overview-heading"
              className="font-heading text-3xl sm:text-4xl font-semibold text-[#171A19] tracking-tight leading-tight"
            >
              Хотын төвийн ашигтай байрлалд сүндэрлэх 108 айлын орон сууц
            </h2>
            <p className="text-sm sm:text-base text-[#171A19]/72 leading-relaxed">
              <strong>IMARK Palace</strong> нь Улаанбаатар хотын Баянзүрх дүүргийн 41-р хороо, Жуковын хөшөөний зүүн талд хэрэгжиж буй 12 давхар, нийт 108 айлын орон сууц, үйлчилгээний цогцолбор төсөл юм.
            </p>
            <p className="text-sm sm:text-base text-[#171A19]/72 leading-relaxed">
              Барилгын 1–2 давхарт худалдаа, үйлчилгээний талбай, 3–12 давхарт 2–5 өрөөний сонголттой орон сууцнууд төлөвлөгдсөн бөгөөд үндсэн бүтэц нь бүрэн цутгамал төмөр бетон хийцтэй.
            </p>

            {/* Verified Project Facts Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4">
              {OVERVIEW_FACTS.map((item, idx) => {
                const Icon = item.icon;
                return (
                  <Reveal
                    key={item.label}
                    delayMs={idx * 65}
                    yOffset={16}
                    className="p-4 bg-[#F5F5F2] border border-[#171A19]/8 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300"
                  >
                    <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.16em] text-[#A5854D] font-semibold">
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{item.label}</span>
                    </div>
                    <p className="font-heading text-base font-semibold text-[#171A19] mt-1.5">
                      {item.value}
                    </p>
                    <p className="text-xs text-[#171A19]/65 mt-1 leading-relaxed">
                      {item.detail}
                    </p>
                  </Reveal>
                );
              })}
            </div>
          </Reveal>

          {/* Large Architectural Visual Column */}
          <Reveal delayMs={160} className="lg:col-span-6 space-y-4">
            <div className="relative aspect-[16/11] w-full overflow-hidden bg-[#171A19] border border-[#171A19]/10 group">
              <Image
                src={MODEL_PIPELINE_CONFIG.aerialImage}
                alt="IMARK Palace барилга болон гадна орчны дээрээс авсан зураглал"
                fill
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
            </div>

            <div className="grid grid-cols-3 gap-4 border-t border-[#171A19]/10 pt-4">
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#171A19]/55">
                  3–6 давхар
                </p>
                <p className="font-heading text-sm font-semibold text-[#171A19] mt-1">
                  12 айл / давхар
                </p>
                <p className="text-xs text-[#171A19]/60 mt-0.5">49.5 – 88.9 м²</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#171A19]/55">
                  7–9 давхар
                </p>
                <p className="font-heading text-sm font-semibold text-[#171A19] mt-1">
                  10 айл / давхар
                </p>
                <p className="text-xs text-[#171A19]/60 mt-0.5">54.8 – 134.8 м²</p>
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.18em] text-[#171A19]/55">
                  10–12 давхар
                </p>
                <p className="font-heading text-sm font-semibold text-[#171A19] mt-1">
                  10 айл / давхар
                </p>
                <p className="text-xs text-[#171A19]/60 mt-0.5">I-2 төлөвлөлттэй</p>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
