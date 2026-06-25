"use server";

import { eq, and } from "drizzle-orm";
import { getDb, isDbConfigured } from "@/lib/db";
import {
  organizers,
  rooms,
  attendees,
  connections,
} from "@/lib/db/schema";
import { slugify } from "@/lib/utils";
import type { AttendeeRow } from "@/lib/csv/parse";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";

async function getOrganizerId(authUserId: string) {
  const db = getDb();
  const [org] = await db
    .select()
    .from(organizers)
    .where(eq(organizers.authUserId, authUserId))
    .limit(1);
  return org;
}

export async function ensureOrganizer(authUserId: string, email: string) {
  if (!isDbConfigured()) throw new Error("Database not configured");
  const db = getDb();
  let org = await getOrganizerId(authUserId);
  if (!org) {
    [org] = await db
      .insert(organizers)
      .values({ authUserId, email })
      .returning();
  }
  return org;
}

export async function createRoom(formData: FormData) {
  if (!isDbConfigured()) {
    return { error: "Database not configured. Set DATABASE_URL in .env.local" };
  }

  const supabase = await createClient();
  if (!supabase) return { error: "Supabase not configured" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return { error: "Not authenticated" };

  const name = (formData.get("name") as string)?.trim();
  const eventDate = (formData.get("eventDate") as string)?.trim() || null;
  if (!name) return { error: "Room name is required" };

  const org = await ensureOrganizer(user.id, user.email);
  let slug = slugify(name);
  const db = getDb();

  const existing = await db.select().from(rooms).where(eq(rooms.slug, slug));
  if (existing.length) slug = `${slug}-${Date.now().toString(36)}`;

  const [room] = await db
    .insert(rooms)
    .values({ organizerId: org.id, name, slug, eventDate })
    .returning();

  revalidatePath("/organizer");
  return { success: true, slug: room.slug };
}

export async function importAttendees(
  roomSlug: string,
  rows: AttendeeRow[]
) {
  if (!isDbConfigured()) {
    return { error: "Database not configured" };
  }

  const supabase = await createClient();
  if (!supabase) return { error: "Supabase not configured" };

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Not authenticated" };

  const db = getDb();
  const [room] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.slug, roomSlug))
    .limit(1);
  if (!room) return { error: "Room not found" };

  const org = await getOrganizerId(user.id);
  if (!org || org.id !== room.organizerId) return { error: "Unauthorized" };

  await db.delete(attendees).where(eq(attendees.roomId, room.id));

  if (rows.length > 0) {
    await db.insert(attendees).values(
      rows.map((r) => ({
        roomId: room.id,
        name: r.name,
        email: r.email.toLowerCase(),
        title: r.title ?? null,
        company: r.company ?? null,
        phone: r.phone ?? null,
      }))
    );
  }

  revalidatePath(`/organizer/rooms/${roomSlug}/setup`);
  revalidatePath(`/organizer/rooms/${roomSlug}/graph`);
  return { success: true, count: rows.length };
}

export async function getRoomBySlug(slug: string) {
  if (!isDbConfigured()) return null;
  const db = getDb();
  const [room] = await db
    .select()
    .from(rooms)
    .where(eq(rooms.slug, slug))
    .limit(1);
  return room ?? null;
}

export async function getRoomAttendees(roomId: string) {
  if (!isDbConfigured()) return [];
  const db = getDb();
  return db.select().from(attendees).where(eq(attendees.roomId, roomId));
}

export async function getRoomConnections(roomId: string) {
  if (!isDbConfigured()) return [];
  const db = getDb();
  return db
    .select()
    .from(connections)
    .where(eq(connections.roomId, roomId));
}

export async function getAttendeeByEmail(roomId: string, email: string) {
  if (!isDbConfigured()) return null;
  const db = getDb();
  const [att] = await db
    .select()
    .from(attendees)
    .where(
      and(
        eq(attendees.roomId, roomId),
        eq(attendees.email, email.toLowerCase())
      )
    )
    .limit(1);
  return att ?? null;
}

export async function linkAttendeeAuth(
  attendeeId: string,
  authUserId: string
) {
  if (!isDbConfigured()) return;
  const db = getDb();
  await db
    .update(attendees)
    .set({ authUserId })
    .where(eq(attendees.id, attendeeId));
}

export async function getRoomStats(roomSlug: string) {
  if (!isDbConfigured()) return null;
  const room = await getRoomBySlug(roomSlug);
  if (!room) return null;

  const atts = await getRoomAttendees(room.id);
  const conns = await getRoomConnections(room.id);
  const metConnections = conns.filter((c) => c.met);

  return {
    room,
    attendeeCount: atts.length,
    connectionCount: metConnections.length,
    attendees: atts,
    connections: metConnections,
  };
}

export async function exportConnectionsCsv(roomSlug: string) {
  const stats = await getRoomStats(roomSlug);
  if (!stats) return null;

  const attMap = new Map(stats.attendees.map((a) => [a.id, a]));
  const lines = ["from_name,from_email,to_name,to_email,notes"];
  for (const c of stats.connections) {
    const from = attMap.get(c.fromAttendeeId);
    const to = attMap.get(c.toAttendeeId);
    if (!from || !to) continue;
    const notes = (c.notes ?? "").replace(/"/g, '""');
    lines.push(
      `"${from.name}","${from.email}","${to.name}","${to.email}","${notes}"`
    );
  }
  return lines.join("\n");
}
