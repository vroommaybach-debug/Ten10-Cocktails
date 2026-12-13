import Image from 'next/image';
import {ArrowLeft, MessageCircle} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';
import {buildDirectWhatsAppUrl} from '@/lib/site-config';

export default function NotFound() {
  return (
    <Section grain ambientGlow className="flex min-h-[70vh] items-center">
      <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
        <Image
          src="/brand/logo.png"
          alt="Ten10 Cocktails logo"
          width={112}
          height={112}
          className="mb-6 h-24 w-24 object-contain sm:h-28 sm:w-28"
        />
        <Eyebrow tone="yellow">Glass empty on this route</Eyebrow>
        <h1 className="type-hero text-cream">404 — Not on the bar list</h1>
        <p className="mt-5 max-w-md text-base leading-relaxed text-muted">
          The page you looked for isn&apos;t poured here. Head back to the main
          bar or message our Lagos desk on WhatsApp and we&apos;ll point you
          straight to the right pour.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Button href="/" variant="primary" size="lg">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Home</span>
          </Button>
          <Button
            href={buildDirectWhatsAppUrl(
              'Hello Ten10 Cocktails! I need help finding a drink or booking an event.'
            )}
            variant="ghost"
            size="lg"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            <span>Message on WhatsApp</span>
          </Button>
        </div>
      </div>
    </Section>
  );
}
