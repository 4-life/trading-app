import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Paper } from "@/types/paper";

import { BatchSweepDialog } from "./batch-sweep-dialog";
import { CreatePaperDialog } from "./create-paper-modal";
import { useFavouritePapers } from "./hooks/use-favourite-papers";
import { usePaperFilter } from "./hooks/use-paper-filter";
import { filterPapers, knownFilter, PapersFilters } from "./papers-filters";
import { PapersTable } from "./papers-table";

// docs/dashboard.md#papers
export function PapersCard({
  papers,
  assets,
  maintenance,
}: {
  papers: Paper[] | null;
  assets: string[];
  maintenance: Record<string, string | null>; // per asset (the create form's liquidation)
}) {
  const [saved, change] = usePaperFilter();
  const [favourites, toggleFavourite] = useFavouritePapers();
  const filter = papers === null ? saved : knownFilter(papers, saved);
  const shown = papers === null ? [] : filterPapers(papers, filter, favourites);
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle>Papers</CardTitle>
        <div className="flex gap-2">
          <BatchSweepDialog papers={papers ?? []} />
          <CreatePaperDialog assets={assets} maintenance={maintenance} />
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {papers === null ? (
          <p className="text-sm text-muted-foreground">Unavailable</p>
        ) : papers.length === 0 ? (
          <p className="text-sm text-muted-foreground">No papers yet</p>
        ) : (
          <>
            <PapersFilters papers={papers} filter={filter} onChange={change} />
            {shown.length === 0 ? (
              <p className="text-sm text-muted-foreground">No papers match the filter</p>
            ) : (
              <PapersTable papers={shown} favourites={favourites} onToggleFavourite={toggleFavourite} />
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
