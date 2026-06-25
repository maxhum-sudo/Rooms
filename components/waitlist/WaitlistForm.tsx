"use client";

import { useState } from "react";
import { joinWaitlist } from "@/lib/actions/waitlist";

export function WaitlistForm() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    const result = await joinWaitlist(email);
    if (result.error) {
      setStatus("error");
      setMessage(result.error);
    } else {
      setStatus("success");
      setMessage(
        result.demo
          ? "You're on the list! (Demo mode — configure DATABASE_URL to persist.)"
          : "You're on the list! We'll be in touch when Rooms opens for organizers."
      );
      setEmail("");
    }
  }

  if (status === "success") {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-[var(--success-soft)] p-6 text-center">
        <p className="text-2xl">🎉</p>
        <p className="mt-2 font-medium text-[var(--success)]">{message}</p>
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
        placeholder="you@eventcompany.com"
        className="input-field"
      />
      {status === "error" && (
        <p className="text-sm text-red-500">{message}</p>
      )}
      <button type="submit" disabled={status === "loading"} className="btn-primary w-full py-3">
        {status === "loading" ? "Joining…" : "Join waitlist"}
      </button>
    </form>
  );
}
