import Link from "next/link";
import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { RoomGraph } from "@/components/graph/RoomGraph";
import {
  getRoomAttendees,
  getRoomBySlug,
  getRoomConnections,
} from "@/lib/actions/rooms";

export default async function OrganizerGraphPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) notFound();

  const attendees = await getRoomAttendees(room.id);
  const connections = await getRoomConnections(room.id);

  const centerId = attendees[0]?.id ?? "";

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl flex-1 px-4 py-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm text-[var(--muted)]">{room.name}</p>
            <h1 className="text-2xl font-bold">Room network</h1>
          </div>
          <div className="flex gap-3 text-sm">
            <Link
              href={`/organizer/rooms/${slug}/setup`}
              className="text-[var(--muted)] hover:text-[var(--accent)]"
            >
              Setup
            </Link>
            <Link
              href={`/organizer/rooms/${slug}/stats`}
              className="text-[var(--muted)] hover:text-[var(--accent)]"
            >
              Stats
            </Link>
          </div>
        </div>

        {attendees.length === 0 ? (
          <div className="card p-8 text-center">
            <p className="text-[var(--muted)]">
              Upload attendees first to see the graph.
            </p>
            <Link
              href={`/organizer/rooms/${slug}/setup`}
              className="mt-4 inline-block text-[var(--accent)]"
            >
              Upload CSV →
            </Link>
          </div>
        ) : (
          <RoomGraph
            roomId={room.id}
            attendees={attendees}
            currentAttendeeId={centerId}
            connections={connections}
            mode="aggregate"
            readOnly
          />
        )}
      </main>
    </>
  );
}
