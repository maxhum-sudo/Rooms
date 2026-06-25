import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { getRoomStats, exportConnectionsCsv } from "@/lib/actions/rooms";

export default async function RoomStatsPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const stats = await getRoomStats(slug);
  if (!stats) notFound();

  const csv = await exportConnectionsCsv(slug);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl flex-1 px-4 py-8">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm text-[var(--muted)]">{stats.room.name}</p>
            <h1 className="text-2xl font-bold">Room stats</h1>
          </div>
          <Link
            href={`/organizer/rooms/${slug}/graph`}
            className="text-sm text-[var(--accent)]"
          >
            ← Graph
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="card bg-gradient-to-br from-indigo-50 to-violet-50 p-6">
            <p className="text-3xl font-bold text-indigo-700">{stats.attendeeCount}</p>
            <p className="text-sm text-[var(--muted)]">Attendees</p>
          </div>
          <div className="card bg-gradient-to-br from-fuchsia-50 to-pink-50 p-6">
            <p className="text-3xl font-bold text-fuchsia-700">{stats.connectionCount}</p>
            <p className="text-sm text-[var(--muted)]">Met connections</p>
          </div>
        </div>

        {csv && stats.connectionCount > 0 && (
          <a
            href={`data:text/csv;charset=utf-8,${encodeURIComponent(csv)}`}
            download={`${slug}-connections.csv`}
            className="btn-primary mt-8 inline-block"
          >
            Export connections CSV
          </a>
        )}
      </main>
    </>
  );
}
