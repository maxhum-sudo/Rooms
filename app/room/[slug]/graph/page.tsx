import { redirect, notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { RoomGraph } from "@/components/graph/RoomGraph";
import {
  getRoomAttendees,
  getRoomBySlug,
  getRoomConnections,
  getAttendeeByEmail,
} from "@/lib/actions/rooms";
import { createClient } from "@/lib/supabase/server";
import { completeAttendeeAuth } from "@/lib/actions/auth";

export default async function AttendeeGraphPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) notFound();

  const supabase = await createClient();
  const {
    data: { user },
  } = supabase ? await supabase.auth.getUser() : { data: { user: null } };

  if (!user?.email) {
    redirect(`/room/${slug}`);
  }

  let attendee = await getAttendeeByEmail(room.id, user.email);
  if (!attendee) {
    redirect(`/room/${slug}?error=not_on_list`);
  }

  attendee = (await completeAttendeeAuth(slug, user.email)) ?? attendee;

  const attendees = await getRoomAttendees(room.id);
  const connections = await getRoomConnections(room.id);

  return (
    <>
      <Header />
      <main className="mx-auto max-w-6xl flex-1 px-4 py-8">
        <div className="mb-4">
          <p className="text-sm text-[var(--muted)]">{room.name}</p>
          <h1 className="text-2xl font-bold">Your network</h1>
          <p className="text-sm text-[var(--muted)]">
            Tap someone you met to log the connection.
          </p>
        </div>
        <RoomGraph
          roomId={room.id}
          attendees={attendees}
          currentAttendeeId={attendee.id}
          connections={connections}
          mode="personal"
        />
      </main>
    </>
  );
}
