'use client';

import {useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ChevronDown} from 'lucide-react';
import type {FaqItem} from '@/lib/types';
import {useLiveFaqs} from '@/hooks/use-catalog-sync';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {cn} from '@/lib/utils';

interface AccordionProps {
  items: FaqItem[];
  className?: string;
}

export function Accordion({items, className}: AccordionProps) {
  const liveItems = useLiveFaqs(items);
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const reducedMotion = useReducedMotion();

  return (
    <div className={cn('divide-y divide-cream/12 border-y border-cream/12', className)}>
      {liveItems.map((item) => {
        const isOpen = openId === item.id;
        const panelId = `faq-panel-${item.id}`;
        const buttonId = `faq-trigger-${item.id}`;

        return (
          <div key={item.id} className="py-1">
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenId(isOpen ? null : item.id)}
                className="flex min-h-[56px] w-full items-center justify-between gap-4 py-4 text-left transition-colors hover:text-yellow cursor-pointer"
              >
                <span className="pr-2">
                  <span className="block text-xs font-medium text-green">
                    {item.category}
                  </span>
                  <span className="mt-1 block font-display text-lg font-bold text-cream sm:text-xl">
                    {item.question}
                  </span>
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    'h-5 w-5 shrink-0 text-muted transition-transform duration-200',
                    isOpen && 'rotate-180 text-yellow'
                  )}
                />
              </button>
            </h3>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  initial={reducedMotion ? {opacity: 0} : {height: 0, opacity: 0}}
                  animate={
                    reducedMotion ? {opacity: 1} : {height: 'auto', opacity: 1}
                  }
                  exit={reducedMotion ? {opacity: 0} : {height: 0, opacity: 0}}
                  transition={
                    reducedMotion
                      ? {duration: 0.12}
                      : {duration: 0.25, ease: [0.16, 1, 0.3, 1]}
                  }
                  className="overflow-hidden"
                >
                  <p className="pb-5 pr-8 text-sm leading-relaxed text-muted sm:text-base">
                    {item.answer}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
