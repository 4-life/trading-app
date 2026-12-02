import { useEffect, useRef, useState } from "react";

import { liquidationMove } from "@/lib/liquidation";
import type { Paper } from "@/types/paper";

const asPercent = (share: number) => `${(share * 100).toFixed(1)}%`;

// Where a position of this paper is liquidated, from the form's leverage as
// typed: the move against the entry (an averaging paper's: its first entry,
// before any add).
export function LiquidationHint({ paper }: { paper: Paper }) {
  const box = useRef<HTMLParagraphElement>(null);
  const [text, setText] = useState("");

  useEffect(() => {
    const form = box.current?.closest("form");
    if (!form) {
      return;
    }
    const maintenance = paper.maintenance_margin === null ? null : Number(paper.maintenance_margin);
    const update = () => {
      const leverage = Number(new FormData(form).get("leverage") ?? 0) || 0;
      const line = (short: boolean) => {
        const move = liquidationMove(leverage, maintenance, short);
        return move === null ? "—" : `${short ? "+" : "−"}${asPercent(move)}`;
      };
      const where =
        paper.direction === "both"
          ? `long ${line(false)} · short ${line(true)}`
          : line(paper.direction === "short");
      const first = paper.kind === "averaging" ? " (first entry, before any add)" : "";
      setText(`Liquidation: ${where} from the entry${first}.`);
    };
    update();
    form.addEventListener("input", update);
    return () => {
      form.removeEventListener("input", update);
    };
  }, [paper]);

  return (
    <p ref={box} className="text-xs text-muted-foreground">
      {text}
    </p>
  );
}
