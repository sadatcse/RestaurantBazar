import type { Category } from '@/lib/catalog/types';

/** Category tile colours from the brand palette (light + dark). */
export const toneClass: Record<Category['tone'], string> = {
  yellow: 'bg-primary-100 dark:bg-primary-500/15',
  red: 'bg-chili-50 dark:bg-chili-500/15',
  brown: 'bg-cocoa-50 dark:bg-cocoa-500/30',
  orange: 'bg-[#FFEBD1] dark:bg-tangerine-500/15',
  green: 'bg-leaf-50 dark:bg-leaf-500/15',
  cream: 'bg-canvas-2 dark:bg-surface-2',
};
export const toneDot: Record<Category['tone'], string> = {
  yellow: 'bg-primary-500', red: 'bg-chili-500', brown: 'bg-cocoa-600', orange: 'bg-tangerine-500', green: 'bg-leaf-500', cream: 'bg-primary-300',
};
