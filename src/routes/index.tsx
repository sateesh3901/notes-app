import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router"
import { useState } from "react"
import {
  createNote,
  deleteNote,
  getNotes,
  updateNote,
} from "../server/notes"

const tags = [
  { value: "PERSONAL", label: "Personal" },
  { value: "WORK", label: "Work" },
  { value: "IDEA", label: "Idea" },
] as const

type Tag = (typeof tags)[number]["value"]
type SearchParams = { q: string; tag?: Tag }

type NoteForm = {
  title: string
  body: string
  tag: Tag
}

export const Route = createFileRoute("/")({
  ssr: false,
  validateSearch: (search): SearchParams => ({
    q: typeof search.q === "string" ? search.q : "",
    tag:
      search.tag === "PERSONAL" ||
      search.tag === "WORK" ||
      search.tag === "IDEA"
        ? search.tag
        : undefined,
  }),
  loaderDeps: ({ search }) => search,
  loader: ({ deps }) => getNotes({ data: deps }),
  pendingComponent: LoadingState,
  errorComponent: ErrorState,
  component: Home,
})

function Home() {
  const notes = Route.useLoaderData()
  const search = Route.useSearch()
  const navigate = useNavigate({ from: "/" })
  const router = useRouter()

  const [form, setForm] = useState<NoteForm>({
    title: "",
    body: "",
    tag: "PERSONAL",
  })
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editForm, setEditForm] = useState<NoteForm>({
    title: "",
    body: "",
    tag: "PERSONAL",
  })
  const [searchInput, setSearchInput] = useState(search.q)
  const [isSaving, setIsSaving] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)
  const [error, setError] = useState("")

  async function refresh() {
    await router.invalidate()
  }

  async function handleCreate(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError("")

    if (form.title.trim().length < 3) {
      setError("Title must be at least 3 characters.")
      return
    }

    if (!form.body.trim()) {
      setError("Note content is required.")
      return
    }

    setIsSaving(true)

    try {
      await createNote({
        data: {
          title: form.title.trim(),
          body: form.body.trim(),
          tag: form.tag,
        },
      })
      setForm({ title: "", body: "", tag: "PERSONAL" })
      await refresh()
    } catch {
      setError("Could not create the note. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpdate(id: string) {
    setError("")

    if (editForm.title.trim().length < 3 || !editForm.body.trim()) {
      setError("Title must be at least 3 characters and content is required.")
      return
    }

    setIsSaving(true)

    try {
      await updateNote({
        data: {
          id,
          title: editForm.title.trim(),
          body: editForm.body.trim(),
          tag: editForm.tag,
        },
      })
      setEditingId(null)
      await refresh()
    } catch {
      setError("Could not update the note. Please try again.")
    } finally {
      setIsSaving(false)
    }
  }

  async function handleDelete(id: string) {
    if (!window.confirm("Delete this note? This cannot be undone.")) {
      return
    }

    setError("")
    setDeletingId(id)

    try {
      await deleteNote({ data: { id } })
      if (editingId === id) {
        setEditingId(null)
      }
      await refresh()
    } catch {
      setError("Could not delete the note. Please try again.")
    } finally {
      setDeletingId(null)
    }
  }

  async function updateTag(tag: Tag | undefined) {
    await navigate({
      search: (current) => ({
        ...current,
        tag,
      }),
    })
  }

  async function submitSearch(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    await navigate({
      search: (current) => ({
        ...current,
        q: searchInput.trim(),
      }),
    })
  }

  async function clearSearch() {
    setSearchInput("")
    await navigate({
      search: (current) => ({
        ...current,
        q: "",
      }),
    })
  }

  function startEditing(note: (typeof notes)[number]) {
    setEditingId(note.id)
    setEditForm({
      title: note.title,
      body: note.body,
      tag: note.tag,
    })
    setError("")
  }

  const activeTag = search.tag
  const hasFilters = Boolean(search.q || activeTag)

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <span className="eyebrow">PERSONAL WORKSPACE</span>
          <h1>My Notes</h1>
          <p>Capture ideas, organize your work, and keep important thoughts close.</p>
        </div>
        <div className="note-count">
          <strong>{notes.length}</strong>
          <span>{notes.length === 1 ? "note" : "notes"}</span>
        </div>
      </section>

      <section className="panel create-panel">
        <div className="section-heading">
          <div>
            <span className="section-kicker">NEW NOTE</span>
            <h2>Create something worth keeping</h2>
          </div>
        </div>

        <form className="note-form" onSubmit={handleCreate}>
          <label>
            <span>Title</span>
            <input
              value={form.title}
              maxLength={120}
              onChange={(event) =>
                setForm((current) => ({ ...current, title: event.target.value }))
              }
              placeholder="Give your note a clear title"
            />
          </label>

          <label>
            <span>Content</span>
            <textarea
              value={form.body}
              maxLength={5000}
              onChange={(event) =>
                setForm((current) => ({ ...current, body: event.target.value }))
              }
              placeholder="Write down an idea, task, reminder, or thought..."
              rows={5}
            />
          </label>

          <div className="form-row">
            <label className="tag-field">
              <span>Tag</span>
              <select
                value={form.tag}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    tag: event.target.value as Tag,
                  }))
                }
              >
                {tags.map((tag) => (
                  <option key={tag.value} value={tag.value}>
                    {tag.label}
                  </option>
                ))}
              </select>
            </label>

            <button className="primary-button" disabled={isSaving} type="submit">
              {isSaving ? "Saving..." : "Create note"}
            </button>
          </div>
        </form>
      </section>

      {error && <div className="alert">{error}</div>}

      <section className="toolbar">
        <form className="search-box" onSubmit={submitSearch}>
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search title or content..."
            aria-label="Search notes"
          />
          {searchInput && (
            <button type="button" className="icon-button" onClick={clearSearch} aria-label="Clear search">
              ×
            </button>
          )}
          <button className="search-button" type="submit">Search</button>
        </form>

        <div className="filter-group" aria-label="Filter notes by tag">
          <button
            className={!activeTag ? "filter-button active" : "filter-button"}
            onClick={() => updateTag(undefined)}
            type="button"
          >
            All
          </button>
          {tags.map((tag) => (
            <button
              key={tag.value}
              className={activeTag === tag.value ? "filter-button active" : "filter-button"}
              onClick={() => updateTag(tag.value)}
              type="button"
            >
              {tag.label}
            </button>
          ))}
        </div>
      </section>

      <section className="notes-section">
        <div className="section-heading list-heading">
          <div>
            <span className="section-kicker">YOUR COLLECTION</span>
            <h2>{hasFilters ? "Filtered notes" : "Recent notes"}</h2>
          </div>
          {hasFilters && (
            <button
              className="text-button"
              type="button"
              onClick={() => {
                setSearchInput("")
                navigate({ search: { q: "", tag: undefined } })
              }}
            >
              Clear filters
            </button>
          )}
        </div>

        {notes.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">✦</div>
            <h3>{hasFilters ? "No matching notes" : "Your notes will appear here"}</h3>
            <p>
              {hasFilters
                ? "Try a different search term or tag."
                : "Create your first note above and start building your collection."}
            </p>
          </div>
        ) : (
          <div className="notes-grid">
            {notes.map((note) => (
              <article className="note-card" key={note.id}>
                {editingId === note.id ? (
                  <div className="edit-form">
                    <input
                      value={editForm.title}
                      maxLength={120}
                      onChange={(event) =>
                        setEditForm((current) => ({ ...current, title: event.target.value }))
                      }
                      placeholder="Note title"
                    />
                    <textarea
                      value={editForm.body}
                      maxLength={5000}
                      onChange={(event) =>
                        setEditForm((current) => ({ ...current, body: event.target.value }))
                      }
                      rows={6}
                      placeholder="Note content"
                    />
                    <select
                      value={editForm.tag}
                      onChange={(event) =>
                        setEditForm((current) => ({
                          ...current,
                          tag: event.target.value as Tag,
                        }))
                      }
                    >
                      {tags.map((tag) => (
                        <option key={tag.value} value={tag.value}>
                          {tag.label}
                        </option>
                      ))}
                    </select>
                    <div className="card-actions">
                      <button
                        className="primary-button small"
                        disabled={isSaving}
                        type="button"
                        onClick={() => handleUpdate(note.id)}
                      >
                        {isSaving ? "Saving..." : "Save changes"}
                      </button>
                      <button className="secondary-button small" type="button" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <div className="card-topline">
                      <span className={`tag-badge tag-${note.tag.toLowerCase()}`}>
                        {note.tag.toLowerCase()}
                      </span>
                      <span className="note-date">
                        {new Date(note.updatedAt).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <h3>{note.title}</h3>
                    <p className="note-body">{note.body}</p>
                    <div className="card-footer">
                      <button className="secondary-button small" type="button" onClick={() => startEditing(note)}>
                        Edit
                      </button>
                      <button
                        className="danger-button small"
                        type="button"
                        disabled={deletingId === note.id}
                        onClick={() => handleDelete(note.id)}
                      >
                        {deletingId === note.id ? "Deleting..." : "Delete"}
                      </button>
                    </div>
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="app-footer">Built with TanStack Start · Drizzle · PostgreSQL</footer>
    </main>
  )
}

function LoadingState() {
  return (
    <main className="app-shell">
      <div className="loading-state">
        <div className="spinner" />
        <p>Loading your notes...</p>
      </div>
    </main>
  )
}

function ErrorState({ error }: { error: Error }) {
  return (
    <main className="app-shell">
      <div className="empty-state">
        <div className="empty-icon">!</div>
        <h3>Could not load notes</h3>
        <p>{error.message || "Something went wrong while loading your notes."}</p>
      </div>
    </main>
  )
}
