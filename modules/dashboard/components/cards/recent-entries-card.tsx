import Link from "next/link"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { ArrowUpRight } from "lucide-react"
import { RecentAccountability } from "../../model/DashboardModel"
import { RecentEntriesTable } from "../table/recent-entries-table"

interface Props {
  entries: RecentAccountability[]
  isLoading?: boolean
}

export function RecentEntriesCard({ entries, isLoading }: Props) {
  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Prestações Recentes</CardTitle>

        <Button variant="ghost" size="sm" className="gap-1 text-xs" asChild>
          <Link href="/app/accountability">
            Ver todas
            <ArrowUpRight className="size-3.5" />
          </Link>
        </Button>
      </CardHeader>

      <CardContent className="flex-1 overflow-hidden p-0">
        <div className="w-full overflow-x-auto">
          <RecentEntriesTable entries={entries} isLoading={isLoading} />
        </div>
      </CardContent>

      {!isLoading && entries.length > 0 && (
        <CardFooter className="border-t pt-3">
          <p className="text-xs text-muted-foreground">
            Exibindo as{" "}
            <span className="font-medium text-foreground">{entries.length}</span>{" "}
            prestações mais recentes
          </p>
        </CardFooter>
      )}
    </Card>
  )
}
