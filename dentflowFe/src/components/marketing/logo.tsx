import Link from "next/link";
import { Activity } from "lucide-react";
import { cn } from "@/lib/cn";

export function Logo({
  className,
  tone = "light",
}: {
  className?: string;
  tone?: "light" | "dark";
}) {
  const onDark = tone === "dark";

  return (
    <Link
      href="/"
      className={cn(
        "flex items-center gap-2.5 no-underline hover:no-underline",
        onDark ? "text-white" : "text-[#132325]",
        className,
      )}
    >
      <span
        className={cn(
          "flex size-8 items-center justify-center rounded-xl text-white",
          onDark ? "bg-white/10 ring-1 ring-white/15" : "bg-[#115E59]",
        )}
      >
        <Activity className="size-4" aria-hidden />
      </span>
      <span className="font-heading text-base font-semibold leading-none">
        DentFlow
      </span>
    </Link>
  );
}
