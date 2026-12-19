import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/LegalPage';

export const metadata: Metadata = { title: 'Privacy Policy', alternates: { canonical: '/legal/privacy-policy' } };

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      titleBn="গোপনীয়তা নীতি"
      intro={<p>This policy explains what information RestaurantBazar collects when you use our website and services, how we use it and the choices you have.</p>}
      sections={[
        { title: 'Information we collect', body: <ul><li><b>Account and order details:</b> your name, restaurant or business name, mobile number, email (optional), delivery area and address, and order history.</li><li><b>Payment details:</b> the payment method you choose. We do not store card numbers or mobile-wallet PINs.</li><li><b>Technical data:</b> basic device and browser information, IP address and pages visited, used for security and to improve the site.</li></ul> },
        { title: 'How we use your information', body: <ul><li>To process, confirm and deliver your orders and contact you about them.</li><li>To manage your account, invoices and any credit terms.</li><li>To prevent fraud and keep the service secure.</li><li>To send offers and updates, only if you agree. You can opt out at any time.</li></ul> },
        { title: 'Cookies and local storage', body: <p>We use a secure sign-in cookie to keep you logged in, and your browser’s local storage to remember your cart and theme choice. These are needed for the site to work. We do not use them to sell your data.</p> },
        { title: 'Sharing your information', body: <><ul><li>With delivery staff and partners, only the details needed to deliver your order.</li><li>With payment providers (such as bKash or Nagad) to process payments.</li><li>With authorities, when required by Bangladeshi law.</li></ul><p>We do not sell your personal information.</p></> },
        { title: 'Data retention', body: <p>We keep order and invoice records for as long as needed for accounting and legal purposes. You can ask us to delete your account; we will remove personal details we are not required to keep.</p> },
        { title: 'Security', body: <p>Passwords are stored as strong one-way hashes, sign-in cookies are protected, and access to customer data is limited to staff who need it. No system is completely secure, so please keep your password private.</p> },
        { title: 'Your choices and rights', body: <p>You can view and update your profile in your account, ask for a copy of your data, ask us to correct or delete it, or withdraw consent to marketing messages by contacting us.</p> },
        { title: 'Children', body: <p>Our services are for businesses and adults. We do not knowingly collect information from anyone under 18.</p> },
        { title: 'Changes to this policy', body: <p>We may update this policy. The new version is posted on this page with a new “Last updated” date.</p> },
        { title: 'Contact', body: <p>For privacy questions, email <a className="font-semibold text-chili-600 underline" href="mailto:hello@restaurantbazar.com">hello@restaurantbazar.com</a> or call +880 1700-000000.</p> },
      ]}
    />
  );
}
