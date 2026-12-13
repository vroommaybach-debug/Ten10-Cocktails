import {Quote} from 'lucide-react';
import type {TestimonialItem} from '@/lib/types';
import {Card} from './Card';

interface TestimonialProps {
  item: TestimonialItem;
}

export function Testimonial({item}: TestimonialProps) {
  return (
    <Card className="flex h-full flex-col justify-between">
      <div>
        <Quote className="mb-4 h-5 w-5 text-yellow" aria-hidden="true" />
        <blockquote className="text-base leading-relaxed text-cream sm:text-lg">
          &ldquo;{item.quote}&rdquo;
        </blockquote>
      </div>
      <footer className="mt-6 border-t border-cream/10 pt-4 text-xs text-muted">
        <p className="font-semibold text-cream">{item.role}</p>
        <p className="mt-1">
          {item.eventType} <span aria-hidden="true">·</span> {item.location}
        </p>
      </footer>
    </Card>
  );
}
