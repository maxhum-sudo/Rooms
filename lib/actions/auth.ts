"use server";

import { createClient } from "@/lib/supabase/server";
import { getAttendeeByEmail, getRoomBySlug, linkAttendeeAuth } from "./rooms";

export async function sendOrganizerMagicLink(email: string) {
  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase not configured. Set env vars in .env.local" };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?role=organizer`,
    },
  });

  if (error) return { error: error.message };
  return { success: true };
}

export async function sendAttendeeMagicLink(roomSlug: string, email: string) {
  const supabase = await createClient();
  if (!supabase) {
    return { error: "Supabase not configured. Set env vars in .env.local" };
  }

  const room = await getRoomBySlug(roomSlug);
  if (!room) return { error: "Room not found" };

  const attendee = await getAttendeeByEmail(room.id, email);
  if (!attendee) {
    return {
      error: "This email is not on the guest list for this room.",
    };
  }

  const { error } = await supabase.auth.signInWithOtp({
    email: email.toLowerCase(),
    options: {
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?role=attendee&room=${roomSlug}`,
    },
  });

  if (error) return { error: error.message };
  return { success: true };
}

export async function completeAttendeeAuth(roomSlug: string, email: string) {
  const room = await getRoomBySlug(roomSlug);
  if (!room) return null;
  const attendee = await getAttendeeByEmail(room.id, email);
  if (!attendee) return null;

  const supabase = await createClient();
  if (!supabase) return attendee;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (user) {
    await linkAttendeeAuth(attendee.id, user.id);
  }
  return attendee;
}
