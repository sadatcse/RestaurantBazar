import Link from 'next/link';
import { ChevronRight } from './icons';

export function SectionHeading({ title, titleBn, href, id }: { title: string; titleBn?: string; href?: string; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <div>
        <h2 id={id} className="text-xl font-extrabold tracking-tight sm:text-2xl">{title}</h2>
        {titleBn && <p className="font-bn text-sm text-muted" lang="bn">{titleBn}</p>}
        <span className="mt-2 block h-1 w-12 rounded-full bg-gradient-to-r from-chili-500 to-primary-500" aria-hidden />
      </div>
      {href && (
        <Link href={href} className="inline-flex items-center gap-1 text-sm font-semibold text-chili-600 hover:underline dark:text-chili-400">
          See all <ChevronRight width={16} height={16} />
        </Link>
      )}
    </div>
  );
}
