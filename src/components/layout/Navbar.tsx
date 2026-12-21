'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { Menu, X } from 'lucide-react';

const NAV_LINKS = [
  { id: 'overview', href: '#overview', label: 'Төслийн мэдээлэл' },
  { id: 'configurator', href: '#configurator', label: '3D & Орон сууц' },
  { id: 'parking', href: '#parking', label: 'Зогсоол' },
  { id: 'location', href: '#location', label: 'Байршил' },
  { id: 'construction', href: '#construction', label: 'Барилга' },
  { id: 'contact', href: '#contact', label: 'Холбоо барих' },
] as const;

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSectionId, setActiveSectionId] = useState<string>('');

  useEffect(() => {
    const updateScrollState = () => {
      const scrollY = window.scrollY;
      setScrolled(scrollY > 36);

      // Determine active section based on scroll position (offset by header + upper viewport)
      const viewportMarker = scrollY + window.innerHeight * 0.32;
      let currentId = '';

      for (const link of NAV_LINKS) {
        const el = document.getElementById(link.id);
        if (!el) continue;
        const top = el.offsetTop;
        if (viewportMarker >= top) {
          currentId = link.id;
        }
      }

      // If near the very bottom of the page, highlight the last section ('contact')
      if (
        window.innerHeight + scrollY >=
        document.documentElement.scrollHeight - 40
      ) {
        currentId = NAV_LINKS[NAV_LINKS.length - 1].id;
      }

      setActiveSectionId(currentId);
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-30 transition-all duration-300 ${
        scrolled || mobileOpen
          ? 'bg-white/95 backdrop-blur-md border-b border-[#171A19]/10 text-[#171A19] shadow-xs'
          : 'bg-[#0F332D]/45 backdrop-blur-[2px] border-b border-white/10 text-white'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-18 flex items-center justify-between gap-6">
        {/* Official IMARK Palace Brand Logo */}
        <a
          href="#hero"
          className="flex items-center group shrink-0"
          aria-label="IMARK Palace нүүр хэсэг рүү очих"
        >
          <Image
            src={
              scrolled || mobileOpen
                ? '/images/brand/imark-palace-logo-dark.png'
                : '/images/brand/imark-palace-logo-light.png'
            }
            alt="IMARK Palace лого"
            width={180}
            height={60}
            priority
            className="h-9 sm:h-11 w-auto object-contain transition-transform duration-300 group-hover:scale-[1.02]"
          />
        </a>

        {/* Desktop Navigation with Active Section Scroll-Spy Highlight */}
        <nav
          className="hidden xl:flex items-center gap-7"
          aria-label="Үндсэн цэс"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSectionId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                aria-current={isActive ? 'page' : undefined}
                className={`relative py-2 text-xs tracking-wider uppercase transition-all duration-300 ${
                  isActive
                    ? scrolled
                      ? 'text-[#0F332D] font-bold'
                      : 'text-[#C6A56B] font-bold'
                    : scrolled
                    ? 'text-[#171A19]/70 font-medium hover:text-[#0F332D]'
                    : 'text-white/80 font-medium hover:text-[#C6A56B]'
                }`}
              >
                {link.label}
                <span
                  aria-hidden="true"
                  className={`absolute left-0 right-0 bottom-0 h-[2px] transition-all duration-300 origin-left ${
                    isActive
                      ? scrolled
                        ? 'scale-x-100 bg-[#0F332D]'
                        : 'scale-x-100 bg-[#C6A56B]'
                      : 'scale-x-0 bg-[#C6A56B]'
                  }`}
                />
              </a>
            );
          })}
        </nav>

        {/* Mobile Menu Trigger */}
        <div className="flex xl:hidden items-center gap-2">
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className={`p-2 border transition-colors cursor-pointer ${
              scrolled || mobileOpen
                ? 'border-[#171A19]/15 text-[#171A19] hover:bg-[#F5F5F2]'
                : 'border-white/25 text-white hover:bg-white/10'
            }`}
            aria-label={mobileOpen ? 'Цэс хаах' : 'Цэс нээх'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <nav
          className="xl:hidden bg-white border-t border-[#171A19]/10 px-6 py-5 space-y-1"
          aria-label="Гар утасны цэс"
        >
          {NAV_LINKS.map((link) => {
            const isActive = activeSectionId === link.id;
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center justify-between py-2.5 text-sm border-b border-[#171A19]/8 last:border-b-0 transition-colors ${
                  isActive
                    ? 'font-bold text-[#0F332D] pl-2 border-l-2 border-l-[#C6A56B]'
                    : 'font-medium text-[#171A19]/80 hover:text-[#0F332D]'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6A56B]" />
                )}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}
