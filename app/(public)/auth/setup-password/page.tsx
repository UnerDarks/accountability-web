import { Suspense } from "react"
import { Loader2 } from "lucide-react"
import SetupPasswordForm from "@/modules/auth/components/form/SetupPasswordForm"

export default function SetupPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center gap-2 text-muted-foreground text-sm">
          <Loader2 className="h-4 w-4 animate-spin" />
          Carregando...
        </div>
      }
    >
      <SetupPasswordForm />
    </Suspense>
  )
}
