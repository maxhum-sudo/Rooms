"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createRoom } from "@/lib/actions/rooms";

export function CreateRoomForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    const result = await createRoom(formData);
    setLoading(false);
    if (result.error) {
      setError(result.error);
    } else if (result.slug) {
      router.push(`/organizer/rooms/${result.slug}/setup`);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card space-y-4 p-6">
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-medium">
          Room name
        </label>
        <input
          id="name"
          name="name"
          required
          placeholder="Founder Dinner — March 2026"
          className="input-field"
        />
      </div>
      <div>
        <label htmlFor="eventDate" className="mb-1 block text-sm font-medium">
          Event date (optional)
        </label>
        <input id="eventDate" name="eventDate" type="date" className="input-field" />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
      <button type="submit" disabled={loading} className="btn-primary py-3">
        {loading ? "Creating…" : "Create room"}
      </button>
    </form>
  );
}
