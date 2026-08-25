import {
  pgEnum,
  pgTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/pg-core"

export const noteTag = pgEnum("note_tag", [
  "PERSONAL",
  "WORK",
  "IDEA",
])

export const notes = pgTable(
  "notes",
  {
    id: text("id").primaryKey(),
    title: varchar("title", { length: 120 }).notNull(),
    body: text("body").notNull(),
    tag: noteTag("tag").notNull().default("PERSONAL"),
    createdAt: timestamp("created_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
    updatedAt: timestamp("updated_at", {
      withTimezone: true,
    }).notNull().defaultNow(),
  },
)
