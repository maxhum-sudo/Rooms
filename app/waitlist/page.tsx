import { Header } from "@/components/layout/Header";
import { WaitlistForm } from "@/components/waitlist/WaitlistForm";

export default function WaitlistPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md flex-1 px-4 py-16">
        <h1 className="text-2xl font-bold">Organizer waitlist</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Be first to set up Rooms for your next event.
        </p>
        <div className="mt-8">
          <WaitlistForm />
        </div>
      </main>
    </>
  );
}
