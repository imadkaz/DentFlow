"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useCurrentMembership } from "@/context/membership-context";
import { teethApi } from "@/lib/api";
import { queryKeys } from "@/lib/query-keys";
import { TOOTH_STATUSES, TOOTH_SURFACES, type ToothStatus, type ToothSurface } from "@/types";

const UPPER = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16];
const LOWER = [32, 31, 30, 29, 28, 27, 26, 25, 24, 23, 22, 21, 20, 19, 18, 17];

const statusClass: Record<ToothStatus, string> = {
  healthy: "bg-surface border-accent-text/40",
  treatment_needed: "bg-warning-soft border-warning",
  in_treatment: "bg-accent/20 border-accent",
  completed: "bg-primary-soft border-accent-text",
  missing: "bg-border border-muted",
  extracted: "bg-border border-dashed border-muted",
};

const statusIcon: Record<ToothStatus, string> = {
  healthy: "●",
  treatment_needed: "!",
  in_treatment: "…",
  completed: "✓",
  missing: "×",
  extracted: "−",
};

export function DentalChart({
  patientId,
  canEdit,
}: {
  patientId: string;
  canEdit: boolean;
}) {
  const { clinicId } = useCurrentMembership();
  const [selected, setSelected] = useState<number | null>(null);
  const qc = useQueryClient();

  const teeth = useQuery({
    queryKey: queryKeys.teeth(clinicId ?? "", patientId),
    queryFn: () => teethApi.list(patientId, clinicId!),
    enabled: Boolean(clinicId),
  });

  const byNum = useMemo(() => {
    const map = new Map<number, NonNullable<typeof teeth.data>[number]>();
    teeth.data?.forEach((t) => map.set(t.tooth_num, t));
    return map;
  }, [teeth.data]);

  const save = useMutation({
    mutationFn: (payload: {
      num: number;
      status: ToothStatus;
      surfaces: ToothSurface[];
      notes: string;
    }) =>
      teethApi.upsert(
        patientId,
        payload.num,
        {
          status: payload.status,
          surfaces: payload.surfaces,
          notes: payload.notes || null,
        },
        clinicId!,
      ),
    onSuccess: () => {
      toast.success("Tooth record saved");
      void qc.invalidateQueries({
        queryKey: queryKeys.teeth(clinicId!, patientId),
      });
    },
    onError: () => toast.error("Could not save tooth"),
  });

  const panelTooth = selected ? byNum.get(selected) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div>
        <legend className="mb-3 flex flex-wrap gap-3 text-xs text-muted">
          {TOOTH_STATUSES.map((s) => (
            <span key={s} className="inline-flex items-center gap-1 capitalize">
              <span aria-hidden>{statusIcon[s]}</span> {s.replaceAll("_", " ")}
            </span>
          ))}
        </legend>
        <ToothRow
          nums={UPPER}
          byNum={byNum}
          selected={selected}
          onSelect={setSelected}
        />
        <ToothRow
          nums={LOWER}
          byNum={byNum}
          selected={selected}
          onSelect={setSelected}
        />
      </div>

      <aside
        className="rounded-2xl border border-border bg-surface p-4"
        aria-labelledby="tooth-panel-title"
      >
        <h2 id="tooth-panel-title" className="font-heading text-sm font-semibold">
          {selected ? `Tooth ${selected}` : "Select a tooth"}
        </h2>
        {selected && canEdit ? (
          <ToothPanel
            key={selected}
            toothNum={selected}
            initial={{
              status: panelTooth?.status ?? "healthy",
              surfaces: panelTooth?.surfaces ?? [],
              notes: panelTooth?.notes ?? "",
            }}
            recordedAt={panelTooth?.recorded_at}
            onSave={(v) => save.mutate({ num: selected, ...v })}
            pending={save.isPending}
          />
        ) : selected ? (
          <p className="mt-2 text-sm text-muted">View only for your role.</p>
        ) : (
          <p className="mt-2 text-sm text-muted">Use keyboard or click a tooth.</p>
        )}
      </aside>
    </div>
  );
}

function ToothRow({
  nums,
  byNum,
  selected,
  onSelect,
}: {
  nums: number[];
  byNum: Map<number, { status: ToothStatus }>;
  selected: number | null;
  onSelect: (n: number) => void;
}) {
  return (
    <ToothArch role="list" aria-label="Dental arch">
      {nums.map((num) => {
        const status = byNum.get(num)?.status ?? "healthy";
        return (
          <button
            key={num}
            type="button"
            role="listitem"
            className={`m-0.5 flex h-11 w-9 flex-col items-center justify-center rounded-lg border text-xs font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent ${
              statusClass[status]
            } ${selected === num ? "ring-2 ring-accent" : ""}`}
            onClick={() => onSelect(num)}
            aria-label={`Tooth ${num}, ${status.replaceAll("_", " ")}`}
            aria-pressed={selected === num}
          >
            <span aria-hidden className="text-[10px]">
              {statusIcon[status]}
            </span>
            <span className="font-mono text-[10px] text-muted">{num}</span>
          </button>
        );
      })}
    </ToothArch>
  );
}

function ToothArch({
  children,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className="mb-2 flex flex-wrap justify-center gap-0.5" {...props}>
      {children}
    </div>
  );
}

function ToothPanel({
  toothNum,
  initial,
  recordedAt,
  onSave,
  pending,
}: {
  toothNum: number;
  initial: { status: ToothStatus; surfaces: ToothSurface[]; notes: string };
  recordedAt?: string;
  onSave: (v: { status: ToothStatus; surfaces: ToothSurface[]; notes: string }) => void;
  pending: boolean;
}) {
  const [status, setStatus] = useState(initial.status);
  const [surfaces, setSurfaces] = useState<ToothSurface[]>(initial.surfaces);
  const [notes, setNotes] = useState(initial.notes);

  return (
    <div className="mt-4 space-y-3 text-sm">
      <label className="block">
        <span className="font-medium">Status</span>
        <select
          className="mt-1 h-10 w-full rounded-xl border border-border bg-background px-2"
          value={status}
          onChange={(e) => setStatus(e.target.value as ToothStatus)}
        >
          {TOOTH_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
      </label>
      <fieldset>
        <legend className="font-medium">Surfaces</legend>
        <div className="mt-2 flex flex-wrap gap-2">
          {TOOTH_SURFACES.map((s) => {
            const on = surfaces.includes(s);
            return (
              <button
                key={s}
                type="button"
                className={`rounded-lg border px-2 py-1 text-xs capitalize ${
                  on ? "border-accent bg-accent/10" : "border-border"
                }`}
                onClick={() =>
                  setSurfaces((prev) =>
                    on ? prev.filter((x) => x !== s) : [...prev, s],
                  )
                }
              >
                {s}
              </button>
            );
          })}
        </div>
      </fieldset>
      <label className="block">
        <span className="font-medium">Notes</span>
        <textarea
          className="mt-1 min-h-[80px] w-full rounded-xl border border-border bg-background px-3 py-2"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
      </label>
      {recordedAt ? (
        <p className="text-xs text-muted">
          Last recorded {new Date(recordedAt).toLocaleString()}
        </p>
      ) : null}
      <Button
        type="button"
        disabled={pending}
        onClick={() => onSave({ status, surfaces, notes })}
      >
        Save tooth {toothNum}
      </Button>
    </div>
  );
}

import type React from "react";