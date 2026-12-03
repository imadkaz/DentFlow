import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

type Variant = "primary" | "secondary" | "ghost" | "frost";

const styles: Record<Variant, string> = {
  primary: "bg-[#115E59] px-5 text-white hover:bg-[#0D4A46]",
  secondary:
    "border border-[#D7E0DD] bg-white/90 px-5 text-[#132325] hover:bg-white",
  ghost: "px-4 text-[#132325] hover:bg-[#E7F2F0]",
  frost:
    "border border-white/20 bg-white/10 px-5 text-white backdrop-blur-md hover:bg-white/15",
};

export function PillLink({
  href,
  variant = "primary",
  children,
  className,
}: {
  href: string;
  variant?: Variant;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full text-sm font-medium no-underline hover:no-underline",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
        styles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
