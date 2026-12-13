import Link from 'next/link';
import Image from 'next/image';
import {MessageCircle, MapPin, Clock} from 'lucide-react';
import {
  FOOTER_LINKS,
  SITE_CONFIG,
  buildDirectWhatsAppUrl,
} from '@/lib/site-config';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-cream/10 bg-ink text-cream">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Column */}
          <div className="md:col-span-5">
            <Link
              href="/"
              className="inline-flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-yellow"
            >
              <Image
                src="/brand/logo.png"
                alt="Ten10 Cocktails logo"
                width={48}
                height={48}
                className="h-12 w-12 object-contain"
              />
              <span className="font-display text-xl font-extrabold tracking-tight text-cream">
                {SITE_CONFIG.name}
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
              {SITE_CONFIG.promise} Cocktails, cold-pressed juices, mixers, and
              attentive mobile bar hospitality for weddings, birthdays,
              corporate launches, and private celebrations.
            </p>
            <div className="mt-5 flex flex-col gap-2 text-xs text-muted">
              <span className="inline-flex items-center gap-2">
                <MapPin className="h-3.5 w-3.5 text-green" aria-hidden="true" />
                <span>{SITE_CONFIG.city}</span>
              </span>
              <span className="inline-flex items-center gap-2">
                <Clock className="h-3.5 w-3.5 text-green" aria-hidden="true" />
                <span>{SITE_CONFIG.hours}</span>
              </span>
            </div>
          </div>

          {/* Explore Links */}
          <div className="md:col-span-4">
            <h2 className="font-display text-sm font-bold text-cream">
              Explore
            </h2>
            <nav
              aria-label="Footer navigation"
              className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm"
            >
              {FOOTER_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="inline-flex min-h-[36px] items-center text-muted transition-colors hover:text-yellow"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          {/* Direct WhatsApp Ordering */}
          <div className="md:col-span-3">
            <h2 className="font-display text-sm font-bold text-cream">
              Orders &amp; Bookings
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-muted">
              Every order, custom quote, and event booking connects directly
              with our Lagos bar desk on WhatsApp.
            </p>
            <a
              href={buildDirectWhatsAppUrl(
                'Hello Ten10 Cocktails! I would like to discuss drinks for an upcoming event.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-yellow px-4 py-2.5 text-sm font-semibold text-ink transition-transform hover:bg-[#ffe066] active:scale-[0.98]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              <span>{SITE_CONFIG.displayPhone}</span>
            </a>
          </div>
        </div>

        {/* Bottom Baseline Bar — Mandatory Tagline on Every Page */}
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-cream/10 pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>
            &copy; {year} {SITE_CONFIG.name}. All rights reserved.
          </p>
          <p className="font-medium text-cream/90">
            {SITE_CONFIG.footerTagline}
          </p>
        </div>
      </div>
    </footer>
  );
}
