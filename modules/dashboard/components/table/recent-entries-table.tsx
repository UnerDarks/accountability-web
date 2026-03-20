import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { ArrowDownLeft, ArrowUpRight } from "lucide-react"

export function RecentEntriesTable() {
  const headItems = ["Date", "Account", "Description", "Amount", "Status"]

  const entries = [
    {
      date: "10 Mar 2026",
      account: "Sales",
      initials: "S",
      description: "Payment received",
      amount: 2500,
      type: "income",
      status: "Completed",
    },
    {
      date: "09 Mar 2026",
      account: "Marketing",
      initials: "M",
      description: "Ad campaign",
      amount: -800,
      type: "expense",
      status: "Pending",
    },
    {
      date: "08 Mar 2026",
      account: "Operations",
      initials: "O",
      description: "Office supplies",
      amount: -120,
      type: "expense",
      status: "Processing",
    },
  ]

  return (
    <Table className="w-full">
      <TableHeader className="bg-muted/40">
        <TableRow>
          {headItems.map((item) => (
            <TableHead
              key={item}
              className={item === "Amount" ? "text-right" : ""}
            >
              {item}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      <TableBody>
        {entries.map((entry, index) => {
          const isIncome = entry.type === "income"

          return (
            <TableRow
              key={index}
              className="transition-colors hover:bg-muted/50"
            >
              <TableCell>{entry.date}</TableCell>

              <TableCell>
                <div className="flex items-center gap-2">
                  <Avatar className="h-7 w-7">
                    <AvatarFallback>{entry.initials}</AvatarFallback>
                  </Avatar>
                  {entry.account}
                </div>
              </TableCell>

              <TableCell className="flex items-center gap-2 text-muted-foreground">
                {isIncome ? (
                  <ArrowUpRight className="h-4 w-4 text-green-500" />
                ) : (
                  <ArrowDownLeft className="h-4 w-4 text-red-500" />
                )}
                {entry.description}
              </TableCell>

              <TableCell
                className={`text-right font-medium ${
                  isIncome ? "text-green-600" : "text-red-500"
                }`}
              >
                {isIncome ? "+" : "-"}${Math.abs(entry.amount)}
              </TableCell>

              <TableCell>
                <Badge
                  variant={
                    entry.status === "Completed"
                      ? "default"
                      : entry.status === "Pending"
                      ? "secondary"
                      : "outline"
                  }
                >
                  {entry.status}
                </Badge>
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>
    </Table>
  )
}