import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { CreateRoomForm } from "@/components/organizer/CreateRoomForm";

export default function NewRoomPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md flex-1 px-4 py-16">
        <h1 className="text-2xl font-bold">Create a room</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Set up a networking room for your event, then upload your guest list.
        </p>
        <div className="mt-8">
          <CreateRoomForm />
        </div>
        <p className="mt-6 text-sm text-[var(--muted)]">
          <Link href="/demo" className="text-[var(--accent)]">
            ← Back to demo
          </Link>
        </p>
      </main>
    </>
  );
}
