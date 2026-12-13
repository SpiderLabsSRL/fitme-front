/** El dinero viaja en centavos y se muestra como se escribe en Bolivia. */
export function formatBs(cents: number): string {
  const negative = cents < 0;
  const absolute = Math.abs(Math.round(cents));
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  const grouped = whole.toLocaleString('es-BO');
  const body = fraction === 0 ? grouped : `${grouped},${String(fraction).padStart(2, '0')}`;
  return `${negative ? '-' : ''}Bs ${body}`;
}

export function formatDate(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleDateString('es-BO', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function formatDateTime(value: string | Date): string {
  const date = typeof value === 'string' ? new Date(value) : value;
  return date.toLocaleString('es-BO', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}
