"use client"

import { cn } from "@/lib/utils"
import { BarChart3, ClipboardCheck, FileText, Folder, Headphones, LayoutDashboard, Settings, Tags, MonitorCog, Users, ScrollText, Plug } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"

const navItems = [
  { href: "/app/dashboard", icon: LayoutDashboard, label: "Dashboard", isAdmin: false },
  { href: "/app/accountability", icon: FileText, label: "Prestações", isAdmin: false },
  { href: "/app/documents", icon: Folder, label: "Documentos", isAdmin: false },
  { href: "/app/analysis", icon: ClipboardCheck, label: "Análises", isAdmin: false },
  { href: "/app/categories", icon: Tags, label: "Categorias", isAdmin: false },
  { href: "/app/reports", icon: BarChart3, label: "Relatórios", isAdmin: false },
  { href: "/app/help", icon: Headphones, label: "Suporte", isAdmin: false },
  { href: "/app/settings", icon: Settings, label: "Configurações", isAdmin: false },
  { href: "/admin/help", icon: MonitorCog, label: "Chamados", isAdmin: true },
  { href: "/admin/users", icon: Users, label: "Usuarios", isAdmin: true },
  { href: "/admin/audit", icon: ScrollText, label: "Auditoria", isAdmin: true },
  { href: "/admin/integrations", icon: Plug, label: "Integrações", isAdmin: true },
]

export function SidebarApp() {
  const pathname = usePathname()

  return (
    <aside className="fixed flex h-screen rounded-r-3xl w-58 flex-col border-r border-white/10 bg-[#111318] text-white">
      <div className="flex h-15.5 items-center gap-2.75 border-b border-white/10 px-4.5">
        <Image
          width={62}
          height={64}
          alt="logo"
          src="/logo.png"
          className="flex items-center justify-center"
        />

        <div className="leading-tight">
          <span className="text-lg font-semibold tracking-tight">
            Accountability
          </span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 space-y-1 px-2.5 py-3.5">
        {navItems
          .filter((item) => !item.isAdmin)
          .map((item) => {
          const active = pathname.startsWith(item.href) && (item.href !== "/app/dashboard" || pathname === item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "group relative flex items-center gap-2.5 rounded-[7px] px-2.75 py-[8.5px] text-[13.5px] transition-all",
                active
                  ? "bg-sky-400/10 font-medium text-white before:absolute before:top-[20%] before:left-0 before:h-[60%] before:w-[2.5px] before:rounded-r before:bg-linear-to-b before:from-sky-400 before:to-teal-400"
                  : "text-white/40 hover:bg-white/5 hover:text-white/70"
              )}
            >
              <item.icon
                className={cn("size-3.75 shrink-0 transition-opacity", active ? "text-sky-400 opacity-100" : "opacity-50 group-hover:opacity-80")}
              />
              {item.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}
