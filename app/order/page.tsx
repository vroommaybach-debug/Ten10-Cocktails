import type {Metadata} from 'next';
import {OrderFlow} from '@/components/commerce/OrderFlow';
import {Eyebrow} from '@/components/ui/Eyebrow';
import {Section} from '@/components/ui/Section';

export const metadata: Metadata = {
  title: 'Your Drinks Order',
  description:
    'Review your selected cocktails, cold-pressed juices, mixers, and bar ice and send your structured order straight to Ten10 Cocktails on WhatsApp.',
  openGraph: {
    title: 'Your Drinks Order | Ten10 Cocktails',
    description:
      'Review quantities in NGN and send your itemized order to our Lagos bar desk on WhatsApp.',
    type: 'website',
  },
};

export default function OrderPage() {
  return (
    <>
      <Section grain ambientGlow compact>
        <div className="max-w-3xl">
          <Eyebrow tone="yellow">WhatsApp Order Handoff</Eyebrow>
          <h1 className="type-hero text-cream">Review &amp; send your order.</h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Adjust quantities, choose your Lagos delivery corridor, and hand
            your itemized order directly to our bar desk on WhatsApp.
          </p>
        </div>
      </Section>

      <Section compact className="pt-4 pb-20">
        <OrderFlow />
      </Section>
    </>
  );
}
