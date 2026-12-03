import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export function ToneBadge({
  tone,
  children,
}: {
  tone: "mint" | "amber";
  children: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium",
        tone === "mint"
          ? "bg-[#E7F2F0] text-[#115E59]"
          : "bg-[#FEF6E7] text-[#9A6715]",
      )}
    >
      {children}
    </span>
  );
}
