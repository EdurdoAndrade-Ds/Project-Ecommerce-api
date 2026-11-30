const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export const formatPrice = (value: number | null | undefined) => brl.format(Number(value ?? 0));

export const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' }).format(new Date(iso));

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
