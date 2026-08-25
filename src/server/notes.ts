import { createServerFn } from "@tanstack/react-start"
import { and, desc, eq, ilike, or } from "drizzle-orm"
import { z } from "zod"
import { nanoid } from "nanoid"

import { db } from "../db/index"
import { notes } from "../db/schema"

const noteTagSchema = z.enum(["PERSONAL", "WORK", "IDEA"])

const noteInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  body: z.string().trim().min(1).max(5000),
  tag: noteTagSchema,
})

const searchSchema = z.object({
  q: z.string().trim().max(120).optional().default(""),
  tag: noteTagSchema.optional(),
})

function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, "\\$&")
}

export const getNotes = createServerFn({ method: "GET" })
  .validator(searchSchema)
  .handler(async ({ data }) => {
    const search = escapeLike(data.q)
    const conditions = []

    if (search) {
      const pattern = `%${search}%`
      conditions.push(
        or(ilike(notes.title, pattern), ilike(notes.body, pattern)),
      )
    }

    if (data.tag) {
      conditions.push(eq(notes.tag, data.tag))
    }

    return await db
      .select()
      .from(notes)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(notes.updatedAt))
  })

export const createNote = createServerFn({ method: "POST" })
  .validator(noteInputSchema)
  .handler(async ({ data }) => {
    const now = new Date()

    await db.insert(notes).values({
      id: nanoid(),
      title: data.title,
      body: data.body,
      tag: data.tag,
      createdAt: now,
      updatedAt: now,
    })

    return { success: true }
  })

export const deleteNote = createServerFn({ method: "POST" })
  .validator(z.object({ id: z.string().min(1) }))
  .handler(async ({ data }) => {
    await db.delete(notes).where(eq(notes.id, data.id))

    return { success: true }
  })

export const updateNote = createServerFn({ method: "POST" })
  .validator(
    noteInputSchema.extend({
      id: z.string().min(1),
    }),
  )
  .handler(async ({ data }) => {
    await db
      .update(notes)
      .set({
        title: data.title,
        body: data.body,
        tag: data.tag,
        updatedAt: new Date(),
      })
      .where(eq(notes.id, data.id))

    return { success: true }
  })
