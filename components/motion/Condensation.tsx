'use client';

import {useRef, useSyncExternalStore} from 'react';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {cn} from '@/lib/utils';

gsap.registerPlugin(useGSAP);

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const DROPS = [
  {left: '14%', top: '12%', size: 6, duration: 5.5, delay: 0.2},
  {left: '31%', top: '8%', size: 4, duration: 6.4, delay: 1.1},
  {left: '58%', top: '15%', size: 7, duration: 5.8, delay: 0.6},
  {left: '76%', top: '10%', size: 5, duration: 6.9, delay: 1.7},
  {left: '89%', top: '18%', size: 4, duration: 5.2, delay: 0.9},
] as const;

interface CondensationProps {
  className?: string;
}

export function Condensation({className}: CondensationProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const isClient = useIsClient();
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!isClient || reducedMotion || !containerRef.current) return;
      const nodes = containerRef.current.querySelectorAll<HTMLElement>(
        '[data-condensation-drop]'
      );

      nodes.forEach((node, index) => {
        const drop = DROPS[index];
        if (!drop) return;

        gsap.fromTo(
          node,
          {y: 0, opacity: 0.26},
          {
            y: 96,
            opacity: 0,
            duration: drop.duration,
            delay: drop.delay,
            repeat: -1,
            ease: 'sine.in',
          }
        );
      });
    },
    {scope: containerRef, dependencies: [isClient, reducedMotion]}
  );

  if (!isClient || reducedMotion) {
    return null;
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={cn(
        'pointer-events-none absolute inset-0 overflow-hidden',
        className
      )}
    >
      {DROPS.map((drop, index) => (
        <span
          key={index}
          data-condensation-drop
          style={{
            left: drop.left,
            top: drop.top,
            width: `${drop.size}px`,
            height: `${Math.round(drop.size * 1.45)}px`,
          }}
          className="absolute rounded-full bg-cream/25 blur-[0.5px]"
        />
      ))}
    </div>
  );
}
