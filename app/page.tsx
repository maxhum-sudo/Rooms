import Link from "next/link";
import { Header } from "@/components/layout/Header";

const features = [
  {
    emoji: "📋",
    tint: "from-blue-50 to-indigo-50",
    accent: "text-indigo-600",
    title: "Import from Luma or Partiful",
    desc: "Upload your CSV guest list with one-click column mapping.",
  },
  {
    emoji: "🕸️",
    tint: "from-violet-50 to-fuchsia-50",
    accent: "text-violet-600",
    title: "Graph-first for everyone",
    desc: "Attendees track connections visually. Organizers see the room network grow.",
  },
  {
    emoji: "🎙️",
    tint: "from-amber-50 to-orange-50",
    accent: "text-amber-600",
    title: "Voice notes on the go",
    desc: "Dictate what you talked about right from the connection panel.",
  },
];

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl flex-1 px-4 py-16 md:py-24">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-4 py-1.5 text-sm font-medium text-indigo-600 shadow-sm">
            <span className="text-base">✨</span>
            Event networking, reimagined
          </p>
          <h1 className="bg-gradient-to-br from-indigo-950 via-violet-800 to-indigo-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent md:text-6xl">
            Get in the right rooms
          </h1>
          <p className="mt-6 text-lg text-[var(--muted)] md:text-xl">
            Upload your guest list, share a link, and let attendees map who they
            met — on a live node graph. Built for event organizers.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link href="/demo" className="btn-primary px-8 py-3">
              Try interactive demo
            </Link>
            <Link href="/waitlist" className="btn-secondary px-8 py-3">
              Join organizer waitlist
            </Link>
          </div>
        </div>

        <div className="mt-24 grid gap-6 md:grid-cols-3">
          {features.map((item) => (
            <div
              key={item.title}
              className={`card bg-gradient-to-br ${item.tint} p-6 transition-transform hover:-translate-y-0.5 hover:shadow-[var(--shadow-md)]`}
            >
              <span className="text-3xl">{item.emoji}</span>
              <h3 className={`mt-4 font-semibold ${item.accent}`}>
                {item.title}
              </h3>
              <p className="mt-2 text-sm text-[var(--muted)]">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </>
  );
}
