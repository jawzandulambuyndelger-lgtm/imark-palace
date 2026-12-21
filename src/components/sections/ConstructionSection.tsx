import { Building2, CalendarCheck2, HardHat, Layers } from 'lucide-react';
import { PROJECT_INFO } from '@/config/building.config';
import { Reveal } from '@/components/ui/Reveal';

const CONSTRUCTION_ITEMS = [
  {
    icon: HardHat,
    label: 'Барилга гүйцэтгэгч',
    value: PROJECT_INFO.building.contractorMn,
    sub: PROJECT_INFO.building.contractorEn,
  },
  {
    icon: Building2,
    label: 'Үндсэн бүтэц, хийц',
    value: PROJECT_INFO.building.structureMn,
    sub: '12 давхар орон сууц, үйлчилгээний барилга',
  },
  {
    icon: Layers,
    label: 'Давхрын зохион байгуулалт',
    value: '1–2 үйлчилгээ • 3–12 орон сууц',
    sub: 'Нийт 108 айл + B1 давхрын дулаан зогсоол',
  },
  {
    icon: CalendarCheck2,
    label: 'Ашиглалтад орох хугацаа',
    value: PROJECT_INFO.building.handoverTargetMn,
    sub: 'Төлөвлөгөөт хүлээлгэн өгөх хугацаа',
  },
] as const;

export function ConstructionSection() {
  return (
    <section
      id="construction"
      aria-labelledby="construction-heading"
      className="py-20 lg:py-28 bg-[#0F332D] text-white"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <Reveal className="max-w-2xl mb-12">
          <p className="text-xs uppercase tracking-[0.26em] text-[#C6A56B] font-semibold">
            Барилгын мэдээлэл
          </p>
          <h2
            id="construction-heading"
            className="font-heading text-3xl sm:text-4xl font-semibold text-white mt-2 tracking-tight"
          >
            Бүрэн цутгамал хийц &amp; гүйцэтгэлийн мэдээлэл
          </h2>
          <p className="text-sm sm:text-base text-white/75 mt-3 leading-relaxed">
            IMARK Palace төслийн барилга угсралтын ажлыг Монкор Констракшн ХХК гүйцэтгэж байгаа бөгөөд 2027 оны IV улиралд ашиглалтад оруулахаар төлөвлөсөн.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {CONSTRUCTION_ITEMS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal
                key={item.label}
                delayMs={idx * 90}
                yOffset={20}
                className="p-6 bg-white/5 border border-white/12 flex flex-col justify-between hover:bg-white/9 hover:border-[#C6A56B]/45 hover:-translate-y-1 transition-all duration-300"
              >
                <div>
                  <div className="w-10 h-10 bg-[#C6A56B]/15 border border-[#C6A56B]/35 text-[#C6A56B] flex items-center justify-center">
                    <Icon className="w-5 h-5" aria-hidden="true" />
                  </div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#C6A56B] font-semibold mt-5">
                    {item.label}
                  </p>
                  <h3 className="font-heading text-lg font-semibold text-white mt-1.5 leading-snug">
                    {item.value}
                  </h3>
                </div>
                <p className="text-xs text-white/65 mt-4 pt-3 border-t border-white/10 leading-relaxed">
                  {item.sub}
                </p>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
