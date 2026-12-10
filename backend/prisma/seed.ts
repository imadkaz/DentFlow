import 'dotenv/config';
import { prisma } from '../src/db';

// Prices are in cents. Placeholders: edit freely, they are product decisions, not code.
const PLANS = [
    { name: 'free',       priceCents: 0,    maxUsers: 2,    maxClinics: 1 },
    { name: 'pro',        priceCents: 2900, maxUsers: 10,   maxClinics: 1 },
    { name: 'enterprise', priceCents: 9900, maxUsers: null, maxClinics: 5 },
];

async function main() {
    for (const plan of PLANS) {
        // update: {} -> create if missing, never overwrite. A price changed in the DB
        // (or by a later migration) is not reverted by re-running the seed.
        await prisma.plan.upsert({
            where: { name: plan.name },
            update: {},
            create: { ...plan, billingCycle: 'monthly' },
        });
    }
    console.log(`Seeded ${PLANS.length} plans`);
}

main()
    .catch((e) => { console.error(e); process.exit(1); })
    .finally(() => prisma.$disconnect());
