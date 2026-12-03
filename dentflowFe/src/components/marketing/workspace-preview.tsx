"use client";

import { useState } from "react";
import { Calendar, ClipboardList, CreditCard, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { ToneBadge } from "./tone-badge";

export type PreviewTab = "chair" | "chart" | "bill";

export const previewTabs: { id: PreviewTab; step: string; label: string; icon: LucideIcon }[] = [
  { id: "chair", step: "01", label: "Chair board", icon: Calendar },
  { id: "chart", step: "02", label: "Chart", icon: ClipboardList },
  { id: "bill", step: "03", label: "Bill", icon: CreditCard },
];

export const previewTeeth = [14, 15, 16, 17] as const;
export type ToothNumber = (typeof previewTeeth)[number];

export const toothSummaries: Record<ToothNumber, string> = {
  14: "Composite intact",
  15: "Monitor lesion",
  16: "Crown prep",
  17: "Amalgam sealed",
};

const chartNotes: Record<ToothNumber, [string, string]> = {
  14: ["Occlusal composite on #14.", "Margins intact. No percussion tenderness."],
  15: ["Incipient lesion on #15.", "Monitor. No treatment booked today."],
  16: ["Crown prep started on #16.", "Temporary seated. Bite checked."],
  17: ["Existing amalgam on #17.", "Margins sealed. No symptoms."],
};

interface WorkspacePreviewProps {
  tab?: PreviewTab;
  onTabChange?: (tab: PreviewTab) => void;
  tooth?: ToothNumber;
  onToothChange?: (tooth: ToothNumber) => void;
  isAutoPlaying?: boolean;
  progressKey?: number;
}

export function WorkspacePreview({
  tab: controlledTab,
  onTabChange,
  tooth: controlledTooth,
  onToothChange,
  isAutoPlaying = false,
  progressKey = 0,
}: WorkspacePreviewProps) {
  const [internalTab, setInternalTab] = useState<PreviewTab>("chair");
  const [internalTooth, setInternalTooth] = useState<ToothNumber>(14);

  const tab = controlledTab ?? internalTab;
  const setTab = onTabChange ?? setInternalTab;
  const tooth = controlledTooth ?? internalTooth;
  const setTooth = onToothChange ?? setInternalTooth;

  const note = chartNotes[tooth];

  return (
    <figure className="relative overflow-hidden rounded-3xl border border-white/85 bg-white/90 shadow-[0_24px_60px_rgba(19,35,37,0.09)] backdrop-blur-md">
      <figcaption className="sr-only">
        Bright Smile Dental workspace. Switch the rail between the chair board, the chart, and the bill.
      </figcaption>

      {isAutoPlaying ? (
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 bg-[#E3ECEA]">
          <div
            key={`${tab}-${progressKey}`}
            className="animate-tab-progress h-full w-full bg-gradient-to-r from-[#115E59] to-[#299A98]"
          />
        </div>
      ) : null}

      <div className="flex min-h-[296px]">
        <div
          role="tablist"
          aria-label="Workspace preview"
          className="flex w-14 shrink-0 flex-col items-center gap-2 bg-[#132325] px-1.5 py-4"
        >
          <span
            className="mb-2 flex size-8 items-center justify-center rounded-xl bg-white/10 ring-1 ring-white/15"
            aria-hidden
          >
            <span className="size-2 rounded-full bg-[#299A98] animate-pulse-teal" />
          </span>
          {previewTabs.map((item) => {
            const Icon = item.icon;
            const selected = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                id={`preview-tab-${item.id}`}
                aria-selected={selected}
                aria-controls={`preview-panel-${item.id}`}
                onClick={() => setTab(item.id)}
                className={cn(
                  "flex size-11 items-center justify-center rounded-xl text-white/55 transition-all duration-200",
                  "hover:bg-white/10 hover:text-white",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E7F2F0]",
                  selected && "bg-white/15 text-white shadow-inner ring-1 ring-white/15",
                )}
              >
                <Icon className="size-4" aria-hidden />
                <span className="sr-only">{item.label}</span>
              </button>
            );
          })}
        </div>

        <div
          role="tabpanel"
          id={`preview-panel-${tab}`}
          aria-labelledby={`preview-tab-${tab}`}
          className="flex min-h-[296px] flex-1 flex-col p-4 sm:p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#526062]">
              Bright Smile Dental · Main office
            </p>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F2F0] px-2.5 py-0.5 font-mono text-[10px] font-medium text-[#115E59]">
              <span className="size-1.5 rounded-full bg-[#115E59]" aria-hidden />
              LIVE
            </span>
          </div>

          <div key={tab} className="animate-panel-enter flex flex-1 flex-col">
            <p className="mt-1 font-heading text-lg font-semibold text-[#132325]">
              {previewTabs.find((item) => item.id === tab)?.label}
            </p>

            {tab === "chair" ? (
              <ul className="mt-3 divide-y divide-[#E3E8E6]">
                <li className="flex items-center gap-3 py-3 transition-colors hover:bg-[#F7FAF9] rounded-xl px-2 -mx-2">
                  <span className="w-12 shrink-0 font-mono text-xs text-[#526062]">09:00</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#132325]">Maya Cohen</span>
                    <span className="block truncate text-xs text-[#526062]">
                      Hygiene · 30 min · Alex Smith
                    </span>
                  </span>
                  <ToneBadge tone="mint">Confirmed</ToneBadge>
                </li>
                <li className="flex items-center gap-3 py-3 transition-colors hover:bg-[#F7FAF9] rounded-xl px-2 -mx-2">
                  <span className="w-12 shrink-0 font-mono text-xs text-[#526062]">09:45</span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-[#132325]">Gili Cohen</span>
                    <span className="block truncate text-xs text-[#526062]">
                      Consultation · 45 min · Riley Park
                    </span>
                  </span>
                  <ToneBadge tone="amber">Waiting</ToneBadge>
                </li>
              </ul>
            ) : null}

            {tab === "chart" ? (
              <div className="mt-3">
                <p className="text-sm font-medium text-[#132325]">
                  Maya Cohen <span className="text-[#526062]">•</span> Tooth #{tooth}
                </p>
                <div className="mt-3 grid grid-cols-4 gap-2" role="group" aria-label="Teeth 14 to 17">
                  {previewTeeth.map((number) => {
                    const selected = tooth === number;
                    return (
                      <button
                        key={number}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setTooth(number)}
                        className={cn(
                          "flex h-11 items-center justify-center rounded-xl border text-sm font-medium transition-all duration-200",
                          "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]",
                          selected
                            ? "scale-[1.03] border-[#115E59] bg-[#115E59] text-white shadow-sm"
                            : "border-[#D3E4E0] bg-white text-[#132325] hover:border-[#115E59]/40 hover:bg-[#E7F2F0]",
                        )}
                      >
                        #{number}
                      </button>
                    );
                  })}
                </div>
                <p key={tooth} className="animate-panel-enter mt-3 text-sm leading-relaxed text-[#132325]">
                  <span className="block font-medium">{note[0]}</span>
                  <span className="block text-[#526062]">{note[1]}</span>
                </p>
              </div>
            ) : null}

            {tab === "bill" ? (
              <div className="mt-3 flex flex-1 flex-col">
                <ul className="divide-y divide-[#E3E8E6]">
                  <li className="flex items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-[#132325]">Root canal #14</span>
                      <span className="block font-mono text-xs text-[#526062]">$680.00</span>
                    </span>
                    <ToneBadge tone="mint">Paid</ToneBadge>
                  </li>
                  <li className="flex items-center gap-3 py-2.5">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-[#132325]">Composite filling</span>
                      <span className="block font-mono text-xs text-[#526062]">$240.00</span>
                    </span>
                    <ToneBadge tone="amber">Open</ToneBadge>
                  </li>
                </ul>
                <div className="mt-auto rounded-2xl bg-[#E7F2F0] px-4 py-2.5">
                  <p className="text-xs text-[#526062]">Balance due</p>
                  <p className="mt-0.5 font-heading text-xl font-semibold text-[#132325]">$240.00</p>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </figure>
  );
}
