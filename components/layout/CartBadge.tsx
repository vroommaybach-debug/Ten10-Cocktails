'use client';

import {useSyncExternalStore} from 'react';
import {motion, AnimatePresence} from 'motion/react';
import {computeCartTotals, useCartStore} from '@/lib/cart-store';
import {useReducedMotion} from '@/hooks/use-reduced-motion';

const emptySubscribe = () => () => {};

function useIsClient() {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

export function CartBadge() {
  const isClient = useIsClient();
  const items = useCartStore((state) => state.items);
  const reducedMotion = useReducedMotion();

  const {count} = isClient ? computeCartTotals(items) : {count: 0};

  return (
    <AnimatePresence mode="popLayout" initial={false}>
      <motion.span
        key={count}
        initial={reducedMotion ? {opacity: 0.8} : {scale: 0.72, opacity: 0.6}}
        animate={reducedMotion ? {opacity: 1} : {scale: 1, opacity: 1}}
        transition={
          reducedMotion
            ? {duration: 0.12}
            : {type: 'spring', stiffness: 460, damping: 24}
        }
        aria-label={`${count} items in order`}
        className="inline-flex min-w-[22px] items-center justify-center rounded-full bg-ink/15 px-1.5 py-0.5 text-xs font-bold tabular-nums"
      >
        {count}
      </motion.span>
    </AnimatePresence>
  );
}
