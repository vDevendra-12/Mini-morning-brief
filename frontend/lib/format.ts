export function formatPrice(price: number) {
  return price.toLocaleString('en-IN', {
    style: 'currency',
    currency: 'INR',
  });
}

export function formatDate(date: string) {
  return new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatChange(percent: number) {
  const size = `${Math.abs(percent).toFixed(2)}%`;
  if (percent > 0) return `▲ ${size}`;
  if (percent < 0) return `▼ ${size}`;
  return size;
}
