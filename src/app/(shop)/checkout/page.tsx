import type { Metadata } from 'next';
import { getPublicSettings, getDeliveryAreas } from '@/lib/server/settings';
import { CheckoutForm } from './CheckoutForm';

export const metadata: Metadata = { title: 'Checkout', robots: { index: false } };

export default async function CheckoutPage() {
  const [settings, areas] = await Promise.all([getPublicSettings(), getDeliveryAreas()]);
  return (
    <>
      <h1 className="mb-6 text-2xl font-extrabold tracking-tight sm:text-3xl">Checkout</h1>
      <CheckoutForm
        areas={areas.map((a) => ({ name: a.name, nameBn: a.nameBn, fee: a.fee, minOrder: a.minOrder }))}
        paymentMethods={settings.paymentMethods}
        freeFrom={settings.delivery.freeDeliveryFrom}
        minOrder={settings.delivery.minOrder}
        deliveryNote={settings.delivery.note}
      />
    </>
  );
}
