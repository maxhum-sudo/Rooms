import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { AuthForm } from "@/components/auth/AuthForm";

export default function OrganizerSignUpPage() {
  return (
    <>
      <Header />
      <main className="mx-auto max-w-md flex-1 px-4 py-16">
        <h1 className="text-2xl font-bold">Organizer sign up</h1>
        <p className="mt-2 text-sm text-[var(--muted)]">
          Create your organizer account with a magic link.
        </p>
        <div className="mt-8">
          <AuthForm mode="sign-up" />
        </div>
        <p className="mt-6 text-center text-sm text-[var(--muted)]">
          Already have an account?{" "}
          <Link href="/organizer/sign-in" className="text-[var(--accent)]">
            Sign in
          </Link>
        </p>
      </main>
    </>
  );
}
