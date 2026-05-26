"use client"

import {
  ChevronDown,
  HelpCircle,
  LogOut,
  SearchIcon,
  Settings,
  User,
} from "lucide-react"
import { NotificationBell } from "@/components/app/NotificationBell"
import { useRouter } from "next/navigation"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useMeQuery } from "@/modules/auth/hook/queries/use-me"
import { useLogout } from "@/modules/auth/hook/mutations/use-logout"

function getInitials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("")
}

export function HeaderApp() {
  const { data: me, isLoading } = useMeQuery()
  const { logout } = useLogout()
  const router = useRouter()

  return (
    <header className="fixed top-0 left-58 right-0 flex h-14 items-center justify-between border-b bg-background px-6 z-50">
      {/* LEFT */}
      <div className="flex items-center gap-6">
        <div className="relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-muted-foreground">
            <SearchIcon className="size-4" />
          </div>
          <Input
            type="search"
            placeholder="Buscar..."
            className="w-62.5 pl-9"
          />
        </div>
      </div>

      {/* RIGHT */}
      <div className="flex items-center gap-2">
        <NotificationBell />

        <Button variant="ghost" size="icon" onClick={() => router.push("/app/help")}>
          <HelpCircle className="h-5 w-5" />
        </Button>

        <DropdownMenu>
          <DropdownMenuTrigger className="flex items-center gap-2 rounded-md px-2 py-1 transition-colors hover:bg-muted focus:outline-none">
            <Avatar className="h-7 w-7">
              <AvatarFallback className="bg-primary/10 text-primary text-xs font-semibold">
                {isLoading ? "…" : getInitials(me?.username ?? "?")}
              </AvatarFallback>
            </Avatar>

            {isLoading ? (
              <Skeleton className="h-4 w-28" />
            ) : (
              <span className="text-sm font-medium">{me?.username ?? "Usuário"}</span>
            )}

            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end" className="w-52">
            {/* User info header */}
            <DropdownMenuLabel className="pb-1">
              <p className="text-sm font-medium">{me?.username ?? "Usuário"}</p>
              <p className="text-xs font-normal text-muted-foreground truncate">{me?.email ?? ""}</p>
            </DropdownMenuLabel>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="gap-2 cursor-pointer"
              onClick={() => router.push("/app/settings")}
            >
              <User className="h-4 w-4 text-muted-foreground" />
              Perfil
            </DropdownMenuItem>

            <DropdownMenuItem
              className="gap-2 cursor-pointer"
              onClick={() => router.push("/app/settings")}
            >
              <Settings className="h-4 w-4 text-muted-foreground" />
              Configurações
            </DropdownMenuItem>

            <DropdownMenuSeparator />

            <DropdownMenuItem
              className="gap-2 cursor-pointer text-red-500 focus:text-red-500 focus:bg-red-50 dark:focus:bg-red-950/30"
              onClick={logout}
            >
              <LogOut className="h-4 w-4" />
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
