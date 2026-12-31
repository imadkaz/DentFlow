import Link from 'next/link';

export function Logo({ href = '/' }: { href?: string }) {
  return (
    <Link href={href} className="inline-flex items-center gap-2 font-[family-name:var(--font-display)] text-xl text-ink">
      <svg viewBox="0 0 32 32" className="size-7" aria-hidden>
        <rect width="32" height="32" rx="9" className="fill-brand" />
        <path
          d="M10 9c2-1.2 4-.6 6 .4 2-1 4-1.6 6-.4 2 1.3 1.6 4.3.8 7-.6 2-1 5.4-2.4 6.4-1.2.8-1.6-1.6-2-3.2-.4-1.2-.8-1.2-1 0-.4 1.6-.8 4-2 3.2C13 22.4 12.600 19 12 17c-.8-2.700-1.200-5.700-2-8Z"
          className="fill-white"
        />
      </svg>
      DentFlow
    </Link>
  );
}
