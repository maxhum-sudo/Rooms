import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { AuthForm } from "@/components/auth/AuthForm";

export default function OrganizerSignInPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md flex-1 px-4 py-16">
        <h1 className="text-2xl font-bold">Organizer sign in</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          We&apos;ll email you a magic link. No password needed.
        </p>
        <div className="mt-8">
          <AuthForm mode="sign-in" />
        </div>
        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          New here?{" "}
          <Link href="/organizer/sign-up" className="text-[var(--accent)]">
            Sign up
          </Link>
        </p>
      </main>
    </>
  );
}
