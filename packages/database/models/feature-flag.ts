import { pgTable, uuid, varchar, timestamp, boolean } from "drizzle-orm/pg-core";

/** Admin overrides for product features. A missing row means "use the default in code". */
export const featureFlagsTable = pgTable("feature_flags", {
  key: varchar("key", { length: 60 }).primaryKey(),
  enabled: boolean("enabled").notNull(),
  updatedBy: uuid("updated_by"),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});
