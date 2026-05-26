import { api } from "@/lib/axios"

export type HelpArticle = {
  id: string
  title: string
  content: string
  category: string | null
  published: boolean
  displayOrder: number
  createdAt: string
  updatedAt: string
}

export type CreateArticlePayload = {
  title: string
  content: string
  category?: string
  published: boolean
  displayOrder: number
}

export type UpdateArticlePayload = CreateArticlePayload

export const HelpArticlesService = {
  /** Público — apenas publicados */
  async listPublished(): Promise<HelpArticle[]> {
    const { data } = await api.get<HelpArticle[]>("/help/articles/published")
    return data
  },

  /** Admin — todos */
  async listAll(): Promise<HelpArticle[]> {
    const { data } = await api.get<HelpArticle[]>("/help/articles")
    return data
  },

  async create(payload: CreateArticlePayload): Promise<HelpArticle> {
    const { data } = await api.post<HelpArticle>("/help/articles", payload)
    return data
  },

  async update(id: string, payload: UpdateArticlePayload): Promise<HelpArticle> {
    const { data } = await api.put<HelpArticle>(`/help/articles/${id}`, payload)
    return data
  },

  async remove(id: string): Promise<void> {
    await api.delete(`/help/articles/${id}`)
  },
}
