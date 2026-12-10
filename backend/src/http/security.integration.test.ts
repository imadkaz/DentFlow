import 'dotenv/config';
import { randomUUID } from 'node:crypto';
import type { AddressInfo } from 'node:net';
import type { Server } from 'node:http';
import bcrypt from 'bcrypt';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { app } from '../app';
import { prisma } from '../db';

vi.setConfig({ testTimeout: 90_000, hookTimeout: 90_000 });

/**
 * End-to-end security tests through the real HTTP stack (app + middleware + DB).
 * Needs migrations applied and the plans seed run. Everything created here is removed.
 *
 *   clinic A: owner + admin + doctor(DR) + doctor(DR2) + receptionist
 *   clinic B: owner only  -> the "other tenant" that must never see A's data
 */
const TAG = `sec-${randomUUID().slice(0, 8)}`;
const PASSWORD = 'correct-horse';

let server: Server;
let base: string;

async function api(method: string, path: string, token?: string, body?: unknown, clinicId?: string) {
    const res = await fetch(base + path, {
        method,
        headers: {
            'content-type': 'application/json',
            ...(token ? { authorization: `Bearer ${token}` } : {}),
            ...(clinicId ? { 'x-clinic-id': clinicId } : {}),
        },
        body: body === undefined ? undefined : JSON.stringify(body),
    });
    const text = await res.text();
    const json = (() => {
        try { return text ? JSON.parse(text) : null; } catch { return text; }
    })() as Record<string, unknown>;
    return { status: res.status, json };
}

interface Actor { token: string; userId: string; clinicId: string }

async function signup(label: string): Promise<Actor> {
    const r = await api('POST', '/auth/signup', undefined, {
        firstName: 'T', lastName: label, email: `${label}-${TAG}@sec-test.local`, password: PASSWORD, clinicName: `Clinic ${label} ${TAG}`,
    });
    expect(r.status).toBe(201);
    return {
        token: r.json.accessToken as string,
        userId: (r.json.user as { id: string }).id,
        clinicId: (r.json.memberships as { clinicId: string }[])[0].clinicId,
    };
}

/** A staff member of an existing clinic. There is no invite flow yet, so insert directly, then log in for real. */
async function addStaff(label: string, clinicId: string, role: 'admin' | 'doctor' | 'receptionist'): Promise<Actor> {
    const email = `${label}-${TAG}@sec-test.local`.toLowerCase(); // login lowercases emails
    const user = await prisma.user.create({
        data: { email, passwordHash: bcrypt.hashSync(PASSWORD, 4), firstName: 'S', lastName: label },
    });
    await prisma.clinicMembership.create({ data: { userId: user.id, clinicId, role } });
    const r = await api('POST', '/auth/login', undefined, { email, password: PASSWORD });
    expect(r.status).toBe(200);
    return { token: r.json.accessToken as string, userId: user.id, clinicId };
}

let A: Actor, B: Actor, ADMIN: Actor, DR: Actor, DR2: Actor, REC: Actor;
const ids: Record<string, string> = {};

