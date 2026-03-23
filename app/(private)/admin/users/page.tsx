"use client"

import { Inbox, Shield, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { useState } from "react"
import { UsersTab } from "@/modules/admin/components/tabs/users-tab"
import { RolesTab } from "@/modules/admin/components/tabs/roles-tab"
import { AccessRequestsTab } from "@/modules/admin/components/tabs/access-requests-tab"

// ─── Tab config ────────────────────────────────────────────────────────────────

const TABS = [
  { value: "users",   label: "Usuários",              icon: Users  },
  { value: "roles",   label: "Roles & Permissões",    icon: Shield },
  { value: "access",  label: "Solicitações de Acesso", icon: Inbox  },
] as const
type Tab = (typeof TABS)[number]["value"]

// ─── Page ──────────────────────────────────────────────────────────────────────

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState<Tab>("users")

  return (
    <div className="flex flex-col gap-6 p-6">
      {/* Header */}
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold">
          <Users className="size-6 text-primary" />
          Gestão de Usuários
        </h1>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Gerencie usuários, roles, permissões e solicitações de acesso.
        </p>
      </div>

      {/* Tab bar */}
      <div className="flex gap-0.5 rounded-xl border bg-muted/40 p-1 w-fit">
        {TABS.map((tab) => {
          const Icon = tab.icon
          return (
            <button
              key={tab.value}
              onClick={() => setActiveTab(tab.value)}
              className={cn(
                "flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-colors",
                activeTab === tab.value
                  ? "bg-background text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="size-4" />
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Tab content */}
      {activeTab === "users"  && <UsersTab />}
      {activeTab === "roles"  && <RolesTab />}
      {activeTab === "access" && <AccessRequestsTab />}
    </div>
  )
}
