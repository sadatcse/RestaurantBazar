import { Header } from '@/components/layout/Header';
import { Sidebar } from '@/components/layout/Sidebar';
import { Footer } from '@/components/layout/Footer';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { FloatingCart } from '@/components/cart/FloatingCart';
import { ChatWidget } from '@/components/layout/ChatWidget';
import { getPublicSettings } from '@/lib/server/settings';

// Pages read the catalog from MySQL at request time (cached), so nothing touches the DB during `next build`.
export const dynamic = 'force-dynamic';

export default async function ShopLayout({ children }: { children: React.ReactNode }) {
  const { chat, delivery } = await getPublicSettings();
  return (
    <>
      <Header />
      <div className="shell flex gap-6">
        <Sidebar />
        <main id="main" tabIndex={-1} className="min-w-0 flex-1 py-5 pb-24 focus:outline-none lg:pb-5">{children}</main>
      </div>
      <Footer />
      <CartDrawer freeFrom={delivery.freeDeliveryFrom} />
      <FloatingCart />
      {chat.whatsappEnabled && chat.whatsappNumber && <ChatWidget number={chat.whatsappNumber} message={chat.whatsappMessage} messengerUrl={chat.messengerUrl} />}
    </>
  );
}
