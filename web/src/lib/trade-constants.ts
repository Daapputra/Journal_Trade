export const DEFAULT_PAIRS = [
    "XAUUSD",
    "EURUSD",
    "GBPUSD",
    "USDJPY",
    "BTCUSD",
] as const;

export const TRADE_DIRECTIONS = ["BUY", "SELL"] as const;
export type TradeDirection = (typeof TRADE_DIRECTIONS)[number];

export const TRADING_SESSIONS = ["Asia", "London", "New York"] as const;
export type TradingSession = (typeof TRADING_SESSIONS)[number];

export const TRADE_OUTCOMES = ["WIN", "LOSS", "BREAKEVEN"] as const;
export type TradeOutcome = (typeof TRADE_OUTCOMES)[number];

export const DEFAULT_SETUP_TAGS = [
    "Liquidity Sweep + MSS + PD Array",
    "Fair Value Gap (FVG)",
    "Order Block",
    "Market Structure Shift (MSS)",
    "Support & Resistance",
    "Supply & Demand",
    "FIbonacci Retracement",
    "Berita Makro AS",
] as const;

export const EMOTION_OPTIONS = [
    "Tenang",
    "Disipliin",
    "Percara Diri",
    "Ragu",
    "FOMO",
    "Serakah",
    "Takut",
    "Revenge Trade",
] as const;

export const QUICK_R_PRESETS = [-1, -0.5, 0, 1, 1.5, 2, 3] as const;