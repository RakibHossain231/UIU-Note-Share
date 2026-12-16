import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const LEGACY_COLOR_MAP: Record<string, string> = {
  '#bf4a0f': 'hsl(var(--primary))',
  '#ff6600': 'hsl(var(--primary))',
  '#c2671a': 'hsl(var(--primary))',
  '#f97316': 'hsl(var(--primary))',
  '#16294a': 'hsl(var(--secondary))',
  '#6366f1': 'hsl(var(--secondary))',
  '#0b6b5e': 'hsl(var(--tertiary))',
  '#14b8a6': 'hsl(var(--tertiary))',
  '#06b6d4': 'hsl(var(--tertiary))',
  '#13703a': 'hsl(var(--success))',
  '#10b981': 'hsl(var(--success))',
  '#9a5b00': 'hsl(var(--warning))',
  '#f59e0b': 'hsl(var(--warning))',
  '#b42318': 'hsl(var(--error))',
  '#ef4444': 'hsl(var(--error))',
  '#ec4899': 'hsl(var(--error))',
  '#1d4ed8': 'hsl(var(--info))',
  '#3b82f6': 'hsl(var(--info))',
};

/** Maps stored course colors to vibrant luminous tokens for futuristic glass cards. */
export function normalizeCourseColor(color?: string): string {
  if (!color) return 'hsl(var(--primary))';
  return LEGACY_COLOR_MAP[color.trim().toLowerCase()] || color;
}
