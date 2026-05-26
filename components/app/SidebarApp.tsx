"use client"

import { cn } from "@/lib/utils"
import {
  BarChart3, ClipboardCheck, FileText, Folder, FolderKanban, Headphones,
  LayoutDashboard, Settings, Tags, MonitorCog, Users, ScrollText, Plug, ShieldCheck,
} from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useMeQuery } from "@/modules/auth/hook/queries/use-me"
import { Separator } from "@/components/ui/separator"

const userNavItems = [
  { href: "/app/dashboard", icon: LayoutDashboard, label: "Dashboard" },
  { href: "/app/accountability", icon: FileText, label: "Prestações" },
  { href: "/app/projects", icon: FolderKanban, label: "Projetos" },
  { href: "/app/documents", icon: Folder, label: "Documentos" },
  { href: "/app/analysis", icon: ClipboardCheck, label: "Análises" },
  { href: "/app/categories", icon: Tags, label: "Categorias" },
  { href: "/app/reports", icon: BarChart3, label: "Relatórios" },
  { href: "/app/help", icon: Headphones, label: "Suporte" },
  { href: "/app/settings", icon: Settings, label: "Configurações" },
]

const adminNavItems = [
  { href: "/admin/help", icon: MonitorCog, label: "Chamados" },
  { href: "/admin/users", icon: Users, label: "Usuários" },
  { href: "/admin/roles", icon: ShieldCheck, label: "Roles & Permissões" },
  { href: "/admin/audit", icon: ScrollText, label: "Auditoria" },
  { href: "/admin/integrations", icon: Plug, label: "Integrações" },
]

function NavLink({
  href,
  icon: Icon,
  label,
  pathname,
}: {
  href: string
  icon: React.ElementType
  label: string
  pathname: string
}) {
  const active =
    pathname.startsWith(href) &&
    (href !== "/app/dashboard" || pathname === href)

  return (
    <Link
      href={href}
      className={cn(
        "group relative flex items-center gap-2.5 rounded-[7px] px-2.75 py-[8.5px] text-[13.5px] transition-all",
        active
          ? "bg-sky-400/10 font-medium text-white before:absolute before:top-[20%] before:left-0 before:h-[60%] before:w-[2.5px] before:rounded-r before:bg-linear-to-b before:from-sky-400 before:to-teal-400"
          : "text-white/40 hover:bg-white/5 hover:text-white/70"
      )}
    >
      <Icon
        className={cn(
          "size-3.75 shrink-0 transition-opacity",
          active ? "text-sky-400 opacity-100" : "opacity-50 group-hover:opacity-80"
        )}
      />
      {label}
    </Link>
  )
}

export function SidebarApp() {
  const pathname = usePathname()
  const { data: me } = useMeQuery()
  const isAdmin = me?.roles?.includes("ADMIN") ?? false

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
          <span className="text-lg font-semibold tracking-tight">Accountability</span>
        </div>
      </div>

      <nav className="flex flex-1 flex-col gap-0.5 space-y-1 overflow-y-auto px-2.5 py-3.5">
        {userNavItems.map((item) => (
          <NavLink key={item.href} {...item} pathname={pathname} />
        ))}

        {isAdmin && (
          <>
            <div className="px-2.75 pb-1 pt-3">
              <Separator className="mb-2 bg-white/10" />
              <span className="block text-[10.5px] font-semibold uppercase tracking-widest text-white/25">
                Administração
              </span>
            </div>
            {adminNavItems.map((item) => (
              <NavLink key={item.href} {...item} pathname={pathname} />
            ))}
          </>
        )}
      </nav>
    </aside>
  )
}
