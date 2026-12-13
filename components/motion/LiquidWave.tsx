'use client';

import {useRef} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {cn} from '@/lib/utils';

gsap.registerPlugin(useGSAP);

interface LiquidWaveProps {
  color?: string;
  className?: string;
  flip?: boolean;
}

export function LiquidWave({
  color = 'rgba(91, 31, 168, 0.28)',
  className,
  flip = false,
}: LiquidWaveProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      const el = trackRef.current;
      if (!el || reducedMotion) return;

      gsap.to(el, {
        xPercent: -50,
        duration: 16,
        repeat: -1,
        ease: 'none',
      });
    },
    {scope: trackRef, dependencies: [reducedMotion]}
  );

  const wavePath =
    'M0,32 C160,64 320,0 480,32 C640,64 800,0 960,32 C1120,64 1280,0 1440,32 L1440,80 L0,80 Z';

  return (
    <div
      aria-hidden="true"
      className={cn(
        'pointer-events-none relative h-12 w-full overflow-hidden sm:h-16',
        flip && 'rotate-180',
        className
      )}
    >
      <div
        ref={trackRef}
        className="flex h-full w-[200%] will-change-transform"
      >
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="h-full w-1/2 shrink-0"
        >
          <path d={wavePath} fill={color} />
        </svg>
        <svg
          viewBox="0 0 1440 80"
          preserveAspectRatio="none"
          className="h-full w-1/2 shrink-0"
        >
          <path d={wavePath} fill={color} />
        </svg>
      </div>
    </div>
  );
}
