'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ChevronDown, ChevronRight, Plus } from 'lucide-react';
import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { useAuth } from '@/features/auth/presentation/auth-provider';
import { useCan } from '@/features/auth/presentation/can';
import { usePlans } from '@/features/treatment-plans/presentation/hooks';
import { Badge, humanize } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import { Card } from '@/shared/components/ui/card';
import { SelectField, TextField } from '@/shared/components/ui/field';
import { Modal } from '@/shared/components/ui/modal';
import { EmptyState, ErrorState, FormError, Spinner } from '@/shared/components/ui/states';
import { Table, Td, Th } from '@/shared/components/ui/table';
import { formatCents, formatDate, formatDateTime, parseToCents } from '@/shared/utils/format';
import {
  PAY_METHODS,
  METHODS_NEEDING_REFERENCE,
  canRecordPayment,
  canVoid,
  invoiceFormSchema,
  invoiceStatusTone,
  paymentFormSchema,
  remainingCents,
  type Invoice,
  type InvoiceFormValues,
  type PaymentFormValues,
} from '../domain/invoice';
import { useCreateInvoice, useInvoices, usePayments, useRecordPayment, useVoidInvoice } from './hooks';

export function InvoicesPanel({ patientId, currency }: { patientId: string; currency: string }) {
  const invoices = useInvoices(patientId);
  const { writable } = useAuth();
  const canWrite = useCan('billing.write') && writable;
  const voidInvoice = useVoidInvoice(patientId);
  const [creating, setCreating] = useState(false);
  const [paying, setPaying] = useState<Invoice | null>(null);
  const [open, setOpen] = useState<string | null>(null);

  if (invoices.isLoading) return <Spinner />;
  if (invoices.error) return <ErrorState error={invoices.error} onRetry={() => invoices.refetch()} />;

  const list = invoices.data ?? [];
  const outstanding = list.reduce((sum, i) => sum + remainingCents(i), 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted">
          Outstanding: <span className="font-semibold text-ink">{formatCents(outstanding, currency)}</span>
        </p>
        {canWrite && (
          <Button onClick={() => setCreating(true)}>
            <Plus className="size-4" /> New invoice
          </Button>
        )}
      </div>
      <FormError error={voidInvoice.error} />
      <Card>
        {list.length === 0 ? (
          <EmptyState
            title="No invoices yet"
            description="Create one per instalment: each invoice has its own due date."
          />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th className="w-8" />
                <Th>Due</Th>
                <Th>Status</Th>
                <Th className="text-right">Amount</Th>
                <Th className="text-right">Paid</Th>
                <Th className="text-right">Balance</Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {list.map((inv) => (
                <InvoiceRow
                  key={inv.id}
                  invoice={inv}
                  currency={currency}
                  expanded={open === inv.id}
                  onToggle={() => setOpen(open === inv.id ? null : inv.id)}
                  canWrite={canWrite}
                  onPay={() => setPaying(inv)}
                  onVoid={() => {
                    if (window.confirm('Void this invoice? This cannot be undone.')) voidInvoice.mutate(inv.id);
                  }}
                />
              ))}
            </tbody>
          </Table>
        )}
      </Card>

      <Modal open={creating} title="New invoice" onClose={() => setCreating(false)}>
        {creating && <InvoiceForm patientId={patientId} currency={currency} onDone={() => setCreating(false)} />}
      </Modal>
      <Modal open={!!paying} title="Record payment" onClose={() => setPaying(null)}>
        {paying && <PaymentForm patientId={patientId} invoice={paying} currency={currency} onDone={() => setPaying(null)} />}
      </Modal>
    </div>
  );
}

