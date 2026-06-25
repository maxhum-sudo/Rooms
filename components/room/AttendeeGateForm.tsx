"use client";

import { useState } from "react";
import { sendAttendeeMagicLink } from "@/lib/actions/auth";

export function AttendeeGateForm({ roomSlug }: { roomSlug: string }) {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const result = await sendAttendeeMagicLink(roomSlug, email);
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
          Check your email for a magic link to join this room.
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
        placeholder="your@email.com"
        className="input-field"
      />
      {status === "error" && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={status === "loading"} className="btn-primary w-full py-3">
        {status === "loading" ? "Sending…" : "Send magic link"}
      </button>
      <p className="text-xs text-[var(--muted)]">
        Your email must match the event guest list.
      </p>
    </form>
  );
}
