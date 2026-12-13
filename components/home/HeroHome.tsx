'use client';

import {useRef} from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ArrowRight} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {useReducedMotion} from '@/hooks/use-reduced-motion';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroHomeProps {
  eyebrow: string;
  headline: string;
  subheadline: string;
}

export function HeroHome({eyebrow, headline, subheadline}: HeroHomeProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  const words = headline.split(' ');

  useGSAP(
    () => {
      const container = heroRef.current;
      if (!container) return;

      const wordNodes = container.querySelectorAll<HTMLElement>(
        '[data-hero-word]'
      );

      if (reducedMotion) {
        gsap.set([logoWrapRef.current, ctaWrapRef.current, ...wordNodes], {
          clearProps: 'all',
        });
        return;
      }

      const tl = gsap.timeline({defaults: {ease: 'expo.out'}});

      if (logoWrapRef.current) {
        tl.fromTo(
          logoWrapRef.current,
          {scale: 0.78, rotate: -10, opacity: 0},
          {scale: 1, rotate: 0, opacity: 1, duration: 0.55}
        );
      }

      if (wordNodes.length > 0) {
        tl.fromTo(
          wordNodes,
          {yPercent: 100, opacity: 0},
          {yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.035},
          '-=0.4'
        );
      }

      if (ctaWrapRef.current) {
        tl.fromTo(
          ctaWrapRef.current,
          {y: 16, opacity: 0},
          {y: 0, opacity: 1, duration: 0.4},
          '-=0.3'
        );
      }

      if (logoWrapRef.current) {
        gsap.to(logoWrapRef.current, {
          y: -44,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        });
      }
    },
    {scope: heroRef, dependencies: [reducedMotion]}
  );

  return (
    <Section grain ambientGlow className="pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div
        ref={heroRef}
        className="grid items-center gap-12 lg:grid-cols-12 lg:gap-10"
      >
        <div className="lg:col-span-7">
          <Eyebrow tone="green">{eyebrow}</Eyebrow>
          <h1 className="type-hero text-cream">
            {words.map((word, index) => (
              <span
                key={`${word}-${index}`}
                className="mr-[0.24em] inline-block overflow-hidden align-bottom pb-[0.06em]"
              >
                <span data-hero-word className="inline-block">
                  {word}
                </span>
              </span>
            ))}
          </h1>
          <p className="mt-6 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
            {subheadline}
          </p>
          <div
            ref={ctaWrapRef}
            className="mt-8 flex flex-wrap items-center gap-3 sm:gap-4"
          >
            <Button href="/menu" variant="primary" size="lg">
              <span>Explore Drinks Menu</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
            <Button href="/book" variant="ghost" size="lg">
              <span>Book an Event Bar</span>
            </Button>
          </div>
        </div>

        <div className="flex justify-center lg:col-span-5">
          <div
            ref={logoWrapRef}
            className="relative flex h-64 w-64 items-center justify-center sm:h-80 sm:w-80"
          >
            <div
              aria-hidden="true"
              className="glow-purple-spot absolute inset-0 rounded-full"
            />
            <Image
              src="/brand/logo.png"
              alt="Ten10 Cocktails shield emblem"
              width={320}
              height={320}
              priority
              className="relative z-10 h-56 w-56 object-contain drop-shadow-2xl sm:h-72 sm:w-72"
            />
          </div>
        </div>
      </div>
    </Section>
  );
}