beforeAll(async () => {
    server = app.listen(0);
    base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

    A = await signup('ownerA');
    B = await signup('ownerB');
    ADMIN = await addStaff('adminA', A.clinicId, 'admin');
    DR = await addStaff('drA', A.clinicId, 'doctor');
    DR2 = await addStaff('dr2A', A.clinicId, 'doctor');
    REC = await addStaff('recA', A.clinicId, 'receptionist');

    // --- A's data, created through the API as the right roles ---
    const patient = await api('POST', '/patients', A.token, { name: `Patient ${TAG}`, initials: 'PAT', clinicId: B.clinicId /* must be ignored */ });
    expect(patient.status).toBe(201);
    ids.patient = patient.json.id as string;

    const doc = await api('POST', '/doctors', A.token, { userId: DR.userId, name: 'Dr One', licenseNo: `L1-${TAG}`, createdAt: new Date() });
    expect(doc.status).toBe(201);
    ids.doctor = doc.json.id as string;
    const doc2 = await api('POST', '/doctors', A.token, { userId: DR2.userId, name: 'Dr Two', licenseNo: `L2-${TAG}`, createdAt: new Date() });
    expect(doc2.status).toBe(201);
    ids.doctor2 = doc2.json.id as string;

    const appt = await api('POST', '/appointments', A.token, {
        patientId: ids.patient, doctorId: ids.doctor, procedure: 'Cleaning',
        apptDate: '2030-03-01', apptTime: '2030-03-01T09:00:00Z', durationMin: 30,
    });
    expect(appt.status).toBe(201);
    ids.appt = appt.json.id as string;

    const med = await api('POST', '/medical-records', A.token, { patientId: ids.patient, allergies: [], conditions: [], medications: [] });
    expect(med.status).toBe(201);
    ids.med = med.json.id as string;

    const tooth = await api('PUT', `/patients/${ids.patient}/teeth/14`, A.token, { status: 'treatment_needed' });
    expect(tooth.status).toBe(200);

    const plan = await api('POST', '/treatment-plans', A.token, {
        patientId: ids.patient, doctorId: ids.doctor, treatmentType: 'Root canal', startDate: '2030-03-01', totalCost: 1000,
    });
    expect(plan.status).toBe(201);
    ids.plan = plan.json.id as string;

    const stage = await api('POST', '/treatment-stages', A.token, { planId: ids.plan, name: 'Stage 1', sequence: 1 });
    expect(stage.status).toBe(201);
    ids.stage = stage.json.id as string;

    const inv = await api('POST', '/invoices', A.token, { patientId: ids.patient, planId: ids.plan, amountCents: 5000, dueDate: '2030-04-01' });
    expect(inv.status).toBe(201);
    ids.invoice = inv.json.id as string;
});

afterAll(async () => {
    const clinicIds = [A?.clinicId, B?.clinicId].filter(Boolean) as string[];
    for (const clinicId of clinicIds) {
        await prisma.payment.deleteMany({ where: { invoice: { clinicId } } });
        await prisma.invoice.deleteMany({ where: { clinicId } });
        await prisma.treatmentStage.deleteMany({ where: { plan: { patient: { clinicId } } } });
        await prisma.treatmentPlan.deleteMany({ where: { patient: { clinicId } } });
        await prisma.appointment.deleteMany({ where: { patient: { clinicId } } });
        await prisma.medicalRecord.deleteMany({ where: { patient: { clinicId } } });
        await prisma.toothRecord.deleteMany({ where: { patient: { clinicId } } });
        await prisma.patient.deleteMany({ where: { clinicId } });
        await prisma.doctor.deleteMany({ where: { clinicId } });
        await prisma.clinic.deleteMany({ where: { id: clinicId } }); // cascades memberships + subscription
    }
    await prisma.user.deleteMany({ where: { email: { endsWith: `-${TAG}@sec-test.local` } } });
    await new Promise((r) => server?.close(() => r(null)));
    await prisma.$disconnect();
});

