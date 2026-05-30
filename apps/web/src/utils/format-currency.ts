const uahFormatter = new Intl.NumberFormat('uk-UA', {
  style: 'currency',
  currency: 'UAH',
  currencyDisplay: 'code',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatUah(value: number): string {
  return uahFormatter.format(value);
}

export function parseMoney(value: string): number {
  return parseFloat(value) || 0;
}
