import Image from 'next/image';
import { Clock, ExternalLink, MapPin, Phone } from 'lucide-react';
import { PROJECT_INFO } from '@/config/building.config';
import { Reveal } from '@/components/ui/Reveal';

const FOOTER_LINKS = [
  { href: '#overview', label: 'Төслийн мэдээлэл' },
  { href: '#configurator', label: '3D & Орон сууц' },
  { href: '#parking', label: 'Зогсоол' },
  { href: '#location', label: 'Байршил' },
  { href: '#construction', label: 'Барилга' },
  { href: '#contact', label: 'Холбоо барих' },
] as const;

export function Footer() {
  return (
    <footer className="bg-[#0F332D] text-white/80 border-t-2 border-[#C6A56B]/45">
      <Reveal
        className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 py-14"
        yOffset={14}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-10 border-b border-white/12 items-start">
          {/* Brand Logo & Location */}
          <div className="lg:col-span-5 space-y-4">
            <a
              href="#hero"
              className="inline-block"
              aria-label="IMARK Palace нүүр хэсэг рүү очих"
            >
              <Image
                src="/images/brand/imark-palace-logo-light.png"
                alt="IMARK Palace лого"
                width={185}
                height={62}
                className="h-11 w-auto object-contain"
              />
            </a>
            <p className="text-xs sm:text-sm text-white/70 leading-relaxed max-w-md flex items-start gap-2">
              <MapPin
                className="w-4 h-4 text-[#C6A56B] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{PROJECT_INFO.location.fullAddressMn}</span>
            </p>
          </div>

          {/* Quick Section Navigation */}
          <div className="lg:col-span-4">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A56B] font-semibold mb-4">
              Хэсгүүд
            </p>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-xs">
              {FOOTER_LINKS.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-white/75 hover:text-[#C6A56B] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Sales Contact */}
          <div className="lg:col-span-3 space-y-3">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C6A56B] font-semibold mb-4">
              Борлуулалтын алба
            </p>
            <a
              href={PROJECT_INFO.sales.phoneHref}
              className="inline-flex items-center gap-2.5 text-white hover:text-[#C6A56B] transition-colors font-heading text-base font-bold"
            >
              <Phone className="w-4 h-4 text-[#C6A56B]" aria-hidden="true" />
              <span>{PROJECT_INFO.sales.phoneDisplay}</span>
            </a>
            <p className="flex items-center gap-2 text-xs text-white/65">
              <Clock className="w-3.5 h-3.5 text-[#C6A56B]" aria-hidden="true" />
              <span>Цагийн хуваарь: {PROJECT_INFO.sales.hoursMn}</span>
            </p>
            <div className="pt-1">
              <a
                href={PROJECT_INFO.sales.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/8 border border-[#C6A56B]/40 text-xs font-medium text-white hover:bg-[#C6A56B] hover:text-[#171A19] transition-colors"
              >
                <span>Facebook хуудас</span>
                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Architectural Copyright Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-[11px] text-white/55">
          <p>
            © {new Date().getFullYear()} IMARK Palace. Бүх эрх хуулиар хамгаалагдсан.
          </p>
          <p>
            Гүйцэтгэгч:{' '}
            <span className="text-[#C6A56B]/90">
              {PROJECT_INFO.building.contractorMn}
            </span>
          </p>
        </div>
      </Reveal>
    </footer>
  );
}
