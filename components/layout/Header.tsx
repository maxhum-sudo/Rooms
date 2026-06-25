import Link from "next/link";

const links = [
  { href: "/demo", label: "Demo" },
  { href: "/how-it-works", label: "How it works" },
  { href: "/waitlist", label: "Waitlist" },
  { href: "/organizer/sign-in", label: "Organizer" },
];

export function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-[var(--surface-border)] bg-white/80 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span
            className="flex h-8 w-8 items-center justify-center rounded-xl text-sm text-white shadow-md"
            style={{
              background: "linear-gradient(135deg, #6366f1 0%, #ec4899 50%, #f59e0b 100%)",
            }}
          >
            R
          </span>
          Rooms
        </Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-1.5 text-[var(--muted)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent)]"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
