'use server';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { assertAdmin, normalizePhone } from '@/lib/server/auth';
import { getPool } from '@/lib/server/db';
import { hashPassword } from '@/lib/server/password';
import { moveStock } from '@/lib/server/inventory';
import { addCustomerEntry, addVendorEntry } from '@/lib/server/ledger';
import { bool, catalogChanged, int, str, tkToPoisha, type ActionState } from './common';

const PHONE = /^01[3-9]\d{8}$/;

// ───────────── Vendors ─────────────

export async function saveVendorAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id') || null;
  const name = str(f, 'name', 120);
  if (name.length < 2) return { errors: { name: 'Enter the vendor name' } };
  const vals = [name, str(f, 'company', 160), normalizePhone(str(f, 'phone', 20)), str(f, 'email', 190), str(f, 'address', 500), str(f, 'note', 500), bool(f, 'isActive') || !id ? 1 : 0];
  let vendorId = id;
  if (id) await pool.query('UPDATE vendors SET name=?, company=?, phone=?, email=?, address=?, note=?, is_active=? WHERE id = ?', [...vals, id]);
  else { const [r] = await pool.query<ResultSetHeader>('INSERT INTO vendors (name, company, phone, email, address, note, is_active) VALUES (?,?,?,?,?,?,?)', vals); vendorId = r.insertId; }
  const products = f.getAll('products').map(String).filter(Boolean).slice(0, 500);
  await pool.query('DELETE FROM vendor_products WHERE vendor_id = ?', [vendorId]);
  for (const p of products) await pool.query('INSERT IGNORE INTO vendor_products (vendor_id, product_id) VALUES (?,?)', [vendorId, p]);
  redirect(`/admin/vendors/${vendorId}?saved=1`);
}

export async function vendorPaymentAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const vendorId = int(f, 'vendorId');
  const amount = tkToPoisha(f.get('amount'));
  if (!amount || Number.isNaN(amount)) return { message: 'Enter an amount' };
  const type = str(f, 'type') === 'adjustment' ? 'adjustment' : 'payment';
  await addVendorEntry(getPool()!, { vendorId, type, debit: amount, method: str(f, 'method', 20) || 'cash', note: str(f, 'note', 200), by: admin.id });
  revalidatePath(`/admin/vendors/${vendorId}`);
  return { ok: true, message: 'Payment recorded.' };
}

/** Purchase bill: adds stock for every line and posts the bill (and any payment) to the vendor ledger. */
export async function savePurchaseAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const pool = getPool()!;
  const vendorId = int(f, 'vendorId');
  const billDate = str(f, 'billDate', 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(billDate)) return { message: 'Choose the bill date' };
  const variantIds = f.getAll('p_variant').map((v) => Number(v));
  const qtys = f.getAll('p_qty').map((v) => Math.floor(Number(v)));
  const costs = f.getAll('p_cost').map((v) => tkToPoisha(v));
  const lines = variantIds.map((v, i) => ({ variantId: v, qty: qtys[i], cost: costs[i] })).filter((l) => l.variantId && l.qty > 0);
  if (!lines.length) return { message: 'Add at least one product with quantity' };
  if (lines.some((l) => l.cost === null || Number.isNaN(l.cost))) return { message: 'Enter the unit cost for every line' };
  const discount = tkToPoisha(f.get('discount')) ?? 0;
  const paid = tkToPoisha(f.get('paid')) ?? 0;
  if (Number.isNaN(discount) || Number.isNaN(paid)) return { message: 'Check discount and paid amounts' };

  const conn = await pool.getConnection();
  let purchaseId = 0;
  try {
    await conn.beginTransaction();
    const [vrows] = await conn.query<RowDataPacket[]>('SELECT v.id, v.label, p.name FROM product_variants v JOIN products p ON p.id = v.product_id WHERE v.id IN (?)', [lines.map((l) => l.variantId)]);
    const subtotal = lines.reduce((s, l) => s + l.qty * (l.cost ?? 0), 0);
    const total = Math.max(0, subtotal - discount);
    const [res] = await conn.query<ResultSetHeader>(
      'INSERT INTO purchases (vendor_id, bill_no, bill_date, subtotal, discount, total, paid_amount, note, created_by) VALUES (?,?,?,?,?,?,?,?,?)',
      [vendorId, str(f, 'billNo', 60), billDate, subtotal, discount, total, Math.min(paid, total), str(f, 'note', 500), admin.id],
    );
    purchaseId = res.insertId;
    for (const l of lines) {
      const v = vrows.find((r) => r.id === l.variantId);
      if (!v) throw new Error('Unknown product');
      await conn.query('INSERT INTO purchase_items (purchase_id, variant_id, product_name, variant_label, qty, unit_cost, line_total) VALUES (?,?,?,?,?,?,?)', [purchaseId, l.variantId, v.name, v.label, l.qty, l.cost, l.qty * (l.cost ?? 0)]);
      await moveStock(conn, l.variantId, l.qty, 'purchase', { refId: purchaseId, userId: admin.id, note: `Bill ${str(f, 'billNo', 60) || purchaseId}` });
      await conn.query('UPDATE product_variants SET cost_price = ? WHERE id = ?', [l.cost, l.variantId]);
    }
    await addVendorEntry(conn, { vendorId, purchaseId, type: 'bill', credit: total, note: `Bill ${str(f, 'billNo', 60) || `#${purchaseId}`}`, by: admin.id });
    if (paid > 0) await addVendorEntry(conn, { vendorId, purchaseId, type: 'payment', debit: Math.min(paid, total), method: str(f, 'method', 20) || 'cash', note: 'Paid with bill', by: admin.id });
    await conn.commit();
  } catch (e) { await conn.rollback(); throw e; } finally { conn.release(); }
  catalogChanged();
  redirect(`/admin/vendors/${vendorId}?purchase=${purchaseId}`);
}

// ───────────── Customers ─────────────

export async function updateCustomerAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const id = int(f, 'id');
  const limit = tkToPoisha(f.get('creditLimit')) ?? 0;
  if (Number.isNaN(limit)) return { message: 'Enter a valid credit limit' };
  await getPool()!.query("UPDATE users SET credit_limit = ?, is_active = ? WHERE id = ? AND role = 'customer'", [limit, bool(f, 'isActive') ? 1 : 0, id]);
  if (!bool(f, 'isActive')) await getPool()!.query('DELETE FROM sessions WHERE user_id = ?', [id]);
  revalidatePath(`/admin/customers/${id}`);
  return { ok: true, message: 'Customer updated.' };
}

