export function toDecimalString(value: number, scale = 2): string {
  return value.toFixed(scale);
}

export function parseDecimal(value: string | number): number {
  return typeof value === 'number' ? value : parseFloat(value);
}

export function divideToDecimalString(
  numerator: number,
  denominator: number,
  scale = 2,
): string | null {
  if (denominator <= 0) {
    return null;
  }
  
  return (numerator / denominator).toFixed(scale);
}
