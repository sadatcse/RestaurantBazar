'use client';
import { useState } from 'react';
import { CloseIcon } from '@/components/ui/icons';

const WaIcon = () => (
  <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden fill="currentColor"><path d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.6c-2 0-4-.6-5.7-1.6l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6Zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.2-1.2 2.9s1.2 3.4 1.4 3.6c.2.2 2.4 3.7 5.9 5.2 2.2.9 3 1 4.1.8.7-.1 1.9-.8 2.2-1.6.3-.8.3-1.4.2-1.6-.1-.1-.3-.2-.6-.3Z" /></svg>
);

/** Floating live-chat button that opens WhatsApp (and optionally Messenger) with a ready message. */
export function ChatWidget({ number, message, messengerUrl }: { number: string; message: string; messengerUrl?: string }) {
  const [open, setOpen] = useState(false);
  const digits = number.replace(/\D/g, '');
  const wa = (text: string) => `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
  const quick = ['I want a bulk price quote', 'Where is my order?', 'Do you deliver to my area?', message];
  return (
    <div className="fixed bottom-20 right-4 z-30 flex flex-col items-end lg:bottom-6 lg:right-6">
      {open && (
        <div role="dialog" aria-label="Chat with us" className="mb-3 w-72 overflow-hidden rounded-2xl border border-line/10 bg-surface shadow-2xl">
          <div className="flex items-center justify-between bg-[#128C7E] px-4 py-3 text-white">
            <div><p className="font-bold">RestaurantBazar support</p><p className="text-xs opacity-90">Usually replies within minutes</p></div>
            <button type="button" onClick={() => setOpen(false)} className="rounded-lg p-1 hover:bg-white/10" aria-label="Close chat"><CloseIcon width={18} height={18} /></button>
          </div>
          <div className="space-y-2 p-3">
            <p className="rounded-xl bg-surface-2 p-3 text-sm">Assalamu alaikum! How can we help your kitchen today?</p>
            {quick.filter(Boolean).map((q) => (
              <a key={q} href={wa(q)} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-[#25D366]/40 px-3 py-2 text-sm font-medium text-ink hover:bg-[#25D366]/10">{q}</a>
            ))}
            {messengerUrl && <a href={messengerUrl} target="_blank" rel="noopener noreferrer" className="block rounded-xl border border-sky-500/40 px-3 py-2 text-sm font-medium text-ink hover:bg-sky-500/10">Chat on Messenger</a>}
          </div>
        </div>
      )}
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 font-semibold text-white shadow-xl shadow-[#25D366]/30 hover:brightness-105" aria-expanded={open}>
        <WaIcon /> <span className="hidden sm:inline">Chat with us</span>
      </button>
    </div>
  );
}
