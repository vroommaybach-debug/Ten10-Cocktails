'use client';

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {usePathname} from 'next/navigation';
import gsap from 'gsap';
import {useGSAP} from '@gsap/react';
import {AnimatePresence, motion} from 'motion/react';
import {Menu, ShoppingBag, X, MessageCircle} from 'lucide-react';
import {
  NAV_LINKS,
  MOBILE_ONLY_LINKS,
  SITE_CONFIG,
  buildDirectWhatsAppUrl,
} from '@/lib/site-config';
import {useReducedMotion} from '@/hooks/use-reduced-motion';
import {cn} from '@/lib/utils';
import {CartBadge} from './CartBadge';

gsap.registerPlugin(useGSAP);

export function NavBar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const logoRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();

  // Hide public navbar inside /admin workspace routes (added in Phase 5)
  const isAdminRoute = pathname?.startsWith('/admin');

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileOpen]);

  useGSAP(
    () => {
      if (!logoRef.current || reducedMotion) return;
      gsap.fromTo(
        logoRef.current,
        {scale: 0.9, opacity: 0, rotate: -6},
        {scale: 1, opacity: 1, rotate: 0, duration: 0.65, ease: 'expo.out'}
      );
    },
    {scope: logoRef, dependencies: [reducedMotion]}
  );

  if (isAdminRoute) {
    return null;
  }

  const allMobileLinks = [
    ...NAV_LINKS,
    ...MOBILE_ONLY_LINKS,
    {href: '/order', label: 'Order Summary'},
  ];

  return (
    <>
      <header
        className={cn(
          'sticky top-0 z-50 w-full transition-[background-color,padding,border-color] duration-200',
          scrolled
            ? 'glass-nav py-2.5'
            : 'border-b border-transparent bg-ink/60 py-4 backdrop-blur-md'
        )}
      >
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 sm:gap-4 sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Brand Wordmark & Shield Logo */}
          <Link
            href="/"
            className="flex min-w-0 shrink items-center gap-2 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-yellow sm:shrink-0 sm:gap-2.5"
          >
            <div ref={logoRef} className="shrink-0">
              <Image
                src="/brand/logo.png"
                alt="Ten10 Cocktails logo"
                width={40}
                height={40}
                priority
                className={cn(
                  'object-contain transition-transform duration-200',
                  scrolled ? 'h-8 w-8 sm:h-9 sm:w-9' : 'h-8 w-8 sm:h-10 sm:w-10'
                )}
              />
            </div>
            <span className="truncate font-display text-[15px] font-extrabold tracking-tight text-cream sm:text-lg">
              {SITE_CONFIG.name}
            </span>
          </Link>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 md:flex lg:gap-8"
          >
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href ||
                pathname?.startsWith(`${link.href}/`);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150',
                    isActive
                      ? 'text-yellow'
                      : 'text-cream/85 hover:text-cream'
                  )}
                >
                  <span>{link.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-0 bottom-0.5 h-0.5 rounded-full bg-yellow transition-transform duration-200 origin-left',
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    )}
                  />
                </Link>
              );
            })}
          </nav>

          {/* Zone 3: Primary Action (Order + Cart Count) & Mobile Trigger */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
            <Link
              href="/order"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-yellow px-2.5 py-2 text-xs font-semibold text-ink whitespace-nowrap shrink-0 transition-[transform,background-color] duration-150 hover:bg-[#ffe066] active:scale-[0.98] sm:gap-2 sm:px-3.5 sm:text-sm"
            >
              <ShoppingBag className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Order</span>
              <CartBadge />
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-cream/15 bg-purple-soft/60 text-cream transition-colors hover:border-yellow/60 md:hidden cursor-pointer"
            >
              {mobileOpen ? (
                <X className="h-5 w-5" aria-hidden="true" />
              ) : (
                <Menu className="h-5 w-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Screen Menu with Clip-Path Circle Reveal */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-nav-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={
              reducedMotion
                ? {opacity: 0}
                : {clipPath: 'circle(0% at calc(100% - 36px) 32px)', opacity: 0.9}
            }
            animate={
              reducedMotion
                ? {opacity: 1}
                : {clipPath: 'circle(155% at calc(100% - 36px) 32px)', opacity: 1}
            }
            exit={
              reducedMotion
                ? {opacity: 0}
                : {clipPath: 'circle(0% at calc(100% - 36px) 32px)', opacity: 0}
            }
            transition={
              reducedMotion
                ? {duration: 0.15}
                : {duration: 0.45, ease: [0.16, 1, 0.3, 1]}
            }
            className="fixed inset-0 z-50 flex flex-col justify-between bg-ink/98 px-6 py-5 backdrop-blur-xl md:hidden overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <Link
                href="/"
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2.5"
              >
                <Image
                  src="/brand/logo.png"
                  alt="Ten10 Cocktails logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain"
                />
                <span className="font-display text-lg font-extrabold text-cream">
                  {SITE_CONFIG.name}
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-cream/20 bg-purple-soft/70 text-cream cursor-pointer"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <nav
              aria-label="Mobile navigation"
              className="my-8 flex flex-col gap-1"
            >
              {allMobileLinks.map((link, index) => {
                const isActive = pathname === link.href;
                return (
                  <motion.div
                    key={link.href}
                    initial={reducedMotion ? false : {opacity: 0, x: 18}}
                    animate={{opacity: 1, x: 0}}
                    transition={
                      reducedMotion
                        ? {duration: 0.1}
                        : {delay: 0.08 + index * 0.035, duration: 0.3}
                    }
                  >
                    <Link
                      href={link.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        'flex min-h-[48px] items-center justify-between border-b border-cream/10 py-2 font-display text-2xl font-bold transition-colors',
                        isActive ? 'text-yellow' : 'text-cream hover:text-yellow'
                      )}
                    >
                      <span>{link.label}</span>
                    </Link>
                  </motion.div>
                );
              })}
            </nav>

            <div className="flex flex-col gap-3 border-t border-cream/10 pt-5">
              <a
                href={buildDirectWhatsAppUrl(
                  'Hello Ten10 Cocktails! I would like to ask about an event.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-yellow px-5 py-3 text-base font-semibold text-ink"
              >
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
                <span>Chat on WhatsApp</span>
              </a>
              <p className="text-center text-xs text-muted">
                {SITE_CONFIG.city} · {SITE_CONFIG.footerTagline}
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