function InvoiceRow({
  invoice: inv,
  currency,
  expanded,
  onToggle,
  canWrite,
  onPay,
  onVoid,
}: {
  invoice: Invoice;
  currency: string;
  expanded: boolean;
  onToggle(): void;
  canWrite: boolean;
  onPay(): void;
  onVoid(): void;
}) {
  const payments = usePayments(inv.id, expanded);
  return (
    <>
      <tr>
        <Td>
          <button type="button" onClick={onToggle} aria-expanded={expanded} aria-label="Show payments" className="text-muted">
            {expanded ? <ChevronDown className="size-4" /> : <ChevronRight className="size-4" />}
          </button>
        </Td>
        <Td className="whitespace-nowrap">{formatDate(inv.dueDate)}</Td>
        <Td>
          <Badge tone={invoiceStatusTone[inv.status]}>{humanize(inv.status)}</Badge>
        </Td>
        <Td className="text-right tabular-nums">{formatCents(inv.amountCents, currency)}</Td>
        <Td className="text-right tabular-nums">{formatCents(inv.paidCents, currency)}</Td>
        <Td className="text-right font-medium tabular-nums">{formatCents(inv.balanceCents, currency)}</Td>
        <Td>
          <div className="flex justify-end gap-1.5">
            {canWrite && canRecordPayment(inv) && (
              <Button size="sm" variant="secondary" onClick={onPay}>
                Record payment
              </Button>
            )}
            {canWrite && canVoid(inv) && (
              <Button size="sm" variant="ghost" onClick={onVoid}>
                Void
              </Button>
            )}
          </div>
        </Td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={7} className="bg-paper/60 px-6 py-3">
            {payments.isLoading ? (
              <Spinner />
            ) : payments.data?.length ? (
              <ul className="space-y-1 text-sm">
                {payments.data.map((p) => (
                  <li key={p.id} className="flex flex-wrap justify-between gap-2">
                    <span>
                      {formatDateTime(p.paidAt)} · {humanize(p.method)}
                      {p.reference && <span className="text-muted"> · ref {p.reference}</span>}
                    </span>
                    <span className="font-medium tabular-nums">{formatCents(p.amountCents, currency)}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-muted">No payments yet.</p>
            )}
          </td>
        </tr>
      )}
    </>
  );
}

function InvoiceForm({ patientId, currency, onDone }: { patientId: string; currency: string; onDone(): void }) {
  const plans = usePlans(patientId);
  const create = useCreateInvoice(patientId);
  const [error, setError] = useState<unknown>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceFormSchema),
    defaultValues: { planId: '', amount: '', dueDate: '' },
  });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        try {
          await create.mutateAsync({ planId: v.planId, amountCents: parseToCents(v.amount)!, dueDate: v.dueDate });
          onDone();
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <SelectField
        label="Treatment plan"
        error={errors.planId?.message}
        hint={plans.data?.length === 0 ? 'Create a treatment plan first.' : undefined}
        {...register('planId')}
      >
        <option value="">Select a plan…</option>
        {plans.data?.map((p) => (
          <option key={p.id} value={p.id}>
            {p.treatmentType}
          </option>
        ))}
      </SelectField>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField label={`Amount (${currency})`} inputMode="decimal" placeholder="50.00" error={errors.amount?.message} {...register('amount')} />
        <TextField label="Due date" type="date" error={errors.dueDate?.message} {...register('dueDate')} />
      </div>
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        <Button type="submit" loading={isSubmitting}>
          Create invoice
        </Button>
      </div>
    </form>
  );
}

function PaymentForm({
  patientId,
  invoice,
  currency,
  onDone,
}: {
  patientId: string;
  invoice: Invoice;
  currency: string;
  onDone(): void;
}) {
  const pay = useRecordPayment(patientId, invoice.id);
  const [error, setError] = useState<unknown>(null);
  const remaining = remainingCents(invoice);
  const {
    register,
    handleSubmit,
    control,
    setError: setFieldError,
    formState: { errors, isSubmitting },
  } = useForm<PaymentFormValues>({
    resolver: zodResolver(paymentFormSchema),
    defaultValues: { amount: (remaining / 100).toFixed(2), method: 'cash', reference: '' },
  });
  const method = useWatch({ control, name: 'method' });

  return (
    <form
      noValidate
      className="space-y-4"
      onSubmit={handleSubmit(async (v) => {
        setError(null);
        const cents = parseToCents(v.amount)!;
        if (cents > remaining) {
          setFieldError('amount', { message: `At most ${formatCents(remaining, currency)} is still due` });
          return;
        }
        try {
          await pay.mutateAsync({
            amountCents: cents,
            method: v.method,
            ...(v.reference ? { reference: v.reference } : {}),
          });
          onDone();
        } catch (e) {
          setError(e);
        }
      })}
    >
      <FormError error={error} />
      <p className="rounded-xl bg-soft px-3 py-2 text-sm">
        Balance due: <span className="font-semibold">{formatCents(remaining, currency)}</span>
      </p>
      <TextField label={`Amount (${currency})`} inputMode="decimal" error={errors.amount?.message} {...register('amount')} />
      <SelectField label="Method" error={errors.method?.message} {...register('method')}>
        {PAY_METHODS.map((m) => (
          <option key={m} value={m}>
            {humanize(m)}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Reference"
        hint={METHODS_NEEDING_REFERENCE.includes(method) ? 'Required (card slip or transfer number)' : 'Optional'}
        error={errors.reference?.message}
        {...register('reference')}
      />
      <div className="flex justify-end gap-2">
        <Button variant="secondary" onClick={onDone}>
          Cancel
        </Button>
        {/* isSubmitting disables the button: no double payment on a double click */}
        <Button type="submit" loading={isSubmitting}>
          Record payment
        </Button>
      </div>
    </form>
  );
}
