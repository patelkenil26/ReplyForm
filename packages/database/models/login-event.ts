import {
  pgTable,
  uuid,
  varchar,
  boolean,
  doublePrecision,
  timestamp,
  index,
} from "drizzle-orm/pg-core";
import { usersTable } from "./user";

/**
 * Where and how each user signed in, as reported by ChaiAuth (the `login_context` claim of the ID token).
 * ChaiAuth derives it from the sign-in request itself, so ReplyForm does not collect any of it.
 */
export const loginEventsTable = pgTable(
  "login_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => usersTable.id, { onDelete: "cascade" }),
    /** ChaiAuth's id for this sign-in. Unique, so replaying the same callback cannot add a duplicate. */
    chaiauthEventId: varchar("chaiauth_event_id", { length: 64 }).notNull().unique(),
    /** password | email_code | mfa | google | github ... */
    method: varchar("method", { length: 30 }).notNull(),

    browser: varchar("browser", { length: 100 }),
    browserVersion: varchar("browser_version", { length: 50 }),
    os: varchar("os", { length: 100 }),
    device: varchar("device", { length: 20 }),
    language: varchar("language", { length: 35 }),

    ip: varchar("ip", { length: 64 }),
    country: varchar("country", { length: 2 }),
    region: varchar("region", { length: 100 }),
    city: varchar("city", { length: 100 }),
    timezone: varchar("timezone", { length: 64 }),
    /** Approximate (derived from the IP). Not a GPS position. */
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),

    isNewDevice: boolean("is_new_device").default(false).notNull(),
    /** When ChaiAuth says the sign-in happened. */
    signedInAt: timestamp("signed_in_at").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (t) => [index("login_events_user_signed_in_idx").on(t.userId, t.signedInAt)],
);

export type SelectLoginEvent = typeof loginEventsTable.$inferSelect;
export type InsertLoginEvent = typeof loginEventsTable.$inferInsert;
