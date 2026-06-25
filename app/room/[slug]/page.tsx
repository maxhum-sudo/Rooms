import { notFound } from "next/navigation";
import { Header } from "@/components/layout/Header";
import { AttendeeGateForm } from "@/components/room/AttendeeGateForm";
import { getRoomBySlug } from "@/lib/actions/rooms";

export default async function RoomGatePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const room = await getRoomBySlug(slug);
  if (!room) notFound();

  return (
    <>
      <Header />
      <main className="mx-auto max-w-md flex-1 px-4 py-16">
        <p className="text-sm text-[var(--muted)]">{room.name}</p>
        <h1 className="text-2xl font-bold">Join this room</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Enter the email you used to RSVP. We&apos;ll send you a magic link.
        </p>
        <div className="mt-8">
          <AttendeeGateForm roomSlug={slug} />
        </div>
      </main>
    </>
  );
}
