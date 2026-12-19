'use client';
import { useSyncExternalStore } from 'react';
import { MoonIcon, SunIcon } from './icons';

function subscribe(cb: () => void) {
  const mo = new MutationObserver(cb);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  return () => mo.disconnect();
}

export function ThemeToggle({ className = '' }: { className?: string }) {
  const dark = useSyncExternalStore(subscribe, () => document.documentElement.classList.contains('dark'), () => false);
  const toggle = () => {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    try { localStorage.setItem('rb-theme', next ? 'dark' : 'light'); } catch {}
  };
  return (
    <button type="button" onClick={toggle} className={`grid size-10 place-items-center rounded-xl text-ink hover:bg-surface-2 ${className}`} aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}>
      {dark ? <SunIcon /> : <MoonIcon />}
    </button>
  );
}

/** Inline script that applies the saved theme before first paint (no flash). */
export const themeScript = `try{var t=localStorage.getItem('rb-theme');if(t==='dark')document.documentElement.classList.add('dark')}catch(e){}`;
