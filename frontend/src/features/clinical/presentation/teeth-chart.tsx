'use client';

import clsx from 'clsx';
import { useState } from 'react';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card, CardBody } from '@/shared/components/ui/card';
import { SelectField, TextAreaField } from '@/shared/components/ui/field';
import { Modal } from '@/shared/components/ui/modal';
import { ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import {
  LOWER_TEETH,
  SURFACES,
  TOOTH_STATUSES,
  UPPER_TEETH,
  type Surface,
  type ToothRecord,
  type ToothStatus,
} from '../domain/clinical';
import { useSaveTooth, useTeeth } from './hooks';

const toneClass: Record<ToothStatus, string> = {
  healthy: 'border-ok/40 bg-ok-soft text-ok',
  treatment_needed: 'border-bad/50 bg-bad-soft text-bad',
  in_treatment: 'border-warn/50 bg-warn-soft text-warn',
  completed: 'border-info/40 bg-info-soft text-info',
  missing: 'border-line bg-soft text-muted line-through',
  extracted: 'border-line bg-soft text-muted line-through',
};

export function TeethChart({ patientId }: { patientId: string }) {
  const teeth = useTeeth(patientId);
  const [selected, setSelected] = useState<number | null>(null);

  if (teeth.isLoading) return <Spinner />;
  if (teeth.error) return <ErrorState error={teeth.error} onRetry={() => teeth.refetch()} />;

  // Teeth that were never recorded are simply absent: they count as healthy.
  const byNumber = new Map((teeth.data ?? []).map((t) => [t.toothNumber, t]));
  const statusOf = (n: number): ToothStatus => byNumber.get(n)?.status ?? 'healthy';

  return (
    <Card>
      <CardBody className="space-y-6">
        <Arch label="Upper" numbers={UPPER_TEETH} statusOf={statusOf} onSelect={setSelected} />
        <Arch label="Lower" numbers={LOWER_TEETH} statusOf={statusOf} onSelect={setSelected} />
        <Legend />
      </CardBody>
      <Modal open={selected !== null} title={`Tooth ${selected ?? ''}`} onClose={() => setSelected(null)}>
        {selected !== null && (
          <ToothEditor
            patientId={patientId}
            num={selected}
            record={byNumber.get(selected)}
            onDone={() => setSelected(null)}
          />
        )}
      </Modal>
    </Card>
  );
}

function Arch({
  label,
  numbers,
  statusOf,
  onSelect,
}: {
  label: string;
  numbers: number[];
  statusOf(n: number): ToothStatus;
  onSelect(n: number): void;
}) {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
      <div className="grid grid-cols-8 gap-1.5 sm:grid-cols-16">
        {numbers.map((n) => {
          const status = statusOf(n);
          return (
            <button
              key={n}
              type="button"
              onClick={() => onSelect(n)}
              aria-label={`Tooth ${n}, ${humanize(status)}`}
              className={clsx(
                'flex aspect-[3/4] items-center justify-center rounded-lg border text-xs font-semibold transition-transform hover:-translate-y-0.5',
                toneClass[status],
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Legend() {
  return (
    <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
      {TOOTH_STATUSES.map((s) => (
        <li key={s} className="flex items-center gap-1.5">
          <span className={clsx('inline-block size-3 rounded border', toneClass[s])} />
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
