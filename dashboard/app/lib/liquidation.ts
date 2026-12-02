// How far against the entry a fresh position is force-closed at `leverage`
// (docs/execution-engine.md#liquidation): its remaining margin down to
// MAINTENANCE of it, or - reached first - to BUFFER x the exchange's
// `maintenance` margin of the notional (null: not known). A fraction: a long's
// drop, a short's rise. Keep in step with liquidation_price in
// app/execution_engine/demo.py.
const MAINTENANCE = 0.2;
const BUFFER = 1.1;

export function liquidationMove(leverage: number, maintenance: number | null, short: boolean): number | null {
  if (!(leverage > 0)) {
    return null;
  }
  const own = (1 - MAINTENANCE) / leverage;
  if (maintenance === null) {
    return own;
  }
  const k = maintenance * BUFFER;
  const exchange = short ? (1 + 1 / leverage) / (1 + k) - 1 : 1 - (1 - 1 / leverage) / (1 - k);
  return Math.min(own, exchange);
}
