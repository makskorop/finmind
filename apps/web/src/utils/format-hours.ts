export function formatHoursAndMinutes(hoursDecimal: string): string {
  const totalHours = parseFloat(hoursDecimal);
  if (Number.isNaN(totalHours) || totalHours <= 0) {
    return '0h 0m';
  }
  const hours = Math.floor(totalHours);
  const minutes = Math.round((totalHours - hours) * 60);
  return `${hours}h ${minutes}m`;
}
