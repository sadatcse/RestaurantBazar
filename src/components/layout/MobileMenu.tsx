'use client';
import { useState } from 'react';
import type { Category } from '@/lib/catalog/types';
import { MenuIcon, PhoneIcon } from '@/components/ui/icons';
import { Drawer } from '@/components/modals/Drawer';
import { ThemeToggle } from '@/components/ui/ThemeToggle';
import { ButtonLink } from '@/components/ui/Button';
import { CategoryNav } from './CategoryNav';

export function MobileMenu({ categories }: { categories: Category[] }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="grid size-10 place-items-center rounded-xl text-ink hover:bg-surface-2 lg:hidden" aria-label="Open menu">
        <MenuIcon />
      </button>
      <Drawer open={open} onClose={() => setOpen(false)} title="Menu" side="left"
        footer={
          <div className="flex items-center gap-2">
            <ButtonLink href="/login" onClick={() => setOpen(false)} variant="secondary" className="flex-1">Login / Sign up</ButtonLink>
            <ThemeToggle />
          </div>
        }
      >
        <div className="p-3"><CategoryNav categories={categories} onNavigate={() => setOpen(false)} /></div>
        <a href="tel:+8801700000000" className="mx-3 mb-4 flex items-center gap-3 rounded-2xl bg-primary-100 p-4 text-sm text-cocoa-700 dark:bg-primary-500/15 dark:text-primary-300">
          <PhoneIcon /> <span><b className="block">Bulk order hotline</b>+880 1700-000000 (demo)</span>
        </a>
      </Drawer>
    </>
  );
}
