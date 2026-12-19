import { ButtonLink } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="card grid place-items-center gap-3 p-16 text-center">
      <p className="eyebrow">404</p>
      <h1 className="text-2xl font-extrabold">Page not found</h1>
      <p className="text-sm text-muted">The product or page you are looking for is not here.</p>
      <ButtonLink href="/products">Browse products</ButtonLink>
    </div>
  );
}
