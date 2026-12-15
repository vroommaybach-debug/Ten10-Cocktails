'use client';

import {useCallback, useRef, useState, useSyncExternalStore} from 'react';
import Link from 'next/link';
import {motion, useAnimationFrame, useMotionValue} from 'motion/react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Plus,
} from 'lucide-react';
import type {MenuItem} from '@/lib/types';
import {formatNGN} from '@/lib/format';
import {useCartStore} from '@/lib/cart-store';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {DrinkVisual} from '@/components/ui/DrinkVisual';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {QuantityStepper} from '@/components/ui/QuantityStepper';
import {Section} from '@/components/ui/Section';

interface BarTickerGalleryProps {
  items: MenuItem[];
}

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

function wrapTrackOffset(value: number, loopWidth: number): number {
  if (loopWidth <= 0) return 0;
  let next = value % loopWidth;
  if (next > 0) next -= loopWidth;
  if (next <= -loopWidth) next += loopWidth;
  return next;
}

export function BarTickerGallery({items}: BarTickerGalleryProps) {
  const firstSetRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const reducedMotion = useReducedMotion();
  const isClient = useIsClient();

  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const isRunning = !reducedMotion && !userPaused && !hovered && !focused;

  useAnimationFrame((_, deltaMs) => {
    if (!isRunning) return;
    const loopWidth = firstSetRef.current?.offsetWidth ?? 0;
    if (loopWidth <= 0) return;

    const speedPxPerSec = 44;
    const clampedDelta = Math.min(deltaMs, 64);
    const next = x.get() - (speedPxPerSec * clampedDelta) / 1000;
    x.set(wrapTrackOffset(next, loopWidth));
  });

  const nudgeTrack = useCallback(
    (direction: 'prev' | 'next') => {
      const loopWidth = firstSetRef.current?.offsetWidth ?? 0;
      if (loopWidth <= 0) return;
      const step = direction === 'next' ? -300 : 300;
      x.set(wrapTrackOffset(x.get() + step, loopWidth));
    },
    [x]
  );

  const getCartQuantity = (id: string) => {
    if (!isClient) return 0;
    return cartItems.find((entry) => entry.id === id)?.quantity ?? 0;
  };

  const handleAdd = (item: MenuItem) => {
    addItem(
      {
        id: item.id,
        name: item.name,
        category: item.category,
        unitLabel: item.unitLabel,
        priceNgn: item.priceNgn,
        image: item.image,
      },
      1
    );
  };

  if (items.length === 0) {
    return null;
  }

  const renderCard = (item: MenuItem, isClone: boolean) => {
    const qty = getCartQuantity(item.id);
    return (
      <article
        key={`${isClone ? 'clone' : 'lead'}-${item.id}`}
        aria-hidden={isClone ? 'true' : undefined}
        className="w-[260px] shrink-0 sm:w-[288px]"
      >
        <Card className="flex h-full flex-col justify-between p-4 transition-transform duration-200 hover:-translate-y-0.5 hover:border-yellow/40 sm:p-5">
          <div>
            <Link
              href={`/menu?category=${encodeURIComponent(item.category)}`}
              tabIndex={isClone ? -1 : undefined}
              className="group block focus-visible:outline-none"
            >
              <DrinkVisual
                title={item.name}
                category={item.category}
                accentTone={item.accentTone}
                image={item.image}
                eager
                className="mb-3.5"
              />
              <div className="flex items-center gap-2 text-xs text-muted">
                <span className="font-medium text-green">{item.category}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{item.unitLabel}</span>
              </div>
              <h3 className="mt-1.5 truncate font-display text-base font-bold text-cream transition-colors group-hover:text-yellow">
                {item.name}
              </h3>
            </Link>
          </div>

          <div className="mt-4 flex items-center justify-between gap-2 border-t border-cream/10 pt-3">
            <span className="font-display text-base font-extrabold tabular-nums text-yellow">
              {formatNGN(item.priceNgn)}
            </span>

            {isClone ? (
              <span
                aria-hidden="true"
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-yellow px-3 text-xs font-semibold text-ink whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </span>
            ) : qty > 0 ? (
              <QuantityStepper
                quantity={qty}
                itemName={item.name}
                onChange={(next) => setQuantity(item.id, next)}
              />
            ) : (
              <button
                type="button"
                onClick={() => handleAdd(item)}
                aria-label={`Add ${item.name} to order`}
                className="inline-flex min-h-[40px] cursor-pointer items-center gap-1 rounded-lg bg-yellow px-3.5 text-xs font-semibold text-ink transition-colors hover:bg-cream whitespace-nowrap shrink-0"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            )}
          </div>
        </Card>
      </article>
    );
  };

  return (
    <Section
      aria-label="Bar cellar bottle and drink gallery"
      className="border-y border-cream/10 bg-purple-soft/25"
      containerClassName="max-w-none px-0 sm:px-0 lg:px-0"
    >
      <div className="mx-auto mb-8 flex max-w-6xl flex-col justify-between gap-5 px-4 sm:px-6 lg:flex-row lg:items-end lg:px-8">
        <div className="max-w-2xl">
          <Eyebrow tone="yellow">Stocked in Our Bar Cellar</Eyebrow>
          <h2 className="type-display text-cream">
            Bottles, champagnes &amp; chilled mixers ready to pour.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Pair signature cocktail kegs with chilled cognacs, champagnes, stouts,
            and bar mixers delivered together for seamless reception tables.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => nudgeTrack('prev')}
            aria-label="Scroll bar gallery left"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-cream/15 bg-purple-soft/60 text-cream transition-colors hover:border-yellow/50 hover:text-yellow"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setUserPaused((prev) => !prev)}
            aria-label={
              userPaused ? 'Resume bar gallery ticker' : 'Pause bar gallery ticker'
            }
            aria-pressed={userPaused}
            className="inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-lg border border-cream/15 bg-purple-soft/60 px-3.5 text-xs font-semibold text-cream transition-colors hover:border-yellow/50 hover:text-yellow whitespace-nowrap shrink-0"
          >
            {userPaused || reducedMotion ? (
              <>
                <Play className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Play</span>
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pause</span>
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => nudgeTrack('next')}
            aria-label="Scroll bar gallery right"
            className="inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg border border-cream/15 bg-purple-soft/60 text-cream transition-colors hover:border-yellow/50 hover:text-yellow"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
          <Button href="/menu?category=Liquids" variant="ghost" size="sm">
            <span>Browse All Drinks</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      </div>

      <div
        data-bar-ticker-viewport="true"
        data-ticker-running={isRunning ? 'true' : 'false'}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocusCapture={() => setFocused(true)}
        onBlurCapture={() => setFocused(false)}
        className="relative w-full overflow-hidden py-1"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-ink/90 to-transparent sm:w-24"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-ink/90 to-transparent sm:w-24"
        />

        <motion.div
          data-bar-ticker-track="true"
          style={{x}}
          className="flex w-max will-change-transform"
        >
          <div ref={firstSetRef} className="flex shrink-0 gap-5 pr-5">
            {items.map((item) => renderCard(item, false))}
          </div>
          <div aria-hidden="true" className="flex shrink-0 gap-5 pr-5">
            {items.map((item) => renderCard(item, true))}
          </div>
        </motion.div>
      </div>
    </Section>
  );
}
