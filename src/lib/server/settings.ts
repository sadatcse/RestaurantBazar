import 'server-only';
import { unstable_cache } from 'next/cache';
import type { RowDataPacket } from 'mysql2/promise';
import { getPool } from './db';
import { decryptSecret, encryptSecret } from './crypto';
import { DEFAULT_SETTINGS, PAYMENT_LABEL, SECRET_FIELDS, type PublicSettings, type StoreSettings } from '@/lib/settings/defaults';

export const SETTINGS_TAG = 'settings';

type Section = keyof StoreSettings;

function merge<T>(base: T, over: unknown): T {
  if (typeof base !== 'object' || base === null || Array.isArray(base)) return (over ?? base) as T;
  const out = { ...base } as Record<string, unknown>;
  if (over && typeof over === 'object') for (const [k, v] of Object.entries(over)) if (k in out) out[k] = merge(out[k], v);
  return out as T;
}

/** Raw settings from the DB (secrets still encrypted), merged over defaults. */
async function loadRaw(): Promise<StoreSettings> {
  const pool = getPool();
  if (!pool) return DEFAULT_SETTINGS;
  const [rows] = await pool.query<RowDataPacket[]>('SELECT setting_key, value FROM settings');
  const over: Record<string, unknown> = {};
  for (const r of rows) { try { over[r.setting_key] = JSON.parse(r.value); } catch {} }
  return merge(DEFAULT_SETTINGS, over);
}

/** Full settings with secrets decrypted. Server use only (payments). */
export async function getSettings(): Promise<StoreSettings> {
  const s = await loadRaw();
  const p = structuredClone(s.payments) as unknown as Record<string, Record<string, unknown>>;
  for (const [gw, fields] of Object.entries(SECRET_FIELDS)) for (const f of fields) p[gw][f] = decryptSecret(String(p[gw][f] ?? ''));
  return { ...s, payments: p as unknown as StoreSettings['payments'] };
}

/** Settings for the admin form: secrets replaced by a flag saying whether one is saved. */
export async function getSettingsForAdmin() {
  const s = await loadRaw();
  const p = structuredClone(s.payments) as unknown as Record<string, Record<string, unknown>>;
  const saved: Record<string, boolean> = {};
  for (const [gw, fields] of Object.entries(SECRET_FIELDS)) for (const f of fields) { saved[`${gw}.${f}`] = !!p[gw][f]; p[gw][f] = ''; }
  return { ...s, payments: p as unknown as StoreSettings['payments'], secretSaved: saved };
}

export const getPublicSettings = unstable_cache(
  async (): Promise<PublicSettings> => {
    const s = await loadRaw();
    const pm: PublicSettings['paymentMethods'] = [];
    const p = s.payments;
    if (p.cod.enabled) pm.push({ id: 'cod', label: p.cod.label || PAYMENT_LABEL.cod });
    if (p.bkash.enabled && p.bkash.appKey) pm.push({ id: 'bkash', label: PAYMENT_LABEL.bkash });
    if (p.nagad.enabled && p.nagad.merchantId) pm.push({ id: 'nagad', label: PAYMENT_LABEL.nagad });
    if (p.sslcommerz.enabled && p.sslcommerz.storeId) pm.push({ id: 'sslcommerz', label: PAYMENT_LABEL.sslcommerz });
    if (p.bank.enabled) pm.push({ id: 'bank', label: p.bank.label || PAYMENT_LABEL.bank, details: p.bank.details });
    if (p.credit.enabled) pm.push({ id: 'credit', label: p.credit.label || PAYMENT_LABEL.credit });
    return { store: s.store, delivery: s.delivery, chat: s.chat, seo: s.seo, paymentMethods: pm };
  },
  ['public-settings-v1'],
  { tags: [SETTINGS_TAG], revalidate: 600 },
);

/** Saves one section. For secret fields an empty value keeps the saved secret. */
export async function saveSection<K extends Section>(section: K, value: StoreSettings[K]) {
  const pool = getPool();
  if (!pool) throw new Error('Database not connected');
  let toStore: unknown = value;
  if (section === 'payments') {
    const current = (await loadRaw()).payments as unknown as Record<string, Record<string, unknown>>;
    const next = structuredClone(value) as unknown as Record<string, Record<string, unknown>>;
    for (const [gw, fields] of Object.entries(SECRET_FIELDS)) {
      for (const f of fields) {
        const v = String(next[gw][f] ?? '');
        next[gw][f] = v ? encryptSecret(v) : current[gw]?.[f] ?? '';
      }
    }
    toStore = next;
  }
  await pool.query('INSERT INTO settings (setting_key, value) VALUES (?,?) ON DUPLICATE KEY UPDATE value = VALUES(value)', [section, JSON.stringify(toStore)]);
}

export interface DeliveryArea { id: number; name: string; nameBn: string; fee: number; minOrder: number; isActive: boolean; sortOrder: number }

export async function listDeliveryAreas(includeInactive = false): Promise<DeliveryArea[]> {
  const pool = getPool();
  if (!pool) return [];
  const [rows] = await pool.query<RowDataPacket[]>(`SELECT * FROM delivery_areas ${includeInactive ? '' : 'WHERE is_active = 1'} ORDER BY sort_order, name`);
  return rows.map((r) => ({ id: r.id, name: r.name, nameBn: r.name_bn, fee: r.fee, minOrder: r.min_order, isActive: !!r.is_active, sortOrder: r.sort_order }));
}

export const getDeliveryAreas = unstable_cache(() => listDeliveryAreas(false), ['delivery-areas-v1'], { tags: [SETTINGS_TAG], revalidate: 600 });
