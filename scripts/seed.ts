import "dotenv/config"
import { count } from "drizzle-orm"
import { nanoid } from "nanoid"
import { drizzle } from "drizzle-orm/neon-http"
import { neon } from "@neondatabase/serverless"

import { notes } from "../src/db/schema.ts"

const sql = neon(process.env.DATABASE_URL!)
const db = drizzle(sql)

const seedNotes = [
  ["Plan the week", "Review priorities, block focused work, and keep the week realistic.", "WORK"],
  ["Portfolio polish", "Improve project descriptions and make the strongest technical work easy to understand.", "WORK"],
  ["Learn SQL joins", "Practice inner, left, right, and full joins with small datasets.", "IDEA"],
  ["Morning routine", "Keep the first hour simple: water, planning, and one important task.", "PERSONAL"],
  ["API error handling", "Return predictable error responses and show useful feedback in the UI.", "WORK"],
  ["Project idea", "Build a small developer dashboard for tracking applications and interview preparation.", "IDEA"],
  ["Read about indexes", "Understand when PostgreSQL indexes help and when they add unnecessary write cost.", "IDEA"],
  ["Interview story", "Prepare a concise explanation of a difficult bug and how it was diagnosed.", "PERSONAL"],
  ["Refactor notes UI", "Keep components focused and remove duplicated state or styling.", "WORK"],
  ["Weekend plans", "Make time for cricket, football, and a little project work.", "PERSONAL"],
  ["Django revision", "Review models, serializers, permissions, middleware, and request lifecycle.", "WORK"],
  ["React hooks", "Refresh useState, useEffect, memoization, and common state-management patterns.", "IDEA"],
  ["Database backup", "Document a simple backup and restore process before changing production data.", "WORK"],
  ["New book", "Choose one practical software engineering book and read a few pages every day.", "PERSONAL"],
  ["Search improvements", "Consider ranking exact title matches ahead of body-only matches later.", "IDEA"],
  ["Clean commit", "Group related changes into a small, descriptive Git commit before moving on.", "WORK"],
  ["Ideas inbox", "Capture small product ideas here before deciding whether they deserve implementation.", "IDEA"],
  ["Monthly goals", "Choose three measurable goals and review progress at the end of the month.", "PERSONAL"],
] as const

const [{ value: existingCount }] = await db.select({ value: count() }).from(notes)

if (existingCount > 0) {
  console.log(`Seed skipped: notes table already contains ${existingCount} note(s).`)
  process.exit(0)
}

const now = new Date()

await db.insert(notes).values(
  seedNotes.map(([title, body, tag]) => ({
    id: nanoid(),
    title,
    body,
    tag,
    createdAt: now,
    updatedAt: now,
  })),
)

console.log(`Seeded ${seedNotes.length} notes.`)
