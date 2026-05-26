import axios from "axios"
import {
  TOKEN_COOKIE,
  REFRESH_TOKEN_COOKIE,
  setCookie,
  getCookie,
  removeCookie,
} from "./cookies"

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
})

// ─── Fila para requisições que chegaram durante o refresh ──────────────────────
type QueueEntry = {
  resolve: (token: string) => void
  reject: (err: unknown) => void
}

let isRefreshing = false
let failedQueue: QueueEntry[] = []

function processQueue(error: unknown, token: string | null) {
  failedQueue.forEach((entry) => {
    if (error) entry.reject(error)
    else entry.resolve(token!)
  })
  failedQueue = []
}

function clearSession() {
  if (typeof document === "undefined") return
  removeCookie(TOKEN_COOKIE)
  removeCookie(REFRESH_TOKEN_COOKIE)
}

function redirectToLogin() {
  if (typeof window !== "undefined") {
    window.location.replace("/auth/sign-in")
  }
}

// ─── Request interceptor ──────────────────────────────────────────────────────
// Injeta o access token em todas as requisições

api.interceptors.request.use((config) => {
  const token = getCookie(TOKEN_COOKIE)
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// ─── Response interceptor ─────────────────────────────────────────────────────
// 401 → tenta renovar via refresh token → reexecuta a requisição original
// Se o refresh falhar → limpa sessão e redireciona para login

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (!axios.isAxiosError(error)) return Promise.reject(error)

    // DETECÇÃO GLOBAL DE FALHA ─────
    /* if (!error.response) {
      if (typeof window !== "undefined") {
        window.location.replace("/500")
      }
      return Promise.reject(error)
    } */

   /*  if (error.response.status >= 500) {
      if (typeof window !== "undefined") {
        window.location.replace("/500")
      }
      return Promise.reject(error)
    } */

    const originalRequest = error.config as typeof error.config & {
      _retry?: boolean
    }
    const status = error.response?.status

    // Se não for 401, ou já tentou uma vez, ou é a própria rota de refresh → rejeita direto
    if (
      status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/refresh")
    ) {
      // Refresh falhou → logout
      if (originalRequest.url?.includes("/auth/refresh")) {
        clearSession()
        redirectToLogin()
      }
      return Promise.reject(error)
    }

    // Se já está fazendo refresh, enfileira esta requisição
    if (isRefreshing) {
      return new Promise<string>((resolve, reject) => {
        failedQueue.push({ resolve, reject })
      })
        .then((newToken) => {
          originalRequest.headers!["Authorization"] = `Bearer ${newToken}`
          return api(originalRequest)
        })
        .catch((err) => Promise.reject(err))
    }

    // Inicia o refresh
    originalRequest._retry = true
    isRefreshing = true

    const refreshToken = getCookie(REFRESH_TOKEN_COOKIE)

    if (!refreshToken) {
      isRefreshing = false
      processQueue(new Error("No refresh token"), null)
      clearSession()
      redirectToLogin()
      return Promise.reject(error)
    }

    try {
      // Usa axios puro (sem interceptor) para evitar loop infinito
      const { data } = await axios.post(
        `${process.env.NEXT_PUBLIC_API_URL}/auth/refresh`,
        { refreshToken },
        { headers: { "Content-Type": "application/json" } }
      )

      const newAccessToken: string = data.accessToken
      const newRefreshToken: string = data.refreshToken

      // Salva os novos tokens
      setCookie(TOKEN_COOKIE, newAccessToken)
      setCookie(REFRESH_TOKEN_COOKIE, newRefreshToken)

      // Destrava a fila com o novo access token
      processQueue(null, newAccessToken)

      // Reexecuta a requisição original
      originalRequest.headers!["Authorization"] = `Bearer ${newAccessToken}`
      return api(originalRequest)
    } catch (refreshError) {
      processQueue(refreshError, null)
      clearSession()
      redirectToLogin()
      return Promise.reject(refreshError)
    } finally {
      isRefreshing = false
    }
  }
)
