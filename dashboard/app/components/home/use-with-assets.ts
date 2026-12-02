import { useMemo } from "react";

import type { Loaded } from "@/lib/api";
import type { HomeData } from "@/server/home/loader";

// A section's data with the asset symbols (none if they didn't load) - for
// its asset select - and each one's maintenance margin.
export function useWithAssets<T>(
  data: Promise<Loaded<T>>,
  assets: HomeData["assets"],
): Promise<Loaded<{ value: T; assets: string[]; maintenance: Record<string, string | null> }>> {
  return useMemo(
    () =>
      Promise.all([data, assets]).then(([d, a]) =>
        d.ok
          ? {
              ok: true,
              data: {
                value: d.data,
                assets: a.ok ? a.data.map((x) => x.symbol) : [],
                maintenance: a.ok ? Object.fromEntries(a.data.map((x) => [x.symbol, x.maintenance_margin])) : {},
              },
            }
          : d,
      ),
    [data, assets],
  );
}
