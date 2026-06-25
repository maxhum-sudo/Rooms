"use server";

import { eq, and } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db";
import { connections } from "@/lib/db/schema";
import { revalidatePath } from "next/cache";

export async function upsertConnection(
  roomId: string,
  fromAttendeeId: string,
  toAttendeeId: string,
  met: boolean,
  notes?: string
) {
  if (!isDbConfigured()) {
    return { error: "Database not configured" };
  }

  const db = getDb();
  const existing = await db
    .select()
    .from(connections)
    .where(
      and(
        eq(connections.roomId, roomId),
        eq(connections.fromAttendeeId, fromAttendeeId),
        eq(connections.toAttendeeId, toAttendeeId)
      )
    )
    .limit(1);

  if (existing[0]) {
    await db
      .update(connections)
      .set({ met, notes: notes ?? existing[0].notes })
      .where(eq(connections.id, existing[0].id));
  } else {
    await db.insert(connections).values({
      roomId,
      fromAttendeeId,
      toAttendeeId,
      met,
      notes: notes ?? null,
    });
  }

  revalidatePath("/room");
  revalidatePath("/organizer/rooms");
  return { success: true };
}

export async function getPersonalConnections(
  roomId: string,
  attendeeId: string
) {
  if (!isDbConfigured()) return [];
  const db = getDb();
  return db
    .select()
    .from(connections)
    .where(
      and(
        eq(connections.roomId, roomId),
        eq(connections.fromAttendeeId, attendeeId)
      )
    );
}
