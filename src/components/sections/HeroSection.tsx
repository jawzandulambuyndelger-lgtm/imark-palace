'use client';

import { useEffect, useRef } from 'react';
import Image from 'next/image';
import { ArrowRight, MapPin } from 'lucide-react';
import gsap from 'gsap';
import { PROJECT_INFO } from '@/config/building.config';

const HERO_IMAGE_PATH = '/images/exterior/imark-palace-hero.png';

export function HeroSection() {
  const contentRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (mq.matches) return;

    const ctx = gsap.context(() => {
      if (bgRef.current) {
        gsap.fromTo(
          bgRef.current,
          { scale: 1.07 },
          {
            scale: 1.0,
            duration: 2.2,
            ease: 'power2.out',
          }
        );
      }

      if (contentRef.current) {
        gsap.from('.hero-stagger', {
          y: 26,
          opacity: 0,
          duration: 0.95,
          stagger: 0.11,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
        });
      }
    });

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="hero"
      className="relative min-h-[92vh] lg:min-h-screen flex items-end bg-[#0F332D] text-white overflow-hidden pt-24 pb-20 lg:pb-28"
    >
      {/* Supplied Photorealistic Exterior Hero Render with Gentle Cinematic Reveal */}
      <div ref={bgRef} className="absolute inset-0 will-change-transform">
        <Image
          src={HERO_IMAGE_PATH}
          alt="IMARK Palace 12 давхар орон сууцны барилгын гадна архитектур зураглал"
          fill
          priority
          className="object-cover object-center"
          sizes="100vw"
        />
        {/* Clean editorial gradient keeping the full building render luminous and text crisp */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#0B2521]/85 via-[#0F332D]/42 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-[#0B2521]/82 via-transparent to-[#0B2521]/35"
          aria-hidden="true"
        />
      </div>

      {/* Main Content Container */}
      <div
        ref={contentRef}
        className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10"
      >
        <div className="max-w-2xl space-y-6">
          <div className="hero-stagger inline-flex items-center gap-2.5 text-xs uppercase tracking-[0.26em] text-[#C6A56B] font-semibold">
            <span className="w-8 h-[1px] bg-[#C6A56B]" aria-hidden="true" />
            <span>{PROJECT_INFO.name}</span>
          </div>

          <h1 className="hero-stagger font-heading text-4xl sm:text-5xl lg:text-6xl font-semibold tracking-tight leading-[1.1] text-white drop-shadow-xs">
            {PROJECT_INFO.headlineMn}
          </h1>

          <p className="hero-stagger font-heading text-sm sm:text-base tracking-[0.14em] uppercase text-[#C6A56B] font-medium">
            {PROJECT_INFO.heroSubtitleMn}
          </p>

          <p className="hero-stagger text-sm sm:text-base text-white/85 max-w-xl leading-relaxed flex items-start gap-2">
            <MapPin
              className="w-4 h-4 text-[#C6A56B] shrink-0 mt-1"
              aria-hidden="true"
            />
            <span>{PROJECT_INFO.location.fullAddressMn}</span>
          </p>

          <div className="hero-stagger flex flex-wrap items-center gap-3.5 pt-2">
            <a
              href="#configurator"
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-[#C6A56B] text-[#171A19] font-heading text-sm font-semibold tracking-wide hover:bg-[#d6b77f] hover:-translate-y-0.5 transition-all duration-300 shadow-md"
            >
              <span>Орон сууц сонгох</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>

            <a
              href="#overview"
              className="inline-flex items-center gap-2.5 px-7 py-4 bg-white/10 backdrop-blur-[2px] text-white border border-white/35 font-heading text-sm font-semibold tracking-wide hover:bg-white/18 hover:border-[#C6A56B] hover:-translate-y-0.5 transition-all duration-300"
            >
              <span>Төслийн мэдээлэл</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
