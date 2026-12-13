'use client';

import {useRef, type ReactNode} from 'react';
import gsap from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {cn} from '@/lib/utils';

gsap.registerPlugin(ScrollTrigger, useGSAP);

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({children, delay = 0, className}: RevealProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = containerRef.current;
      if (!el) return;

      if (reducedMotion) {
        gsap.set(el, {clearProps: 'transform,opacity'});
        return;
      }

      gsap.fromTo(
        el,
        {y: 48, opacity: 0},
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          delay,
          ease: 'expo.out',
          clearProps: 'transform',
          scrollTrigger: {
            trigger: el,
            start: 'top 85%',
            once: true,
          },
        }
      );
    },
    {scope: containerRef, dependencies: [reducedMotion, delay]}
  );

  return (
    <div ref={containerRef} className={cn(className)}>
      {children}
    </div>
  );
}
