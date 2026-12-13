'use client';

import {useMemo, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import type {EventCategory, GalleryEventItem} from '@/lib/types';
import {EVENT_CATEGORIES} from '@/lib/events';
import {useLiveEvents} from '@/hooks/use-catalog-sync';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {Button} from './Button';
import {Card} from './Card';
import {DrinkVisual} from './DrinkVisual';
import {cn} from '@/lib/utils';

interface GalleryGridProps {
  events: GalleryEventItem[];
}

export function GalleryGrid({events}: GalleryGridProps) {
  const liveEvents = useLiveEvents(events);
  const [activeType, setActiveType] = useState<'All' | EventCategory>('All');
  const reducedMotion = useReducedMotion();

  const filtered = useMemo(() => {
    if (activeType === 'All') return liveEvents;
    return liveEvents.filter((item) => item.eventType === activeType);
  }, [activeType, liveEvents]);

  return (
    <div>
      <div
        role="tablist"
        aria-label="Filter events by occasion"
        className="mb-10 flex flex-wrap items-center gap-2"
      >
        {EVENT_CATEGORIES.map((category) => {
          const isSelected = activeType === category;
          return (
            <button
              key={category}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => setActiveType(category)}
              className={cn(
                'min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer',
                isSelected
                  ? 'bg-yellow text-ink font-semibold'
                  : 'border border-cream/15 bg-purple-soft/50 text-cream/85 hover:border-yellow/50 hover:text-cream'
              )}
            >
              {category}
            </button>
          );
        })}
      </div>

      <motion.div
        layout={!reducedMotion}
        className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((item) => (
            <motion.article
              key={item.id}
              layout={!reducedMotion}
              initial={reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96}}
              animate={reducedMotion ? {opacity: 1} : {opacity: 1, scale: 1}}
              exit={reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96}}
              transition={
                reducedMotion
                  ? {duration: 0.12}
                  : {type: 'spring', stiffness: 360, damping: 28}
              }
            >
              <Card className="flex h-full flex-col justify-between p-5 sm:p-6">
                <div>
                  <DrinkVisual
                    title={item.title}
                    category={item.eventType}
                    accentTone={item.accentTone}
                    image={item.image}
                    className="mb-5"
                  />
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="font-medium text-green">
                      {item.eventType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{item.location}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.guestCountLabel}</span>
                  </div>

                  <h3 className="type-subhead mt-2 text-cream">{item.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-muted">
                    {item.summary}
                  </p>
                </div>

                <div className="mt-6 border-t border-cream/10 pt-4">
                  <p className="text-xs font-medium text-yellow">
                    {item.outcomeMetric}
                  </p>
                  <p className="mt-1.5 text-xs text-muted">
                    Pours: {item.poursServed.join(' · ')}
                  </p>
                  <div className="mt-4">
                    <Button href="/book" variant="ghost" size="sm" className="w-full">
                      Book a Similar Setup
                    </Button>
                  </div>
                </div>
              </Card>
            </motion.article>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
