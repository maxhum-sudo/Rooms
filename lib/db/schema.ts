import {
  pgTable,
  uuid,
  text,
  timestamp,
  boolean,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const organizers = pgTable("organizers", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  name: text("name"),
  authUserId: uuid("auth_user_id").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const rooms = pgTable("rooms", {
  id: uuid("id").primaryKey().defaultRandom(),
  organizerId: uuid("organizer_id")
    .notNull()
    .references(() => organizers.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  slug: text("slug").notNull().unique(),
  eventDate: text("event_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const attendees = pgTable(
  "attendees",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roomId: uuid("room_id")
      .notNull()
      .references(() => rooms.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    email: text("email").notNull(),
    title: text("title"),
    company: text("company"),
    phone: text("phone"),
    authUserId: uuid("auth_user_id"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("attendees_room_email_idx").on(table.roomId, table.email),
  ]
);

export const connections = pgTable("connections", {
  id: uuid("id").primaryKey().defaultRandom(),
  roomId: uuid("room_id")
    .notNull()
    .references(() => rooms.id, { onDelete: "cascade" }),
  fromAttendeeId: uuid("from_attendee_id")
    .notNull()
    .references(() => attendees.id, { onDelete: "cascade" }),
  toAttendeeId: uuid("to_attendee_id")
    .notNull()
    .references(() => attendees.id, { onDelete: "cascade" }),
  met: boolean("met").notNull().default(false),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const waitlistEntries = pgTable("waitlist_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  email: text("email").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type Organizer = typeof organizers.$inferSelect;
export type Room = typeof rooms.$inferSelect;
export type Attendee = typeof attendees.$inferSelect;
export type Connection = typeof connections.$inferSelect;
