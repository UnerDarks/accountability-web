import { HeaderApp } from "@/components/app/HeaderApp"
import { SidebarApp } from "@/components/app/SidebarApp"

interface Props {
  children: React.ReactNode
}

export default function LayoutApp({ children }: Props) {
  return (
    <div className="flex min-h-screen overflow-x-hidden">
      <SidebarApp />

      <div className="flex min-w-0 flex-1 flex-col ml-58">
        <HeaderApp />

        <main className="flex-1 flex-col p-6 mt-14">{children}</main>
      </div>
    </div>
  )
}
