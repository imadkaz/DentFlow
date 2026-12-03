import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const workflowCards = [
  {
    step: "01",
    title: "Open the day board",
    body: "See today’s chairs at a glance: pending, confirmed, in chair, or complete.",
    image: "/images/hero-dental-clinic.jpg",
    alt: "Modern dental clinic treatment room with a teal dental chair",
  },
  {
    step: "02",
    title: "Book without a double slot",
    body: "Every new visit checks the doctor’s book before the slot is saved.",
    image: "/images/workflow-booking.jpg",
    alt: "Dentist performing a gentle checkup on a patient in a bright clinic",
  },
  {
    step: "03",
    title: "Chart the visit on the patient",
    body: "Odontogram, medical history, and clinical notes sit on one patient profile.",
    image: "/images/hero-tooth-crown.jpg",
    alt: "Macro view of a porcelain tooth crown on a 3D dental arch model",
  },
  {
    step: "04",
    title: "Follow the plan into the ledger",
    body: "Stages move one at a time while invoices keep the balance beside the visit.",
    image: "/images/hero-dental-care.jpg",
    alt: "Dentist examining 3D tooth reconstruction radiographs on a lightbox",
  },
] as const;

export function WorkflowSection() {
  return (
    <div>
      {/* Editorial header row */}
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#115E59]">
            Workflow
          </p>
          <h2 className="mt-2.5 max-w-[16ch] text-3xl font-semibold leading-[1.12] text-[#132325] sm:text-4xl">
            The clinic day, in the order it happens
          </h2>
        </div>

        <div className="flex sm:pb-1">
          <Link
            href="/login"
            className="inline-flex h-11 items-center justify-center rounded-full border border-[#D7E0DD] bg-white px-5 text-sm font-medium text-[#132325] no-underline shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-[#115E59]/40 hover:bg-[#F7FAF9] hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59]"
          >
            Open live demo
          </Link>
        </div>
      </div>

      {/* 4-column full-bleed photographic workflow cards */}
      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {workflowCards.map((card) => (
          <Link
            key={card.step}
            href="/login"
            className="group relative flex h-[300px] flex-col justify-between overflow-hidden rounded-3xl bg-[#132325] p-6 text-white no-underline shadow-[0_12px_32px_rgba(19,35,37,0.08)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_20px_44px_rgba(19,35,37,0.14)] hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#115E59] sm:h-[320px]"
          >
            <Image
              src={card.image}
              alt={card.alt}
              fill
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
              className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
            />
            <div
              aria-hidden
              className="absolute inset-0 bg-gradient-to-b from-[#132325]/82 via-[#132325]/32 to-[#132325]/45 transition-opacity duration-300 group-hover:from-[#132325]/86"
            />

            {/* Top-left title & description */}
            <div className="relative z-10">
              <span className="font-mono text-[11px] font-medium tracking-wider text-[#8CE0D6]">
                {card.step}
              </span>
              <h3 className="mt-1.5 text-lg font-semibold leading-snug text-white">
                {card.title}
              </h3>
              <p className="mt-2 max-w-[26ch] text-xs leading-relaxed text-white/80 sm:text-[13px]">
                {card.body}
              </p>
            </div>

            {/* Bottom-left circular frosted arrow button */}
            <div className="relative z-10">
              <span className="inline-flex size-11 items-center justify-center rounded-full border border-white/25 bg-white/20 text-white backdrop-blur-md transition-all duration-300 group-hover:border-white group-hover:bg-white group-hover:text-[#132325]">
                <ArrowRight
                  className="size-4 transition-transform duration-300 group-hover:translate-x-0.5"
                  aria-hidden
                />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
