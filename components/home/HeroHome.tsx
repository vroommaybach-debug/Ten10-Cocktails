'use client';

import {useRef} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {ArrowRight} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {HeroDrinksStage} from './HeroDrinksStage';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface HeroHomeProps {
  eyebrow: string;
  headline: string;
  subheadline: string;
}

export function HeroHome({eyebrow, headline, subheadline}: HeroHomeProps) {
  const heroRef = useRef<HTMLDivElement>(null);
  const stageWrapRef = useRef<HTMLDivElement>(null);
  const ctaWrapRef = useRef<HTMLDivElement>(null);
  const scrollProgressRef = useRef<number>(0);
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
        scrollProgressRef.current = 0;
        gsap.set([stageWrapRef.current, ctaWrapRef.current, ...wordNodes], {
          clearProps: 'all',
        });
        return;
      }

      const tl = gsap.timeline({defaults: {ease: 'expo.out'}});

      if (stageWrapRef.current) {
        tl.fromTo(
          stageWrapRef.current,
          {scale: 0.92, y: 24, opacity: 0},
          {scale: 1, y: 0, opacity: 1, duration: 0.7}
        );
      }

      if (wordNodes.length > 0) {
        tl.fromTo(
          wordNodes,
          {yPercent: 100, opacity: 0},
          {yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.035},
          '-=0.5'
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

      const updateScrollProgress = () => {
        const threshold = Math.max(360, container.offsetHeight * 0.82);
        const raw = window.scrollY / threshold;
        scrollProgressRef.current = Math.max(0, Math.min(1, raw));
      };

      ScrollTrigger.create({
        trigger: container,
        start: 'top 108px',
        end: 'bottom top',
        scrub: true,
        onUpdate: (self) => {
          scrollProgressRef.current = Math.max(
            self.progress,
            Math.max(
              0,
              Math.min(
                1,
                window.scrollY / Math.max(360, container.offsetHeight * 0.82)
              )
            )
          );
        },
      });

      if (stageWrapRef.current) {
        gsap.to(stageWrapRef.current, {
          y: -24,
          ease: 'none',
          scrollTrigger: {
            trigger: container,
            start: 'top 108px',
            end: 'bottom top',
            scrub: true,
          },
        });
      }

      window.addEventListener('scroll', updateScrollProgress, {passive: true});
      return () => {
        window.removeEventListener('scroll', updateScrollProgress);
      };
    },
    {scope: heroRef, dependencies: [reducedMotion]}
  );

  return (
    <Section grain ambientGlow className="pt-8 pb-12 sm:pt-16 sm:pb-20">
      <div
        ref={heroRef}
        className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-8"
      >
        <div className="min-w-0 lg:col-span-6">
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
          <p className="mt-5 max-w-xl text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
            {subheadline}
          </p>
          <div
            ref={ctaWrapRef}
            className="mt-6 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4"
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

        <div className="min-w-0 lg:col-span-6">
          <div ref={stageWrapRef} className="w-full min-w-0">
            <HeroDrinksStage scrollProgressRef={scrollProgressRef} />
          </div>
        </div>
      </div>
    </Section>
  );
}
