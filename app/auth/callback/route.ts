import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureOrganizer } from "@/lib/actions/rooms";
import { completeAttendeeAuth } from "@/lib/actions/auth";
import { isDbConfigured } from "@/lib/db";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const role = searchParams.get("role");
  const room = searchParams.get("room");

  if (!code) {
    return NextResponse.redirect(`${origin}/`);
  }

  const supabase = await createClient();
  if (!supabase) {
    return NextResponse.redirect(`${origin}/?error=auth_not_configured`);
  }

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) {
    return NextResponse.redirect(`${origin}/?error=auth_failed`);
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user?.email) {
    return NextResponse.redirect(`${origin}/`);
  }

  if (role === "organizer" && isDbConfigured()) {
    try {
      await ensureOrganizer(user.id, user.email);
    } catch {
      // continue to redirect
    }
    return NextResponse.redirect(`${origin}/organizer/rooms/new`);
  }

  if (role === "attendee" && room) {
    if (isDbConfigured()) {
      await completeAttendeeAuth(room, user.email);
    }
    return NextResponse.redirect(`${origin}/room/${room}/graph`);
  }

  return NextResponse.redirect(`${origin}/`);
}
