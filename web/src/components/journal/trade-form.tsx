"use client";

import { useActionState, useState } from "react";
import { Check, Plus } from "lucide-react";
import {
  createTradeAction,
  type TradeActionState,
} from "@/server/trade-actions";
import {
  DEFAULT_PAIRS,
  DEFAULT_SETUP_TAGS,
  EMOTION_OPTIONS,
  QUICK_R_PRESETS,
  TRADE_DIRECTIONS,
  TRADING_SESSIONS,
  type TradeDirection,
} from "@/lib/trade-constants";
import { calculateRMultiple, formatRMultiple } from "@/lib/trade-math";

const initialState: TradeActionState = {};

export function TradeForm() {
  
}