"use server";

import { getDb, isDbConfigured } from "@/lib/db";
import { waitlistEntries } from "@/lib/db/schema";

export async function joinWaitlist(email: string) {
  const trimmed = email.trim().toLowerCase();
  if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
    return { error: "Please enter a valid email address." };
  }

  if (!isDbConfigured()) {
    // Demo mode: accept without persistence
    return { success: true, demo: true };
  }

  try {
    const db = getDb();
    await db
      .insert(waitlistEntries)
      .values({ email: trimmed })
      .onConflictDoNothing({ target: waitlistEntries.email });
    return { success: true };
  } catch {
    return { error: "Could not save your email. Try again later." };
  }
}
