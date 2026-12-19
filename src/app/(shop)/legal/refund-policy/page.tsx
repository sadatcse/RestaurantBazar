import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = { title: 'Refund Policy', alternates: { canonical: '/legal/refund-policy' } };

export default function RefundPage() {
  return (
    <LegalPage
      title="Refund Policy"
      titleBn="রিফান্ড নীতি"
      intro={<p>We want every delivery to be right for your kitchen. This policy explains when you can return items, cancel an order and get your money back.</p>}
      sections={[
        { title: 'Check your order at delivery', body: <p>Please check the items, quantities, pack sizes and expiry dates when the order arrives, in front of the delivery person. Chilled and frozen items (cheese, butter, frozen snacks) must be checked and reported at delivery.</p> },
        { title: 'When we accept returns', body: <><ul><li>The item is damaged, leaking or broken.</li><li>You received a wrong item, wrong pack size or wrong quantity.</li><li>The item is expired or past its best-before date on delivery.</li></ul><p>Report the problem at delivery, or within <b>24 hours</b> for dry and canned items, with a photo of the item and label.</p></> },
        { title: 'Items we cannot take back', body: <ul><li>Opened, used or partly used items, unless they were faulty.</li><li>Chilled or frozen items that were not reported at delivery.</li><li>Items damaged after delivery because of storage or handling.</li><li>Items ordered specially for you on request, unless they were faulty.</li></ul> },
        { title: 'Cancelling an order', body: <ul><li>You can cancel free of charge while the order status is “Pending”, from your account or by calling us.</li><li>Once the order is out for delivery, a cancellation may carry the delivery charge.</li></ul> },
        { title: 'How refunds are paid', body: <ul><li>For approved returns we replace the item, give store credit, or refund the money — whichever you prefer, subject to stock.</li><li>Refunds are sent to the original payment method (bKash, Nagad or bank) within <b>3–7 working days</b> after approval. Cash-on-delivery orders are refunded by bKash, Nagad or bank transfer.</li></ul> },
        { title: 'How to request a refund', body: <p>Call +880 1700-000000 or email <a className="font-semibold text-chili-600 underline" href="mailto:hello@restaurantbazar.com">hello@restaurantbazar.com</a> with your order number, the item and a photo. We reply within one working day.</p> },
      ]}
    />
  );
}
