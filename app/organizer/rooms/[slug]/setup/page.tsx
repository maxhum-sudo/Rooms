import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { CsvUploader } from "@/components/csv/CsvUploader";
import { getRoomAttendees, getRoomBySlug } from "@/lib/actions/rooms";

export default async function RoomSetupPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) notFound();

  const attendees = await getRoomAttendees(room.id);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-2xl flex-1 px-4 py-8">
        <div className="mb-8">
          <p className="text-sm text-[var(--muted)]">{room.name}</p>
          <h1 className="text-2xl font-bold">Upload guest list</h1>
        </div>

        <CsvUploader roomSlug={slug} />

        {attendees.length > 0 && (
          <div className="mt-8 rounded-2xl border border-emerald-200 bg-[var(--success-soft)] p-4">
            <p className="text-sm font-medium text-[var(--success)]">
              {attendees.length} attendees in this room.
            </p>
            <Link
              href={`/organizer/rooms/${slug}/graph`}
              className="mt-3 inline-block text-sm font-medium text-[var(--accent)]"
            >
              View connection graph →
            </Link>
          </div>
        )}

        <div className="mt-8 card bg-gradient-to-br from-slate-50 to-indigo-50/50 p-4">
          <p className="text-sm font-medium">Share with attendees</p>
          <code className="mt-2 block break-all text-xs text-[var(--muted)]">
            {process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"}
            /room/{slug}
          </code>
        </div>
      </main>
    </>
  );
}
