import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { RecentEntriesTable } from "../table/recent-entries-table";

export function RecentEntriesCard() {
    return (
        <Card className="flex h-full flex-col">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Recent Account Entries</CardTitle>

              <Button variant="ghost" size="sm">
                View all
              </Button>
            </CardHeader>

            <CardContent className="flex-1 overflow-hidden p-0">
              <div className="w-full overflow-x-auto">
                <RecentEntriesTable />
              </div>
            </CardContent>
            <CardFooter className="flex items-center justify-between border-t pt-4">
              <p className="text-s, text-muted-foreground">
                Showing <span className="font-medium">1-4</span> of{" "}
                <span className="font-medium">42</span> entries
              </p>

              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm">
                  Previous
                </Button>

                <Button variant="outline" size="sm">
                  Next
                </Button>
              </div>
            </CardFooter>
          </Card>
    );
}