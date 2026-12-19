import type { Metadata } from 'next';
import Link from 'next/link';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = { title: 'Terms of Use', alternates: { canonical: '/legal/terms-of-use' } };

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms of Use"
      titleBn="ব্যবহারের শর্তাবলী"
      intro={<p>These terms apply to everyone who uses RestaurantBazar.com (“RestaurantBazar”, “we”, “us”) to browse, register or order food supplies for a restaurant, café, cloud kitchen or other food business.</p>}
      sections={[
        { title: 'Acceptance of terms', body: <p>By using the website or placing an order you agree to these Terms of Use, our <Link className="font-semibold text-chili-600 underline" href="/legal/privacy-policy">Privacy Policy</Link> and our <Link className="font-semibold text-chili-600 underline" href="/legal/refund-policy">Refund Policy</Link>. If you do not agree, please do not use our services.</p> },
        { title: 'Who can use RestaurantBazar', body: <ul><li>You must be at least 18 years old and able to enter into a contract under the laws of Bangladesh.</li><li>If you order for a business, you confirm that you are allowed to order on its behalf.</li><li>Keep your account password private. You are responsible for orders placed from your account.</li></ul> },
        { title: 'Orders', body: <ul><li>An order is a request to buy. It is accepted when our team confirms it by phone or changes its status to “Confirmed”.</li><li>We may decline or cancel an order, for example when an item is out of stock, a price was shown in error, or delivery to your area is not possible. If you already paid, we refund you in full.</li><li>Some items have a minimum order quantity, shown on the product page.</li></ul> },
        { title: 'Prices and payment', body: <ul><li>Prices are in Bangladeshi Taka (BDT) and can change without notice. The price that applies is the one confirmed for your order.</li><li>Delivery charges are shown at checkout. Orders above the free-delivery amount are delivered free within our delivery area.</li><li>We accept cash on delivery, bKash, Nagad and bank transfer. Business customers may be offered credit terms in writing.</li></ul> },
        { title: 'Delivery', body: <ul><li>We deliver within the areas shown at checkout. Delivery times are estimates and may change because of traffic, weather or supplier delays.</li><li>Someone must be available at the address to receive the order and check it. Please check chilled and frozen items at the time of delivery.</li></ul> },
        { title: 'Product information', body: <p>We try to show product names, pack sizes, images and descriptions accurately. Packaging, labels and origin may change from the manufacturer’s side. Always read the label for ingredients, allergens and storage instructions before use.</p> },
        { title: 'Acceptable use', body: <ul><li>Do not misuse the website, try to access other people’s accounts, or interfere with its security or operation.</li><li>Do not copy our content, prices or product data for commercial use without our written permission.</li></ul> },
        { title: 'Intellectual property', body: <p>The RestaurantBazar name, logo, design and content belong to RestaurantBazar or its licensors. Brand names and trademarks of products belong to their owners.</p> },
        { title: 'Limitation of liability', body: <p>To the extent allowed by law, we are not liable for indirect or consequential losses, such as loss of business or profit. Our total liability for an order is limited to the amount you paid for that order.</p> },
        { title: 'Suspension and termination', body: <p>We may suspend or close an account that breaks these terms, misuses the service or has unpaid dues. You can ask us to close your account at any time.</p> },
        { title: 'Governing law', body: <p>These terms are governed by the laws of Bangladesh. Any dispute will be handled by the courts of Dhaka.</p> },
        { title: 'Changes to these terms', body: <p>We may update these terms from time to time. The new version is posted on this page with a new “Last updated” date and applies to orders placed after that date.</p> },
      ]}
    />
  );
}
