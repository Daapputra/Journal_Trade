import type { TradeDirection, TradeOutcome } from "./trade-constants";

export interface CalculateRParams {
  direction: TradeDirection;
  entryPrice: number;
  stopLoss: number;
  exitPrice: number;
}

export function calculateRMultiple({
  direction,
  entryPrice,
  stopLoss,
  exitPrice,
}: CalculateRParams): number | null {
  if (
    !Number.isFinite(entryPrice) ||
    !Number.isFinite(stopLoss) ||
    !Number.isFinite(exitPrice)
  ) {
    return null;
  }

  const riskDistance =
    direction === "BUY" ? entryPrice - stopLoss : stopLoss - entryPrice;

  // Jarak risiko tidak boleh 0 ( entry == sl ) atau negatif (sl terbalik)
  if (riskDistance <= 0) {
    return null;
  }

  const rewardDistance = 
    direction === "BUY" ? exitPrice - entryPrice : entryPrice - exitPrice;

  const rawR = rewardDistance / riskDistance;
  return Math.round(rawR * 100) / 100;
}  

export function inferOutcomeFromR(rMultiple: number): TradeOutcome {
    if (rMultiple > 0) return "WIN";
    if (rMultiple < 0) return "LOSS";
    return "BREAKEVEN";
}

export function formatRMultiple(value: number | string): string {
    const num = typeof value === "string" ? Number(value) : value;
    if (!Number.isFinite(num)) return "0.00R";
    const prefix = num > 0 ? "+" : "";
    return `${prefix}${num.toFixed(2)}R`;
}