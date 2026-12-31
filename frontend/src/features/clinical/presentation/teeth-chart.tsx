'use client';

import clsx from 'clsx';
import { useState } from 'react';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { SelectField, TextAreaField } from '@/shared/components/ui/field';
import { Modal } from '@/shared/components/ui/modal';
import { ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import { formatDate } from '@/shared/utils/format';
import {
  LOWER_TEETH,
  SURFACES,
  TOOTH_STATUSES,
  UPPER_TEETH,
  type Surface,
  type ToothRecord,
  type ToothStatus,
  toothStatusTone,
} from '../domain/clinical';
import { useSaveTooth, useTeeth } from './hooks';

export function TeethChart({ patientId }: { patientId: string }) {
  const teeth = useTeeth(patientId);
  const [selected, setSelected] = useState<number | null>(null);

  if (teeth.isLoading) return <Spinner />;
  if (teeth.error) return <ErrorState error={teeth.error} onRetry={() => teeth.refetch()} />;

  // Teeth that were never recorded are simply absent: they count as healthy.
  const byNumber = new Map((teeth.data ?? []).map((t) => [t.toothNumber, t]));
  const statusOf = (n: number): ToothStatus => byNumber.get(n)?.status ?? 'healthy';
  const recorded = [...(teeth.data ?? [])]
    .filter((t) => t.status !== 'healthy' || t.surfaces.length > 0 || t.notes)
    .sort((a, b) => b.recordedAt.localeCompare(a.recordedAt));

  return (
    <Card>
      <div className="grid lg:grid-cols-[1.1fr_1fr]">
        <div className="border-b border-line p-5 lg:border-b-0 lg:border-r">
          <h2 className="mb-2 text-center text-sm font-semibold text-muted">Odontogram</h2>
          <Odontogram statusOf={statusOf} onSelect={setSelected} />
          <Legend />
        </div>
        <div className="p-5">
          <h2 className="mb-4 text-sm font-semibold text-muted">Recorded findings</h2>
          {recorded.length === 0 ? (
            <p className="text-sm text-muted">All teeth are healthy. Select a tooth to record a finding.</p>
          ) : (
            <ol className="relative space-y-4 border-l border-line pl-5">
              {recorded.map((t) => (
                <li key={t.id} className="relative">
                  <span aria-hidden className={clsx('absolute -left-[26px] top-1 size-3 rounded-full border-2 border-surface', dotClass[t.status])} />
                  <button type="button" onClick={() => setSelected(t.toothNumber)} className="block w-full rounded-xl p-2 text-left hover:bg-paper">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold">Tooth {t.toothNumber}</span>
                      <Badge tone={toothStatusTone[t.status]}>{humanize(t.status)}</Badge>
                    </div>
                    {t.surfaces.length > 0 && <p className="mt-0.5 text-xs text-muted">{t.surfaces.map(humanize).join(', ')}</p>}
                    {t.notes && <p className="mt-1 rounded-lg bg-paper px-2 py-1 text-xs">{t.notes}</p>}
                    <p className="mt-1 text-xs text-muted">{formatDate(t.recordedAt)}</p>
                  </button>
                </li>
              ))}
            </ol>
          )}
        </div>
      </div>
      <Modal open={selected !== null} title={`Tooth ${selected ?? ''}`} onClose={() => setSelected(null)}>
        {selected !== null && (
          <ToothEditor patientId={patientId} num={selected} record={byNumber.get(selected)} onDone={() => setSelected(null)} />
        )}
      </Modal>
    </Card>
  );
}

const dotClass: Record<ToothStatus, string> = {
  healthy: 'bg-ok',
  treatment_needed: 'bg-bad',
  in_treatment: 'bg-warn',
  completed: 'bg-info',
  missing: 'bg-muted',
  extracted: 'bg-muted',
};

const fillClass: Record<ToothStatus, string> = {
  healthy: 'fill-ok-soft stroke-ok/50',
  treatment_needed: 'fill-bad-soft stroke-bad',
  in_treatment: 'fill-warn-soft stroke-warn',
  completed: 'fill-info-soft stroke-info',
  missing: 'fill-soft stroke-muted/40 [stroke-dasharray:3_2]',
  extracted: 'fill-soft stroke-muted/40 [stroke-dasharray:3_2]',
};

/** Tooth width by type, so molars look like molars and incisors like incisors. */
function toothWidth(n: number): number {
  const pos = n <= 16 ? n : 33 - n; // mirror the lower arch onto 1..16
  if (pos <= 3 || pos >= 14) return 30; // molars
  if (pos <= 5 || pos >= 12) return 24; // premolars
  if (pos === 6 || pos === 11) return 23; // canines
  return 19; // incisors
}

function Odontogram({ statusOf, onSelect }: { statusOf(n: number): ToothStatus; onSelect(n: number): void }) {
  const W = 420;
  const cx = W / 2;
  const rx = 160;
  const ry = 135;

  const place = (arch: 'upper' | 'lower', n: number, index: number) => {
    const t = index / 15;
    const theta = Math.PI - t * Math.PI; // 180deg (left) -> 0deg (right)
    const deg = (theta * 180) / Math.PI;
    const baseY = arch === 'upper' ? 160 : 190;
    const x = cx + rx * Math.cos(theta);
    const y = arch === 'upper' ? baseY - ry * Math.sin(theta) + 0 : baseY + ry * Math.sin(theta);
    const rot = arch === 'upper' ? 90 - deg : deg - 90;
    return { n, x, y, rot };
  };

  const teeth = [
    ...UPPER_TEETH.map((n, i) => place('upper', n, i)),
    ...LOWER_TEETH.map((n, i) => place('lower', n, i)),
  ];

  return (
    <svg viewBox={`0 0 ${W} 350`} className="mx-auto h-auto w-full max-w-md" role="group" aria-label="Teeth chart">
      <text x={cx} y={178} textAnchor="middle" className="fill-muted/50 text-[9px] uppercase tracking-widest">
        Upper · Lower
      </text>
      {teeth.map(({ n, x, y, rot }) => {
        const w = toothWidth(n);
        const status = statusOf(n);
        return (
          <g
            key={n}
            transform={`translate(${x} ${y}) rotate(${rot})`}
            role="button"
            tabIndex={0}
            aria-label={`Tooth ${n}, ${humanize(status)}`}
            className="cursor-pointer outline-none transition-opacity hover:opacity-80 focus-visible:[&>rect]:stroke-2"
            onClick={() => onSelect(n)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(n);
              }
            }}
          >
            <rect x={-w / 2} y={-15} width={w} height={30} rx={w / 3.2} className={clsx('stroke-[1.5]', fillClass[status])} />
            <text transform={`rotate(${-rot})`} textAnchor="middle" y={3.5} className="pointer-events-none fill-ink text-[9px] font-semibold">
              {n}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

function Legend() {
  return (
    <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
      {TOOTH_STATUSES.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={clsx('inline-block size-2.5 rounded-full', dotClass[s])} />
          {humanize(s)}
        </li>
      ))}
    </ul>
  );
}

function ToothEditor({
  patientId,
  num,
  record,
  onDone,
}: {
  patientId: string;
  num: number;
  record?: ToothRecord;
  onDone(): void;
}) {
  const save = useSaveTooth(patientId);
  const canWrite = useCan('clinical.write');
  const { writable } = useAuth();
  const [status, setStatus] = useState<ToothStatus>(record?.status ?? 'healthy');
  const [surfaces, setSurfaces] = useState<Surface[]>(record?.surfaces ?? []);
  const [notes, setNotes] = useState(record?.notes ?? '');
  const editable = canWrite && writable;

  const toggle = (s: Surface) => setSurfaces((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        try {
          await save.mutateAsync({ num, status, surfaces, notes });
          onDone();
        } catch {
          /* shown through save.error */
        }
      }}
    >
      <FormError error={save.error} />
      <SelectField label="Status" value={status} disabled={!editable} onChange={(e) => setStatus(e.target.value as ToothStatus)}>
        {TOOTH_STATUSES.map((s) => (
          <option key={s} value={s}>
            {humanize(s)}
          </option>
        ))}
      </SelectField>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium">Affected surfaces</legend>
        <div className="flex flex-wrap gap-2">
          {SURFACES.map((s) => (
            <label
              key={s}
              className={clsx(
                'cursor-pointer rounded-full border px-3 py-1 text-xs font-medium',
                surfaces.includes(s) ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line text-muted',
              )}
            >
              <input
                type="checkbox"
                className="sr-only"
                checked={surfaces.includes(s)}
                disabled={!editable}
                onChange={() => toggle(s)}
              />
              {humanize(s)}
            </label>
          ))}
        </div>
      </fieldset>
      <TextAreaField label="Notes" value={notes} disabled={!editable} onChange={(e) => setNotes(e.target.value)} />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Close
        </Button>
        {editable && (
          <Button type="submit" loading={save.isPending}>
            Save tooth
          </Button>
        )}
      </div>
    </form>
  );
}
