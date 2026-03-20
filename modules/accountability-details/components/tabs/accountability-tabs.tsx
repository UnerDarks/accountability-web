import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { tabs } from "../../constant/tabs";
import { Badge } from "@/components/ui/badge";

interface Props {
  active: string
  onChange: (id: string) => void
  counts?: Record<string, number>
}

export function AccountabilityTabs({ active, onChange, counts = {} }: Props) {
  return (
    <div className="flex w-full items-center gap-1 rounded-md bg-muted p-1.5">
      {tabs.map((tab) => {
        const Icon     = tab.icon
        const isActive = active === tab.id
        const count    = counts[tab.id]

        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            className={cn(
              "relative flex items-center gap-2 rounded-sm px-3 py-1.5 text-sm font-medium",
              isActive ? "border border-border shadow-md" : ""
            )}
          >
            {isActive && (
              <motion.div
                layoutId="tab-indicator"
                className="absolute inset-0 z-0 rounded-sm bg-background shadow-sm"
                transition={{ type: "spring", stiffness: 500, damping: 35 }}
              />
            )}

            <span
              className={cn(
                "relative flex items-center gap-2",
                isActive ? "" : "text-muted-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              {tab.label}

              {count != null && count > 0 && (
                <Badge
                  variant="secondary"
                  className={cn("ml-1 text-xs", isActive ? "" : "text-muted-foreground")}
                >
                  {count}
                </Badge>
              )}
            </span>
          </button>
        )
      })}
    </div>
  )
}
