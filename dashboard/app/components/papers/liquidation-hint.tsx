import { useEffect, useRef, useState } from "react";

import { liquidationMove } from "@/lib/liquidation";
import type { Paper } from "@/types/paper";

const asPercent = (share: number) => `${(share * 100).toFixed(1)}%`;

// Where a position of this paper is liquidated, from the form's values as
// typed: the move against the entry (an averaging paper's: its first entry,
// before any add). The edit form: the `paper`'s asset, direction and kind;
// the create form: the form's own, the asset's from `maintenance`. Nothing
// without an asset (a scanner: its coins' limits aren't known).
export function LiquidationHint({
  paper,
  maintenance = {},
}: {
  paper?: Paper;
  maintenance?: Record<string, string | null>;
}) {
  const box = useRef<HTMLParagraphElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    const form = box.current?.closest("form");
    if (!form) {
      return;
    }
    const update = () => {
      const data = new FormData(form);
      const field = (name: string) => String(data.get(name) ?? "");
      const kind = paper?.kind ?? field("kind");
      const direction = paper?.direction ?? field("direction");
      const asset = paper?.asset ?? field("asset");
      if (kind === "scanner" || !asset) {
        setText("");
        return;
      }
      const known = paper ? paper.maintenance_margin : (maintenance[asset] ?? null);
      const leverage = Number(field("leverage")) || 0;
      const line = (short: boolean) => {
        const move = liquidationMove(leverage, known === null ? null : Number(known), short);
        return move === null ? "—" : `${short ? "+" : "−"}${asPercent(move)}`;
      };
      const where =
        direction === "both" ? `long ${line(false)} · short ${line(true)}` : line(direction === "short");
      const first = kind === "averaging" ? " (first entry, before any add)" : "";
      setText(`Liquidation: ${where} from the entry${first}.`);
    };
    update();
    form.addEventListener("input", update);
    form.addEventListener("change", update);
    return () => {
      form.removeEventListener("input", update);
      form.removeEventListener("change", update);
    };
  }, [paper, maintenance]);

  return (
    <p ref={box} className="text-xs text-muted-foreground">
      {text}
    </p>
  );
}
