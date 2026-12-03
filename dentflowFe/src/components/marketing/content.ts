export const marketingContainer =
  "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8";

export const headerLinks = [
  { href: "/#features", label: "Features" },
  { href: "/#workflow", label: "Workflow" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/#faq", label: "FAQ" },
] as const;

export const navLinks = [
  ...headerLinks,
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
] as const;

export const plans = [
  {
    name: "Free",
    price: "$0",
    cadence: "No charge",
    seats: "Up to 3 users",
    summary: "For solo practitioners getting started.",
    featured: false,
  },
  {
    name: "Pro",
    price: "$79",
    cadence: "per month",
    seats: "Up to 15 users",
    summary: "Growing clinics with full team access.",
    note: "Bright Smile Dental, the demo clinic, is on a Pro trial.",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "$199",
    cadence: "per month",
    seats: "Up to 100 users",
    summary: "Multi-location groups.",
    featured: false,
  },
] as const;

export const faqs = [
  {
    q: "What does every plan include?",
    a: "The same clinic workspace: the day board, appointments with a conflict check, patient records and the dental chart, treatment plans, invoices, team, and locations. Plans differ by how many people can be on the roster.",
  },
  {
    q: "How does a new clinic get started?",
    a: "Start free trial opens a five-step wizard: account, clinic, location, doctor profile, and plan. In this demo, signup signs you into Bright Smile Dental rather than saving a new practice.",
  },
  {
    q: "Can one person work in more than one clinic?",
    a: "Yes. After sign-in you choose the active clinic, and you can switch later. The demo owner, Alex Smith, belongs to Bright Smile Dental and Harbor Dental Co-op.",
  },
  {
    q: "Who can see and change what?",
    a: "The owner manages the subscription. Admins manage the team and locations. Doctors edit the medical record and treatment plans. Reception books visits and records payments. Everyone on the roster can open the day board, patients, and the chart.",
  },
  {
    q: "Can patients book their own visits?",
    a: "Appointments are booked by the clinic team. Patient logins and a public booking page are not in the product yet.",
  },
  {
    q: "Is the billing real?",
    a: "Invoices, payments, and plan changes work inside the demo dataset. They live in this app until a backend is connected, and they are not charged to a card.",
  },
] as const;

export const roles = [
  {
    name: "Owner",
    person: "Alex Smith",
    detail:
      "Opens every area, including subscription. In the demo, Alex also owns Harbor Dental Co-op and switches clinics after sign-in.",
  },
  {
    name: "Admin",
    person: "Jamie Lee",
    detail: "Runs the team roster and clinic locations. Subscription stays with the owner.",
  },
  {
    name: "Doctor",
    person: "Riley Park",
    detail:
      "Edits the medical record, the dental chart, and treatment plans, including the rule of one active plan per patient.",
  },
  {
    name: "Reception",
    person: "Sam Nguyen",
    detail:
      "Confirms the book, checks patients in, and records payments. Chart notes and plan edits stay with the doctor and owner.",
  },
] as const;

export const daySteps = [
  {
    index: "01",
    title: "Open the day board",
    body: "The dashboard greets the clinic and lists today’s chairs: pending, confirmed, in the chair, or complete.",
  },
  {
    index: "02",
    title: "Book without a double slot",
    body: "A new appointment checks the doctor’s confirmed book first. A clash comes back before the visit is saved.",
  },
  {
    index: "03",
    title: "Chart the visit on the patient",
    body: "Medical history, the odontogram, appointments, treatment plans, and invoices sit on one patient profile.",
  },
  {
    index: "04",
    title: "Follow the plan into the ledger",
    body: "Stages move forward one at a time. Invoices and recorded payments keep the balance next to the patient.",
  },
] as const;
