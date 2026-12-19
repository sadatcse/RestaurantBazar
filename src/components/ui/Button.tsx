import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

const variants = {
  primary: 'bg-chili-500 text-white hover:bg-chili-600 shadow-sm',
  brand: 'bg-gradient-to-r from-chili-500 to-tangerine-500 text-white hover:brightness-105 shadow-md shadow-chili-500/20',
  secondary: 'bg-cocoa-600 text-primary-400 hover:bg-cocoa-700',
  light: 'bg-white text-cocoa-700 hover:bg-primary-50 shadow-sm',
  outline: 'border-2 border-chili-500 text-chili-600 hover:bg-chili-50 dark:hover:bg-chili-500/10',
  ghost: 'text-ink hover:bg-surface-2',
} as const;
const sizes = { sm: 'h-9 px-3 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-12 px-6 text-base' } as const;

export type ButtonVariant = keyof typeof variants;
type Common = { variant?: ButtonVariant; size?: keyof typeof sizes; className?: string; children: ReactNode };

export const buttonClass = (variant: ButtonVariant = 'primary', size: keyof typeof sizes = 'md', className = '') =>
  `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition duration-200 active:scale-[.98] disabled:pointer-events-none disabled:opacity-50 ${variants[variant]} ${sizes[size]} ${className}`;

export function Button({ variant, size, className, ...rest }: Common & ComponentProps<'button'>) {
  return <button type="button" className={buttonClass(variant, size, className)} {...rest} />;
}

export function ButtonLink({ variant, size, className, ...rest }: Common & ComponentProps<typeof Link>) {
  return <Link className={buttonClass(variant, size, className)} {...rest} />;
}
