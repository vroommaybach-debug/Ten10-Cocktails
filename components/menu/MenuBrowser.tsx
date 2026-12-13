'use client';

import {useMemo, useRef, useState, useSyncExternalStore} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {Plus, Search, ShoppingBag, ArrowRight} from 'lucide-react';
import type {MenuCategory, MenuItem} from '@/lib/types';
import {MENU_CATEGORIES} from '@/lib/menu';
import {formatNGN} from '@/lib/format';
import {computeCartTotals, useCartStore} from '@/lib/cart-store';
import {useLiveMenu} from '@/hooks/use-catalog-sync';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {triggerCitrusSplash} from '@/components/motion/Splash';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {DrinkVisual} from '@/components/ui/DrinkVisual';
import {QuantityStepper} from '@/components/ui/QuantityStepper';
import {cn} from '@/lib/utils';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface MenuBrowserProps {
  items: MenuItem[];
  initialCategory?: string;
}

function normalizeInitialCategory(value?: string): 'All' | MenuCategory {
  if (!value) return 'All';
  const match = MENU_CATEGORIES.find(
    (cat) => cat.toLowerCase() === value.toLowerCase()
  );
  return match ?? 'All';
}

export function MenuBrowser({items, initialCategory}: MenuBrowserProps) {
  const liveItems = useLiveMenu(items);
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>(
    () => normalizeInitialCategory(initialCategory)
  );
  const [query, setQuery] = useState('');
  const isClient = useIsClient();
  const reducedMotion = useReducedMotion();

  const cartItems = useCartStore((state) => state.items);
  const addItem = useCartStore((state) => state.addItem);
  const setQuantity = useCartStore((state) => state.setQuantity);

  const splashTargets = useRef<Record<string, HTMLDivElement | null>>({});

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveItems.filter((item) => {
      if (!item.available) return false;
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.shortNote.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [liveItems, selectedCategory, query]);

  const {count, subtotalNgn} = isClient
    ? computeCartTotals(cartItems)
    : {count: 0, subtotalNgn: 0};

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
    triggerCitrusSplash(splashTargets.current[item.id] ?? null);
  };

  return (
    <div>
      <div className="mb-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div
          role="tablist"
          aria-label="Filter menu by drink category"
          className="flex flex-wrap items-center gap-2"
        >
          {MENU_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'min-h-[44px] rounded-lg px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer',
                  active
                    ? 'bg-yellow text-ink font-semibold'
                    : 'border border-cream/15 bg-purple-soft/50 text-cream/85 hover:border-yellow/50 hover:text-cream'
                )}
              >
                {category}
              </button>
            );
          })}
        </div>

        <div className="relative w-full md:max-w-xs">
          <label htmlFor="menu-search" className="sr-only">
            Search drinks and mixers
          </label>
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
          />
          <input
            id="menu-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search cocktails, juices, mixers..."
            className="min-h-[44px] w-full rounded-lg border border-cream/15 bg-purple-soft/45 py-2 pl-10 pr-4 text-sm text-cream placeholder:text-muted/80 focus:border-yellow focus:outline-none"
          />
        </div>
      </div>

      {visibleItems.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="font-display text-xl font-bold text-cream">
            No drinks match &ldquo;{query}&rdquo;
          </p>
          <p className="mt-2 text-sm text-muted">
            Clear your search or switch back to All categories to view our full
            pour list.
          </p>
          <div className="mt-6 flex justify-center">
            <Button
              variant="ghost"
              onClick={() => {
                setQuery('');
                setSelectedCategory('All');
              }}
            >
              Reset Filters
            </Button>
          </div>
        </Card>
      ) : (
        <motion.div
          layout={!reducedMotion}
          className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          <AnimatePresence mode="popLayout">
            {visibleItems.map((item) => {
              const qty = getCartQuantity(item.id);

              return (
                <motion.article
                  key={item.id}
                  layout={!reducedMotion}
                  initial={
                    reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96}
                  }
                  animate={
                    reducedMotion ? {opacity: 1} : {opacity: 1, scale: 1}
                  }
                  exit={
                    reducedMotion ? {opacity: 0} : {opacity: 0, scale: 0.96}
                  }
                  transition={
                    reducedMotion
                      ? {duration: 0.12}
                      : {type: 'spring', stiffness: 360, damping: 28}
                  }
                >
                  <Card className="flex h-full flex-col justify-between p-5 sm:p-6">
                    <div>
                      <DrinkVisual
                        title={item.name}
                        category={item.category}
                        accentTone={item.accentTone}
                        image={item.image}
                        condensation={item.featured}
                        className="mb-5"
                      />

                      <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                        <span className="font-medium text-green">
                          {item.category}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{item.unitLabel}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.servingsEstimate}</span>
                      </div>

                      <h2 className="type-subhead mt-2 text-cream">
                        {item.name}
                      </h2>
                      <p className="mt-1.5 text-xs font-medium text-muted">
                        {item.shortNote}
                      </p>
                      <p className="mt-3 text-sm leading-relaxed text-cream/85">
                        {item.description}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center justify-between gap-3 border-t border-cream/10 pt-4">
                      <div>
                        <span className="block text-[11px] text-muted">
                          Placeholder rate
                        </span>
                        <span className="font-display text-lg font-extrabold tabular-nums text-yellow">
                          {formatNGN(item.priceNgn)}
                        </span>
                      </div>

                      <div
                        ref={(el) => {
                          splashTargets.current[item.id] = el;
                        }}
                        className="relative"
                      >
                        {qty > 0 ? (
                          <QuantityStepper
                            quantity={qty}
                            itemName={item.name}
                            onChange={(next) => setQuantity(item.id, next)}
                          />
                        ) : (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handleAdd(item)}
                            aria-label={`Add ${item.name} to order`}
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                            <span>Add to Order</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  </Card>
                </motion.article>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {isClient && count > 0 && (
        <div className="mt-10 flex flex-col items-start justify-between gap-4 rounded-2xl border border-yellow/40 bg-purple-soft/85 p-5 backdrop-blur-md sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-yellow text-ink">
              <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <p className="font-display text-base font-bold text-cream tabular-nums">
                {count} {count === 1 ? 'item' : 'items'} in your order ·{' '}
                <span className="text-yellow">{formatNGN(subtotalNgn)}</span>
              </p>
              <p className="text-xs text-muted">
                Continue adding drinks or review and send directly to WhatsApp.
              </p>
            </div>
          </div>

          <Button href="/order" variant="primary" size="md">
            <span>Review Order</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
      )}
    </div>
  );
}
