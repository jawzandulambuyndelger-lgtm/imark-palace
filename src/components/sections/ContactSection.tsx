import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { PROJECT_INFO } from '@/config/building.config';
import { Reveal } from '@/components/ui/Reveal';

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 lg:py-28 bg-[#F5F5F2] border-t border-[#171A19]/10"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        <Reveal className="bg-white border border-[#171A19]/12 p-8 sm:p-12 lg:p-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs uppercase tracking-[0.26em] text-[#A5854D] font-semibold">
                Холбоо барих
              </p>
              <h2
                id="contact-heading"
                className="font-heading text-3xl sm:text-4xl font-semibold text-[#171A19] tracking-tight"
              >
                Борлуулалтын албатай холбогдох
              </h2>
              <p className="text-sm sm:text-base text-[#171A19]/72 leading-relaxed">
                Орон сууцны бодит үлдэгдэл, төлбөрийн нөхцөл, давхар тус бүрийн нарийвчилсан үнийн санал болон гэрээний мэдээллийг борлуулалтын албанаас шууд авна уу.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 pt-2">
                <a
                  href={PROJECT_INFO.sales.phoneHref}
                  className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#0F332D] text-white font-heading text-sm font-semibold hover:bg-[#184A42] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <Phone className="w-4 h-4 text-[#C6A56B]" aria-hidden="true" />
                  <span>Залгах: {PROJECT_INFO.sales.phoneDisplay}</span>
                </a>

                <a
                  href={PROJECT_INFO.sales.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-4 border border-[#171A19]/20 text-[#171A19] font-heading text-sm font-semibold hover:border-[#0F332D] hover:text-[#0F332D] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <span>Facebook хуудас</span>
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Reveal
                delayMs={100}
                yOffset={14}
                className="p-6 bg-[#F5F5F2] border border-[#171A19]/8 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300"
              >
                <Phone className="w-5 h-5 text-[#0F332D]" aria-hidden="true" />
                <span className="block text-[11px] uppercase tracking-[0.18em] text-[#A5854D] font-semibold mt-4">
                  Борлуулалтын утас
                </span>
                <a
                  href={PROJECT_INFO.sales.phoneHref}
                  className="block font-heading text-2xl font-bold text-[#171A19] hover:text-[#0F332D] mt-1 transition-colors"
                >
                  {PROJECT_INFO.sales.phoneDisplay}
                </a>
              </Reveal>

              <Reveal
                delayMs={180}
                yOffset={14}
                className="p-6 bg-[#F5F5F2] border border-[#171A19]/8 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300"
              >
                <Clock className="w-5 h-5 text-[#0F332D]" aria-hidden="true" />
                <span className="block text-[11px] uppercase tracking-[0.18em] text-[#A5854D] font-semibold mt-4">
                  Ажиллах цагийн хуваарь
                </span>
                <p className="font-heading text-2xl font-bold text-[#171A19] mt-1">
                  {PROJECT_INFO.sales.hoursMn}
                </p>
              </Reveal>

              <Reveal
                delayMs={240}
                yOffset={14}
                className="p-6 bg-[#F5F5F2] border border-[#171A19]/8 sm:col-span-2 hover:border-[#C6A56B]/60 hover:-translate-y-0.5 transition-all duration-300"
              >
                <MapPin className="w-5 h-5 text-[#0F332D]" aria-hidden="true" />
                <span className="block text-[11px] uppercase tracking-[0.18em] text-[#A5854D] font-semibold mt-4">
                  Төслийн байршил
                </span>
                <p className="font-heading text-base font-semibold text-[#171A19] mt-1">
                  {PROJECT_INFO.location.fullAddressMn}
                </p>
              </Reveal>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
