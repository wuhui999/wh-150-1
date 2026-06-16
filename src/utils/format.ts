export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function formatLength(n: number, unit = 'cm'): string {
  return `${round2(n)}${unit}`;
}

export function formatArea(n: number, unit = 'cm²'): string {
  return `${round2(n)}${unit}`;
}

export function formatPercent(n: number): string {
  return `${round1(n)}%`;
}

export function formatDate(ts: number): string {
  const d = new Date(ts);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const h = String(d.getHours()).padStart(2, '0');
  const min = String(d.getMinutes()).padStart(2, '0');
  return `${y}-${m}-${day} ${h}:${min}`;
}

export function uid(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function generateName(): string {
  const now = new Date();
  return `方案_${now.getMonth() + 1}${now.getDate()}_${now.getHours()}${now.getMinutes().toString().padStart(2, '0')}`;
}
