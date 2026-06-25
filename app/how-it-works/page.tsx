import Link from "next/link";
import { Header } from "@/components/layout/Header";

const steps = [
  {
    n: "1",
    color: "bg-indigo-500",
    title: "Upload your guest list",
    desc: "Export CSV from Luma or Partiful and import into Rooms. We map columns automatically.",
  },
  {
    n: "2",
    color: "bg-violet-500",
    title: "Share the room link",
    desc: "Attendees join with a magic link — their email must match the guest list.",
  },
  {
    n: "3",
    color: "bg-fuchsia-500",
    title: "Watch connections grow",
    desc: "Everyone maps who they met on a node graph. Organizers see the full room network.",
  },
];

export default function HowItWorksPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-3xl flex-1 px-4 py-16">
        <h1 className="text-3xl font-bold text-[var(--foreground)]">How it works</h1>
        <p className="mt-2 text-[var(--muted)]">
          Three steps from guest list to living connection graph.
        </p>
        <ol className="mt-12 space-y-8">
          {steps.map((s) => (
            <li
              key={s.n}
              className="card flex gap-6 p-6 transition-shadow hover:shadow-[var(--shadow-md)]"
            >
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${s.color} text-lg font-bold text-white shadow-md`}
              >
                {s.n}
              </span>
              <div>
                <h2 className="text-xl font-semibold">{s.title}</h2>
                <p className="mt-2 text-[var(--muted)]">{s.desc}</p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-12 flex flex-wrap gap-4">
          <Link href="/demo" className="btn-primary">
            Try the demo
          </Link>
          <Link href="/waitlist" className="btn-secondary">
            Join waitlist
          </Link>
        </div>
      </main>
    </>
  );
}
