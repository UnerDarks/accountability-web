import { ReactNode } from "react"
import BrandPanel from "@/modules/auth/components/panel/BrandPanel"

interface Props {
  children: React.ReactNode
}

export default function AuthLayout({ children }: Props) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
      {/* Left: Brand Panel (hidden on mobile) */}
      <BrandPanel />

      {/* Right: Form Panel */}
      <div className="relative flex min-h-screen flex-col bg-[#FAFBFC]">
        {/* Subtle background texture */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.35]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 1px 1px, #CBD5E1 0.5px, transparent 0.5px)",
            backgroundSize: "32px 32px",
          }}
        />

        {/* Form centered */}
        <div className="relative z-10 flex flex-1 items-center justify-center px-6 py-10 sm:px-10">
          {children}
        </div>

        {/* Footer */}
        <div className="relative z-10 flex items-center justify-between px-6 pb-5 text-[11px] font-medium text-muted-foreground/50">
          <span>&copy; {new Date().getFullYear()} Domani Accountability</span>
          <div className="flex items-center gap-5">
            <a
              href="#"
              className="transition-colors duration-150 hover:text-muted-foreground/70"
            >
              Termos de uso
            </a>
            <a
              href="#"
              className="transition-colors duration-150 hover:text-muted-foreground/70"
            >
              Privacidade
            </a>
            <a
              href="#"
              className="transition-colors duration-150 hover:text-muted-foreground/70"
            >
              Suporte
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
