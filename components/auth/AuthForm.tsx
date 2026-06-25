"use client";

import { useState } from "react";
import { sendOrganizerMagicLink } from "@/lib/actions/auth";

export function AuthForm({ mode }: { mode: "sign-in" | "sign-up" }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const result = await sendOrganizerMagicLink(email);
    if (result.error) {
      setStatus("error");
      setError(result.error);
    } else {
      setStatus("sent");
    }
  }

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-[var(--success-soft)] p-6 text-center">
        <p className="text-2xl">📬</p>
        <p className="mt-2 font-medium text-[var(--success)]">
          Check your email for a magic link to sign in.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <input
        type="email"
        required
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="organizer@company.com"
        className="input-field"
      />
      {status === "error" && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={status === "loading"} className="btn-primary w-full py-3">
        {status === "loading"
          ? "Sending…"
          : mode === "sign-up"
            ? "Create account"
            : "Send magic link"}
      </button>
    </form>
  );
}
