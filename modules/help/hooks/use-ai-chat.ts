"use client"

import { useState } from "react"
import { SupportService, ChatHistory } from "../services/support.service"

export type ChatMessage = {
  id: string
  role: "user" | "assistant"
  content: string
  timestamp: Date
}

export function useAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [isTyping, setIsTyping] = useState(false)

  async function sendMessage(content: string) {
    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: "user",
      content,
      timestamp: new Date(),
    }
    setMessages((prev) => [...prev, userMsg])
    setIsTyping(true)

    try {
      const history: ChatHistory[] = messages.map((m) => ({
        role: m.role,
        content: m.content,
      }))

      const { reply } = await SupportService.chat(content, history)

      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: reply,
          timestamp: new Date(),
        },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content:
            "Não consegui processar sua mensagem no momento. Tente novamente ou abra um ticket para que nossa equipe possa ajudá-lo.",
          timestamp: new Date(),
        },
      ])
    } finally {
      setIsTyping(false)
    }
  }

  function clearMessages() {
    setMessages([])
  }

  return { messages, isTyping, sendMessage, clearMessages }
}
