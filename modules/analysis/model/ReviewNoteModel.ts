export type NoteAuthor = {
  id: string
  username: string
  email: string
}

export type ReviewNoteModel = {
  id: string
  reviewId: string
  content: string
  author: NoteAuthor
  createdAt: string   // ISO instant from backend
  updatedAt: string | null
}
