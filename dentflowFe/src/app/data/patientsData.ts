import type { PatientStatus } from "@/types";

/** Seed patient rows used by the mock API until the backend is wired. */
export type PatientSeed = {
  id: string;
  name: string;
  initials: string;
  email: string | null;
  phone: string | null;
  address: string | null;
  date_of_birth: string | null;
  status: PatientStatus;
  balance: string;
  last_visit: string | null;
  total_visits: number;
};

export const patientsData: PatientSeed[] = [
  {
    id: "pat_001",
    name: "Maya Cohen",
    initials: "MC",
    email: "maya.cohen@example.com",
    phone: "+1 555-0101",
    address: "12 Maple St, Austin",
    date_of_birth: "1989-04-12",
    status: "active",
    balance: "240.00",
    last_visit: "2025-11-28",
    total_visits: 14,
  },
  {
    id: "pat_002",
    name: "Omer Levi",
    initials: "OL",
    email: "omer.levi@example.com",
    phone: "+1 555-0102",
    address: null,
    date_of_birth: "1975-09-03",
    status: "active",
    balance: "0.00",
    last_visit: "2025-11-25",
    total_visits: 8,
  },
  {
    id: "pat_003",
    name: "Noa Shalev",
    initials: "NS",
    email: null,
    phone: "+1 555-0103",
    address: "88 River Rd",
    date_of_birth: "1992-01-20",
    status: "active",
    balance: "1250.50",
    last_visit: "2025-10-30",
    total_visits: 22,
  },
  {
    id: "pat_004",
    name: "Daniel Brooks",
    initials: "DB",
    email: "daniel.b@example.com",
    phone: "+1 555-0104",
    address: null,
    date_of_birth: "1968-11-08",
    status: "inactive",
    balance: "0.00",
    last_visit: "2024-06-15",
    total_visits: 3,
  },
  {
    id: "pat_005",
    name: "Elena Vasquez",
    initials: "EV",
    email: "elena.v@example.com",
    phone: "+1 555-0105",
    address: "400 Oak Ave",
    date_of_birth: "2001-07-17",
    status: "new",
    balance: "0.00",
    last_visit: null,
    total_visits: 0,
  },
];