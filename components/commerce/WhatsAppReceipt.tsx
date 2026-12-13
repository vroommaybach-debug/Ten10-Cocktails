'use client';

import {useState} from 'react';
import {Check, Copy, MessageCircle, RotateCcw} from 'lucide-react';
import {Button} from '@/components/ui/Button';
import {Card} from '@/components/ui/Card';
import {Eyebrow} from '@/components/ui/Eyebrow';
import type {LeadSubmissionResult} from '@/lib/leads';

interface WhatsAppReceiptProps {
  eyebrow: string;
  headline: string;
  description: string;
  ctaLabel: string;
  result: LeadSubmissionResult;
  onReset: () => void;
  resetLabel?: string;
  secondaryAction?: {
    label: string;
    onClick: () => void;
  };
}

export function WhatsAppReceipt({
  eyebrow,
  headline,
  description,
  ctaLabel,
  result,
  onReset,
  resetLabel = 'Edit Details',
  secondaryAction,
}: WhatsAppReceiptProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(result.message);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Card tone="purple" className="mx-auto max-w-3xl p-4 sm:p-8">
      <Eyebrow tone="green">{eyebrow}</Eyebrow>
      <h2 className="type-display text-cream">{headline}</h2>
      <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
        {description}
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-yellow/40 bg-ink/60 px-4 py-3">
        <span className="text-xs font-medium text-muted">Reference ID</span>
        <span
          data-testid="lead-ref-id"
          className="font-mono text-sm font-bold tracking-wide text-yellow"
        >
          {result.refId}
        </span>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button href={result.whatsappUrl} variant="primary" size="lg">
          <MessageCircle className="h-5 w-5 shrink-0" aria-hidden="true" />
          <span>{ctaLabel}</span>
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={handleCopy}
        >
          {copied ? (
            <>
              <Check className="h-4 w-4 shrink-0 text-green" aria-hidden="true" />
              <span>Copied Summary</span>
            </>
          ) : (
            <>
              <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Copy Summary</span>
            </>
          )}
        </Button>
      </div>

      <div className="mt-8 border-t border-cream/12 pt-6">
        <p className="text-xs font-medium text-muted">
          WhatsApp message preview
        </p>
        <pre className="mt-2 overflow-x-auto whitespace-pre-wrap break-words rounded-xl border border-cream/10 bg-ink/70 p-4 font-sans text-xs leading-relaxed text-cream/90 sm:text-sm">
          {result.message}
        </pre>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button type="button" variant="ghost" size="sm" onClick={onReset}>
          <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{resetLabel}</span>
        </Button>
        {secondaryAction && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={secondaryAction.onClick}
          >
            {secondaryAction.label}
          </Button>
        )}
      </div>
    </Card>
  );
}
