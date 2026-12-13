const ngnFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});

export function formatNGN(amount: number): string {
  if (!Number.isFinite(amount)) {
    return ngnFormatter.format(0);
  }
  return ngnFormatter.format(Math.round(amount));
}