describe('errors are JSON with the right status', () => {
    it('validation failures from the domain are 400, not 500', async () => {
        const bad = await api('POST', '/patients', A.token, { name: 'Ok', initials: 'TOOLONG' });
        expect(bad.status).toBe(400);
        expect(bad.json.message).toMatch(/initials/);
        const noName = await api('POST', '/patients', A.token, { name: '  ', initials: 'ABC' });
        expect(noName.status).toBe(400);
    });

    it('malformed JSON is a JSON 400 and an unknown route a JSON 404', async () => {
        const res = await fetch(base + '/patients', {
            method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${A.token}` }, body: '{"name": ',
        });
        expect(res.status).toBe(400);
        expect((await res.json()).message).toMatch(/JSON/);
        const nf = await api('GET', '/nope', A.token);
        expect(nf.status).toBe(404);
        expect(nf.json.message).toBeTruthy();
    });
});

describe('bad input is always a 400, never a 500', () => {
    it('invalid enum values, wrong types and too-long text', async () => {
        const bad = (r: { status: number }) => expect(r.status).toBe(400);
        bad(await api('PUT', `/patients/${ids.patient}/teeth/20`, A.token, { status: 'nope' }));
        bad(await api('PUT', `/patients/${ids.patient}/teeth/20`, A.token, { surfaces: ['top'] }));
        bad(await api('PUT', `/patients/${ids.patient}/teeth/99`, A.token, { status: 'healthy' }));
        bad(await api('POST', '/patients', A.token, { name: 'x'.repeat(121), initials: 'ABC' }));
        bad(await api('POST', '/patients', A.token, { name: 'Ok', initials: 'ABC', status: 'vip' }));
        bad(await api('POST', '/patients', A.token, { name: 'Ok', initials: 'ABC', phone: '1'.repeat(31) }));
        bad(await api('POST', '/appointments', A.token, {
            patientId: ids.patient, doctorId: ids.doctor, procedure: 'x', apptDate: '2031-01-01', apptTime: '2031-01-01T10:00:00Z', durationMin: 30, status: 'zzz',
        }));
        bad(await api('POST', '/medical-records', A.token, { patientId: ids.patient, allergies: 'peanuts', conditions: [], medications: [] }));
        bad(await api('POST', '/medical-records', A.token, { patientId: ids.patient, allergies: [], conditions: [], medications: [], bloodType: 'Z+' }));
        bad(await api('POST', '/treatment-plans', A.token, { patientId: ids.patient, doctorId: ids.doctor, treatmentType: 'x', startDate: '2031-01-01', totalCost: 'free' }));
    });
});

describe('patient date of birth', () => {
    it('accepts YYYY-MM-DD, rejects anything else with 400, and can be cleared', async () => {
        const ok = await api('POST', '/patients', A.token, { name: 'Dob Test', initials: 'DOB', dateOfBirth: '1990-05-01' });
        expect(ok.status).toBe(201);
        expect(String(ok.json.dateOfBirth).slice(0, 10)).toBe('1990-05-01');
        expect((await api('POST', '/patients', A.token, { name: 'Dob Bad', initials: 'DOB', dateOfBirth: '01/05/1990' })).status).toBe(400);
        const cleared = await api('PATCH', `/patients/${ok.json.id}`, A.token, { dateOfBirth: null });
        expect(cleared.status).toBe(200);
        expect(cleared.json.dateOfBirth).toBeNull();
    });
});

describe('authentication is required everywhere', () => {
    it('every business route answers 401 without a token', async () => {
        const paths = [
            '/patients', `/patients/${ids.patient}`, `/patients/${ids.patient}/teeth`, '/doctors', `/doctors/${ids.doctor}`,
            `/appointments/${ids.appt}`, `/medical-records/${ids.med}`, `/treatment-plans/${ids.plan}`,
            `/treatment-stages/${ids.stage}`, `/invoices/${ids.invoice}`, `/invoices/${ids.invoice}/payments`,
            `/clinics/${A.clinicId}`, `/users/${A.userId}`, '/auth/me',
        ];
        for (const p of paths) {
            expect((await api('GET', p)).status, p).toBe(401);
        }
        expect((await api('POST', '/patients', undefined, { name: 'x', initials: 'xxx' })).status).toBe(401);
    });

    it('a forged x-clinic-id header without a token gets nothing', async () => {
        expect((await api('GET', `/patients/${ids.patient}`, undefined, undefined, A.clinicId)).status).toBe(401);
    });
});

describe('tenant isolation: clinic B cannot touch clinic A', () => {
    it('ignores a clinicId in the body when creating', async () => {
        const mine = await api('GET', `/patients/${ids.patient}`, A.token);
        expect(mine.json.clinicId).toBe(A.clinicId); // setup sent B's id in the body
    });

    it('B claiming A\'s clinic id in the header is refused', async () => {
        const r = await api('GET', `/patients/${ids.patient}`, B.token, undefined, A.clinicId);
        expect(r.status).toBe(403);
    });

    it('patients', async () => {
        expect((await api('GET', `/patients/${ids.patient}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/patients/${ids.patient}`, B.token, { name: 'Hacked' })).status).toBe(404);
        expect((await api('DELETE', `/patients/${ids.patient}`, B.token)).status).toBe(404);
        const list = await api('GET', '/patients', B.token);
        expect((list.json as unknown as { id: string }[]).some((p) => p.id === ids.patient)).toBe(false);
        const byName = await api('GET', `/patients/name/Patient`, B.token);
        expect((byName.json as unknown as { id: string }[]).some((p) => p.id === ids.patient)).toBe(false);
        // still intact
        expect((await api('GET', `/patients/${ids.patient}`, A.token)).json.name).toBe(`Patient ${TAG}`);
    });

    it('doctors, and attaching a foreign user to a doctor profile', async () => {
        expect((await api('GET', `/doctors/${ids.doctor}`, B.token)).status).toBe(404);
        expect((await api('GET', `/doctors/licenseNo/L1-${TAG}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/doctors/${ids.doctor}`, B.token, { name: 'Hacked' })).status).toBe(404);
        expect((await api('DELETE', `/doctors/${ids.doctor}`, B.token)).status).toBe(404);
        const stolen = await api('POST', '/doctors', B.token, { userId: A.userId, name: 'X', licenseNo: `LX-${TAG}`, createdAt: new Date() });
        expect(stolen.status).toBe(404); // A's owner is not a member of B
        const list = await api('GET', '/doctors', B.token);
        expect(list.json).toEqual([]);
    });

    it('appointments', async () => {
        expect((await api('GET', `/appointments/${ids.appt}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/appointments/${ids.appt}`, B.token, { procedure: 'Hacked' })).status).toBe(404);
        expect((await api('DELETE', `/appointments/${ids.appt}`, B.token)).status).toBe(404);
        expect((await api('GET', `/appointments/patient/${ids.patient}`, B.token)).status).toBe(404);
        expect((await api('GET', `/appointments/doctor/${ids.doctor}`, B.token)).status).toBe(404);
        const forged = await api('POST', '/appointments', B.token, {
            patientId: ids.patient, doctorId: ids.doctor, procedure: 'x', apptDate: '2030-05-01', apptTime: '2030-05-01T09:00:00Z', durationMin: 30,
        });
        expect(forged.status).toBe(404);
    });

    it('medical and tooth records', async () => {
        expect((await api('GET', `/medical-records/${ids.med}`, B.token)).status).toBe(404);
        expect((await api('GET', `/medical-records/patient/${ids.patient}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/medical-records/${ids.med}`, B.token, { notes: 'Hacked' })).status).toBe(404);
        expect((await api('DELETE', `/medical-records/${ids.med}`, B.token)).status).toBe(404);
        expect((await api('POST', '/medical-records', B.token, { patientId: ids.patient, allergies: [], conditions: [], medications: [] })).status).toBe(404);
        expect((await api('GET', `/patients/${ids.patient}/teeth`, B.token)).status).toBe(404);
        expect((await api('PUT', `/patients/${ids.patient}/teeth/14`, B.token, { status: 'missing' })).status).toBe(404);
    });

    it('treatment plans and stages', async () => {
        expect((await api('GET', `/treatment-plans/${ids.plan}`, B.token)).status).toBe(404);
        expect((await api('GET', `/treatment-plans/patient/${ids.patient}`, B.token)).status).toBe(404);
        expect((await api('PUT', `/treatment-plans/${ids.plan}`, B.token, { totalCost: 1 })).status).toBe(404);
        expect((await api('DELETE', `/treatment-plans/${ids.plan}`, B.token)).status).toBe(404);
        expect((await api('POST', '/treatment-plans', B.token, { patientId: ids.patient, doctorId: ids.doctor, treatmentType: 'x', startDate: '2030-03-01', totalCost: 1 })).status).toBe(404);
        expect((await api('GET', `/treatment-stages/${ids.stage}`, B.token)).status).toBe(404);
        expect((await api('GET', `/treatment-stages/plan/${ids.plan}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/treatment-stages/${ids.stage}`, B.token, { name: 'Hacked' })).status).toBe(404);
        expect((await api('PATCH', `/treatment-stages/${ids.stage}/complete`, B.token)).status).toBe(404);
        expect((await api('DELETE', `/treatment-stages/${ids.stage}`, B.token)).status).toBe(404);
        expect((await api('POST', '/treatment-stages', B.token, { planId: ids.plan, name: 'x', sequence: 2 })).status).toBe(404);
    });

    it('invoices and payments', async () => {
        expect((await api('GET', `/invoices/${ids.invoice}`, B.token)).status).toBe(404);
        expect((await api('GET', `/invoices/patient/${ids.patient}`, B.token)).status).toBe(404);
        expect((await api('GET', `/invoices/${ids.invoice}/payments`, B.token)).status).toBe(404);
        expect((await api('POST', `/invoices/${ids.invoice}/payments`, B.token, { amountCents: 100 })).status).toBe(404);
        expect((await api('POST', `/invoices/${ids.invoice}/void`, B.token)).status).toBe(404);
    });

    it('clinics and users: only your own', async () => {
        expect((await api('GET', `/clinics/${A.clinicId}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/clinics/${A.clinicId}`, B.token, { name: 'Hacked' })).status).toBe(404);
        expect((await api('DELETE', `/clinics/${A.clinicId}`, B.token)).status).toBe(404);
        expect((await api('GET', `/users/${A.userId}`, B.token)).status).toBe(404);
        expect((await api('PATCH', `/users/${A.userId}`, B.token, { firstName: 'Hacked' })).status).toBe(404);
        expect((await api('GET', `/users/email/ownerA-${TAG}@sec-test.local`, B.token)).status).toBe(404); // route removed
        expect((await api('GET', `/clinics/email/x@y.z`, B.token)).status).toBe(404);                      // route removed
    });
});

describe('own account and clinic, and removed endpoints', () => {
    it('reads and edits own user (names only)', async () => {
        expect((await api('GET', `/users/${A.userId}`, A.token)).status).toBe(200);
        const r = await api('PATCH', `/users/${A.userId}`, A.token, { firstName: 'Renamed', email: 'evil@x.y', password: 'new-password-1' });
        expect(r.status).toBe(200);
        expect(r.json.firstName).toBe('Renamed');
        expect(r.json.email).toBe(`ownerA-${TAG}@sec-test.local`.toLowerCase()); // email and password are not editable here
        expect((await api('POST', '/auth/login', undefined, { email: `ownerA-${TAG}@sec-test.local`, password: PASSWORD })).status).toBe(200);
    });

    it('public user and clinic creation and user deletion are gone', async () => {
        expect((await api('POST', '/users', undefined, { firstName: 'a', lastName: 'b', email: 'a@b.c', password: 'xxxxxxxx' })).status).toBe(401);
        expect((await api('POST', '/users', A.token, { firstName: 'a', lastName: 'b', email: 'a@b.c', password: 'xxxxxxxx' })).status).toBe(404);
        expect((await api('POST', '/clinics', undefined, { name: 'x' })).status).toBe(401);
        expect((await api('POST', '/clinics', A.token, { name: 'x' })).status).toBe(404);
        expect((await api('DELETE', `/users/${A.userId}`, A.token)).status).toBe(404);
    });

    it('clinic update keeps the currency (it used to reset to USD)', async () => {
        expect((await api('PATCH', `/clinics/${A.clinicId}`, A.token, { currency: 'EUR' })).json.currency).toBe('EUR');
        const renamed = await api('PATCH', `/clinics/${A.clinicId}`, A.token, { name: `Renamed ${TAG}` });
        expect(renamed.json.currency).toBe('EUR');
    });
});

describe('roles', () => {
    it('receptionist: front desk yes, clinical writes no', async () => {
        expect((await api('POST', '/patients', REC.token, { name: 'Walk In', initials: 'WLK' })).status).toBe(201);
        expect((await api('GET', `/medical-records/${ids.med}`, REC.token)).status).toBe(200);
        expect((await api('POST', '/medical-records', REC.token, { patientId: ids.patient, allergies: [], conditions: [], medications: [] })).status).toBe(403);
        expect((await api('PUT', `/patients/${ids.patient}/teeth/15`, REC.token, { status: 'missing' })).status).toBe(403);
        expect((await api('POST', '/treatment-plans', REC.token, { patientId: ids.patient, doctorId: ids.doctor, treatmentType: 'x', startDate: '2030-03-01', totalCost: 1 })).status).toBe(403);
        expect((await api('POST', '/doctors', REC.token, { userId: REC.userId, name: 'x', licenseNo: `LR-${TAG}`, createdAt: new Date() })).status).toBe(403);
        expect((await api('POST', `/invoices/${ids.invoice}/payments`, REC.token, { amountCents: 100 })).status).toBe(201);
    });

    it('doctor: clinical yes, front desk and billing writes no', async () => {
        expect((await api('PUT', `/patients/${ids.patient}/teeth/16`, DR.token, { status: 'missing' })).status).toBe(200);
        expect((await api('PATCH', `/patients/${ids.patient}`, DR.token, { notes: undefined, name: `Patient ${TAG}` })).status).toBe(200);
        expect((await api('POST', '/patients', DR.token, { name: 'x', initials: 'xxx' })).status).toBe(403);
        expect((await api('DELETE', `/patients/${ids.patient}`, DR.token)).status).toBe(403);
        expect((await api('POST', '/appointments', DR.token, {})).status).toBe(403);
        expect((await api('POST', '/invoices', DR.token, {})).status).toBe(403);
        expect((await api('POST', `/invoices/${ids.invoice}/payments`, DR.token, { amountCents: 100 })).status).toBe(403);
        expect((await api('GET', `/invoices/${ids.invoice}`, DR.token)).status).toBe(200);
    });

    it('a doctor can change only THEIR OWN appointments', async () => {
        expect((await api('PATCH', `/appointments/${ids.appt}`, DR2.token, { procedure: 'Hijack' })).status).toBe(403);
        const own = await api('PATCH', `/appointments/${ids.appt}`, DR.token, { notes: 'seen' });
        expect(own.status).toBe(200);
        expect(own.json.procedure).toBe('Cleaning'); // a partial update must not wipe other fields
        expect((await api('PATCH', `/appointments/${ids.appt}`, REC.token, { notes: 'moved' })).status).toBe(200);
    });

    it('only the owner deletes the clinic; admin manages settings and doctors', async () => {
        expect((await api('DELETE', `/clinics/${A.clinicId}`, ADMIN.token)).status).toBe(403);
        expect((await api('PATCH', `/clinics/${A.clinicId}`, ADMIN.token, { phone: '123' })).status).toBe(200);
        expect((await api('PATCH', `/clinics/${A.clinicId}`, DR.token, { phone: '999' })).status).toBe(403);
    });

    it('removing a membership takes effect on the very next request', async () => {
        const extra = await addStaff('extraA', A.clinicId, 'receptionist');
        expect((await api('GET', '/patients', extra.token)).status).toBe(200);
        await prisma.clinicMembership.deleteMany({ where: { userId: extra.userId, clinicId: A.clinicId } });
        expect((await api('GET', '/patients', extra.token)).status).toBe(403); // token still valid, access gone
    });
});

describe('subscription gate', () => {
    it('expired trial: reads still work, writes get 402, other clinics unaffected', async () => {
        await prisma.subscription.update({ where: { clinicId: A.clinicId }, data: { currentPeriodEnd: new Date(Date.now() - 60_000) } });

        expect((await api('GET', '/patients', A.token)).status).toBe(200);
        expect((await api('POST', '/patients', A.token, { name: 'Late', initials: 'LAT' })).status).toBe(402);
        expect((await api('PATCH', `/patients/${ids.patient}`, A.token, { name: 'x' })).status).toBe(402);
        const me = await api('GET', '/auth/me', A.token);
        expect(me.json.writable).toBe(false);

        expect((await api('POST', '/patients', B.token, { name: 'Fine', initials: 'FIN' })).status).toBe(201);
    });
});