export async function customerLedgerAction(_: ActionState, f: FormData): Promise<ActionState> {
  const admin = await assertAdmin();
  const pool = getPool()!;
  const phone = normalizePhone(str(f, 'phone', 20));
  const amount = tkToPoisha(f.get('amount'));
  if (!amount || Number.isNaN(amount)) return { message: 'Enter an amount' };
  const [u] = await pool.query<RowDataPacket[]>('SELECT id FROM users WHERE phone = ?', [phone]);
  const kind = str(f, 'kind');
  if (kind === 'charge') await addCustomerEntry(pool, { userId: u[0]?.id ?? null, phone, type: 'adjustment', debit: amount, note: str(f, 'note', 200) || 'Manual charge', by: admin.id });
  else await addCustomerEntry(pool, { userId: u[0]?.id ?? null, phone, type: kind === 'adjustment' ? 'adjustment' : 'payment', credit: amount, method: str(f, 'method', 20) || 'cash', note: str(f, 'note', 200) || 'Payment received', by: admin.id });
  revalidatePath('/admin/customers', 'layout');
  return { ok: true, message: 'Entry saved.' };
}

// ───────────── Staff (delivery) ─────────────

export async function saveStaffAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id') || null;
  const name = str(f, 'name', 120);
  const phone = normalizePhone(str(f, 'phone', 20));
  const email = str(f, 'email', 190).toLowerCase();
  const password = String(f.get('password') ?? '');
  const role = str(f, 'role') === 'admin' ? 'admin' : 'delivery';
  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = 'Enter a name';
  if (!PHONE.test(phone)) errors.phone = 'Enter a valid mobile number';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email';
  if (!id && password.length < 8) errors.password = 'At least 8 characters';
  if (id && password && password.length < 8) errors.password = 'At least 8 characters';
  if (Object.keys(errors).length) return { errors };
  try {
    if (id) {
      await pool.query("UPDATE users SET name=?, phone=?, email=?, is_active=? WHERE id = ? AND role IN ('delivery','admin')", [name, phone, email || null, bool(f, 'isActive') ? 1 : 0, id]);
      if (password) { await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [await hashPassword(password), id]); await pool.query('DELETE FROM sessions WHERE user_id = ?', [id]); }
      if (!bool(f, 'isActive')) await pool.query('DELETE FROM sessions WHERE user_id = ?', [id]);
    } else {
      await pool.query('INSERT INTO users (role, name, phone, email, password_hash, must_change_password) VALUES (?,?,?,?,?,1)', [role, name, phone, email || null, await hashPassword(password)]);
    }
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return { errors: { phone: 'This mobile number or email is already used' } };
    throw e;
  }
  redirect('/admin/staff?saved=1');
}

// ───────────── Delivery areas ─────────────

export async function saveAreaAction(_: ActionState, f: FormData): Promise<ActionState> {
  await assertAdmin();
  const pool = getPool()!;
  const id = int(f, 'id') || null;
  const name = str(f, 'name', 80);
  const fee = tkToPoisha(f.get('fee')) ?? 0;
  const minOrder = tkToPoisha(f.get('minOrder')) ?? 0;
  if (name.length < 2) return { errors: { name: 'Enter the area name' } };
  if (Number.isNaN(fee) || Number.isNaN(minOrder)) return { errors: { fee: 'Enter amounts in taka' } };
  const vals = [name, str(f, 'nameBn', 120), fee, minOrder, bool(f, 'isActive') ? 1 : 0, int(f, 'sortOrder')];
  try {
    if (id) await pool.query('UPDATE delivery_areas SET name=?, name_bn=?, fee=?, min_order=?, is_active=?, sort_order=? WHERE id = ?', [...vals, id]);
    else await pool.query('INSERT INTO delivery_areas (name, name_bn, fee, min_order, is_active, sort_order) VALUES (?,?,?,?,?,?)', vals);
  } catch (e) {
    if ((e as { code?: string }).code === 'ER_DUP_ENTRY') return { errors: { name: 'This area already exists' } };
    throw e;
  }
  const { settingsChanged } = await import('./common');
  settingsChanged();
  redirect('/admin/settings/areas?saved=1');
}

export async function deleteAreaAction(f: FormData) {
  await assertAdmin();
  await getPool()!.query('DELETE FROM delivery_areas WHERE id = ?', [int(f, 'id')]);
  const { settingsChanged } = await import('./common');
  settingsChanged();
  redirect('/admin/settings/areas?deleted=1');
}
