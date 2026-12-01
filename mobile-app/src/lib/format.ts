import type { Money } from './shopify';

export function formatMoney(m?: Money | null): string {
  if (!m) return '';
  const n = Number(m.amount);
  try {
    return new Intl.NumberFormat('en-GB', { style: 'currency', currency: m.currencyCode }).format(n);
  } catch {
    return `£${n.toFixed(2)}`;
  }
}

// Some option values carry a swatch suffix from the web theme, e.g. "Dusky Pink:1778.preview.jpg".
export function cleanOptionValue(v: string): string {
  return v.split(':')[0].trim();
}

export function isOnSale(price?: Money | null, compareAt?: Money | null): boolean {
  return !!price && !!compareAt && Number(compareAt.amount) > Number(price.amount);
}
