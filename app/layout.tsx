import type {Metadata} from 'next';
import {
  Bricolage_Grotesque,
  Instrument_Sans,
  Instrument_Serif,
} from 'next/font/google';
import {Analytics} from '@vercel/analytics/next';
import {SpeedInsights} from '@vercel/speed-insights/next';
import {NavBar} from '@/components/layout/NavBar';
import {Footer} from '@/components/layout/Footer';
import {SmoothScroll} from '@/components/motion/SmoothScroll';
import {AppErrorBoundary} from '@/components/providers/AppErrorBoundary';
import {ExtensionNoiseGuard} from '@/components/providers/ExtensionNoiseGuard';
import {FirebaseProvider} from '@/components/providers/FirebaseProvider';
import {SITE_CONFIG} from '@/lib/site-config';
import './globals.css';

const bricolage = Bricolage_Grotesque({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  variable: '--font-bricolage',
  display: 'swap',
});

const instrumentSans = Instrument_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-instrument-sans',
  display: 'swap',
});

const instrumentSerif = Instrument_Serif({
  subsets: ['latin'],
  weight: ['400'],
  style: ['italic'],
  variable: '--font-instrument-serif',
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.siteUrl),
  alternates: {
    canonical: '/',
  },
  title: {
    default: 'Ten10 Cocktails — A Perfect 10 at Every Event',
    template: '%s | Ten10 Cocktails',
  },
  description:
    'A perfect 10 at every event. Cocktails, fresh juices, mixers and bar service for weddings, birthdays, corporate events and private parties across Lagos and Nigeria.',
  openGraph: {
    title: 'Ten10 Cocktails — A Perfect 10 at Every Event',
    description:
      'Cocktails, fresh juices, mixers and bar service for weddings, birthdays, corporate events and private parties across Lagos and Nigeria.',
    type: 'website',
    siteName: 'Ten10 Cocktails',
    url: '/',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ten10 Cocktails — A Perfect 10 at Every Event',
    description:
      'Cocktails, fresh juices, mixers and bar service for weddings, birthdays, corporate events and private parties across Lagos and Nigeria.',
  },
};

export default function RootLayout({children}: {children: React.ReactNode}) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${instrumentSans.variable} ${instrumentSerif.variable}`}
    >
      <head>
        {/* eslint-disable-next-line @next/next/no-sync-scripts */}
        <script src="/extension-guard.js" />
      </head>
      <body
        className="flex min-h-screen flex-col bg-ink font-sans text-cream antialiased selection:bg-yellow selection:text-ink"
        suppressHydrationWarning
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-yellow focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-ink"
        >
          Skip to main content
        </a>
        <ExtensionNoiseGuard />
        <FirebaseProvider>
          <SmoothScroll />
          <NavBar />
          <main id="main-content" className="flex-1">
            <AppErrorBoundary>{children}</AppErrorBoundary>
          </main>
          <Footer />
        </FirebaseProvider>
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
