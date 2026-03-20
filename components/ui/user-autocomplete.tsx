"use client"

import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { createPortal } from "react-dom"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

export interface UserRecord {
  id: string
  name: string
  email?: string
  avatar?: string
}

interface Props {
  value: string
  onChange: (value: string) => void
  users: UserRecord[]
  /** Chamado com o query debounced — ideal para busca na API */
  onSearch?: (query: string) => void
  debounceMs?: number
  placeholder?: string
}

function useDebounce(value: string, delay: number) {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(t)
  }, [value, delay])
  return debounced
}

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("")
}

export function UserAutocomplete({
  value,
  onChange,
  users,
  onSearch,
  debounceMs = 300,
  placeholder = "Nome do responsável",
}: Props) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState(value)
  const [focusedIndex, setFocusedIndex] = useState(-1)
  const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({})

  const wrapperRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLDivElement>(null)
  const itemRefs = useRef<(HTMLDivElement | null)[]>([])

  const debouncedQuery = useDebounce(query, debounceMs)

  // Notifica API quando o query muda (debounced)
  useEffect(() => {
    onSearch?.(debouncedQuery)
  }, [debouncedQuery]) // eslint-disable-line react-hooks/exhaustive-deps

  // Sincroniza query quando value muda externamente (ex: reset do form)
  useEffect(() => {
    setQuery(value)
  }, [value])

  // Calcula posição do dropdown relativa ao viewport (position: fixed)
  useLayoutEffect(() => {
    if (!open || !wrapperRef.current) return
    const rect = wrapperRef.current.getBoundingClientRect()
    setDropdownStyle({
      position: "fixed",
      top: rect.bottom + 4,
      left: rect.left,
      width: rect.width,
      zIndex: 9999,
    })
  }, [open, query]) // recalcula se query mudar e a lista mudar de tamanho

  // Fecha ao clicar fora do input e do dropdown
  useEffect(() => {
    if (!open) return
    function handleMouseDown(e: MouseEvent) {
      if (wrapperRef.current?.contains(e.target as Node)) return
      if (listRef.current?.contains(e.target as Node)) return
      setOpen(false)
      setFocusedIndex(-1)
    }
    document.addEventListener("mousedown", handleMouseDown)
    return () => document.removeEventListener("mousedown", handleMouseDown)
  }, [open])

  // Scroll do item focado para a view
  useEffect(() => {
    if (focusedIndex >= 0) {
      itemRefs.current[focusedIndex]?.scrollIntoView({ block: "nearest" })
    }
  }, [focusedIndex])

  const filtered = users.filter(
    (u) =>
      u.name.toLowerCase().includes(query.toLowerCase()) ||
      u.email?.toLowerCase().includes(query.toLowerCase())
  )

  function handleSelect(user: UserRecord) {
    onChange(user.name)
    setQuery(user.name)
    setFocusedIndex(-1)
    setOpen(false)
  }

  // Reverte query para o valor salvo sem selecionar ninguém
  function handleRevert() {
    setQuery(value)
    setFocusedIndex(-1)
    setOpen(false)
  }

  function handleInput(val: string) {
    // Só atualiza o query local — onChange só é chamado em handleSelect
    setQuery(val)
    setFocusedIndex(-1)
    setOpen(true)
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (!open) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") setOpen(true)
      return
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault()
        setFocusedIndex((prev) => Math.min(prev + 1, filtered.length - 1))
        break
      case "ArrowUp":
        e.preventDefault()
        setFocusedIndex((prev) => Math.max(prev - 1, 0))
        break
      case "Enter":
        e.preventDefault()
        if (focusedIndex >= 0 && filtered[focusedIndex]) {
          handleSelect(filtered[focusedIndex])
        } else {
          handleRevert()
        }
        break
      case "Tab":
        if (focusedIndex >= 0 && filtered[focusedIndex]) {
          e.preventDefault()
          handleSelect(filtered[focusedIndex])
        }
        break
      case "Escape":
        e.preventDefault()
        handleRevert()
        break
    }
  }

  const selectedUser = users.find((u) => u.name === value)

  const dropdown = (
    <div
      ref={listRef}
      style={dropdownStyle}
      // onMouseDown no container inteiro: garante que nenhum clique dentro do dropdown tire o foco do input
      onMouseDown={(e) => e.preventDefault()}
      className={cn(
        "overflow-y-auto rounded-md bg-popover p-1 shadow-md ring-1 ring-foreground/10 max-h-56",
        !open && "hidden"
      )}
    >
      {filtered.length === 0 ? (
        <p className="px-3 py-4 text-center text-sm text-muted-foreground">
          Nenhum usuário encontrado
        </p>
      ) : (
        filtered.map((user, index) => (
          <div
            key={user.id}
            ref={(el) => { itemRefs.current[index] = el }}
            onClick={() => handleSelect(user)}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 transition-colors",
              focusedIndex === index
                ? "bg-accent text-accent-foreground"
                : "hover:bg-muted"
            )}
          >
            <Avatar className="h-8 w-8 shrink-0">
              <AvatarImage src={user.avatar} />
              <AvatarFallback className="text-xs">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{user.name}</p>
              {user.email && (
                <p className="truncate text-xs text-muted-foreground">
                  {user.email}
                </p>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  )

  return (
    <>
      <div ref={wrapperRef} className="relative">
        <div className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">
          {selectedUser ? (
            <Avatar className="h-6 w-6">
              <AvatarImage src={selectedUser.avatar} />
              <AvatarFallback className="text-[10px]">
                {getInitials(selectedUser.name)}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted text-xs text-muted-foreground">
              ?
            </div>
          )}
        </div>

        <Input
          value={query}
          placeholder={placeholder}
          className="pl-11 transition-all focus-visible:ring-2 focus-visible:ring-primary/50"
          onChange={(e) => handleInput(e.target.value)}
          onFocus={() => { if (users.length > 0) setOpen(true) }}
          onBlur={handleRevert}
          onKeyDown={handleKeyDown}
        />
      </div>

      {typeof window !== "undefined" && createPortal(dropdown, document.body)}
    </>
  )
}
