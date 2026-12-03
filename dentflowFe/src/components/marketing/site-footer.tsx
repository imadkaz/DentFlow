import Link from "next/link";
import { marketingContainer, navLinks } from "./content";
import { Logo } from "./logo";

const footerLink =
  "inline-flex min-h-11 items-center text-sm text-white/75 no-underline hover:text-white hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7F2F0]";

export function SiteFooter() {
  return (
    <footer className="bg-[#132325] text-white/75">
      <div className={`${marketingContainer} grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-4 lg:py-16`}>
        <div className="sm:col-span-2">
          <Logo tone="dark" />
          <p className="mt-4 max-w-[42ch] text-sm leading-relaxed text-white/75">
            Clinic operations for the front desk, the operatory, and the ledger.
            The demo opens on Bright Smile Dental.
          </p>
        </div>
        <nav aria-label="Footer">
          <p className="text-xs font-medium uppercase tracking-wider text-white/45">Product</p>
          <ul className="mt-2">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className={footerLink}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Account">
          <p className="text-xs font-medium uppercase tracking-wider text-white/45">Account</p>
          <ul className="mt-2">
            <li>
              <Link href="/login" className={footerLink}>
                Sign in
              </Link>
            </li>
            <li>
              <Link href="/signup" className={footerLink}>
                Free demo
              </Link>
            </li>
            <li>
              <Link href="/forgot-password" className={footerLink}>
                Forgot password
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-white/10">
        <div className={`${marketingContainer} flex flex-col gap-2 py-4 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between`}>
          <p>© 2026 DentFlow</p>
          <p>Demo data. Plans are Free, Pro, and Enterprise.</p>
        </div>
      </div>
    </footer>
  );
}
