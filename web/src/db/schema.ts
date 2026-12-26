import { sql } from "drizzle-orm";
import {
    boolean,
    index,
    jsonb, 
    numeric, 
    pgEnum,
    pgPolicy,
    pgTable, 
    text, 
    timestamp, 
    uuid,
} from "drizzle-orm/pg-core";
import { authenticatedRole, authUid } from "drizzle-orm/supabase";

// Bentuk data JSON untuk metrik evaluasi model ML XAUUSD
export interface ModelMetrics {
    accuracy?: number;
    f1_macro?: number;
    precision_macro?: number;
    recall_macro?: number;
}

// Bentuk data JSON untuk peluang kelas prediksi AI
export interface PredictionProbabilities {
    BUY: number;
    SELL: number;
    HOLD: number;
}

// Tabel Profil & Pengaturan Akun trader (1 baris per user login)
export const profiles = pgTable("profiles", {
    userId: uuid("user_id").primaryKey(),
    displayName: text("display_name"),
    initialBalance: numeric("initial_balance", {precision: 14, scale:2}).default("1000.00").notNull(),
    accountCurrency:text("account_currency").default("USD").notNull(),
    defaultRiskPercent: numeric("default_risk_percent", {precision: 5, scale: 2}).default("1.00").notNull(),
    customPairs: jsonb("custom_pairs").$type<string[]>().default([]).notNull(),
    customTags: jsonb("custom_tags").$type<string[]>().default([]).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true}).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true}).defaultNow().notNull(),
},
(t) => [
    pgPolicy("profiles_isolation_policy", {
        for: "all",
        to: authenticatedRole,
        using: sql`${t.userId} = ${authUid}`,
        withCheck: sql`${t.userId} = ${authUid}`,
    }),
]
).enableRLS();

// Tabel Versi Model Machine Learning 
export const modelVersions = pgTable("model_versions", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    featuresVersion: text("features_version").notNull(),
    metrics: jsonb("metrics").$type<ModelMetrics>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true}).defaultNow().notNull(),
},
() => [
    pgPolicy("model_versions_read_policy", {
        for: "select",
        to: authenticatedRole,
        using: sql`true`,
    }),
  ]
).enableRLS();

// Tabel Riwayat Prediksi AI XAUUSD - Shadow Mode
export const aiPredictions = pgTable("ai_predictions", {
    id: uuid("id").defaultRandom().primaryKey(),
    modelId: uuid("model_id")
        .references(() => modelVersions.id, { onDelete: "cascade"})
        .notNull(),
    symbol: text("symbol").default("XAUUSD").notNull(),
    timeframe: text("timeframe").default("H1").notNull(),
    candleTime: timestamp("candle_time", { withTimezone: true}).notNull(),
    predictedClass: text("predicted_class").$type<"BUY" | "HOLD" | "SELL">().notNull(),
    probabilities: jsonb("probabilities").$type<PredictionProbabilities>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true}).defaultNow().notNull(),
},
() => [
    pgPolicy("ai_predictions_read_only", {
        for: "select",
        to: authenticatedRole,
        using: sql`true`,
    }),
  ]
).enableRLS();

// Daftar pilihan terkunci (Enum) untuk Jurnal Trading
export const tradeDirectionEnum = pgEnum("trade_direction", ["BUY", "SELL"]);
export const tradingSessionEnum = pgEnum("trading_session", ["Asia", "London", "New York"]);
export const tradeOutcomeEnum = pgEnum("trade_outcome", ["WIN", "LOSS", "BREAKEVEN"]);
export const entrySourceEnum = pgEnum("entry_source", ["manual", "ai_assisted"]);

// Tabel Utama Jurnal Trading 
export const trades = pgTable(
    "trades",
    {
        id: uuid("id").defaultRandom().primaryKey(),
        userId: uuid("user_id").notNull(),

        // Identitas & waktu
        symbol: text("symbol").notNull(),
        direction: tradeDirectionEnum("direction").notNull(),
        session: tradingSessionEnum("session").notNull(),
        openedAt: timestamp("opened_at", { withTimezone: true}).defaultNow().notNull(),
        closedAt: timestamp("closed_at", { withTimezone: true}),

        // Eksekusi & Risiko (opsional)
        entryPrice: numeric("entry_price", { precision: 18, scale: 6 }),
        stopLoss: numeric("stop_loss", { precision: 18, scale: 6 }),
        takeProfit: numeric("take_profit", { precision: 18, scale: 6}),
        exitPrice: numeric("exit_price", { precision: 18, scale: 6 }),
        lotSize: numeric("lot_size", { precision: 10, scale: 2 }),
        riskPercent: numeric("risk_percent", { precision: 5, scale: 2 }),
        riskAmount: numeric("risk_amount", { precision: 14, scale: 2 }),

        // Hasil & R-Multiple
        outcome: tradeOutcomeEnum("outcome").notNull(),
        rMultiple: numeric("r_multiple", { precision: 10, scale: 2 }).notNull(),
        isRManualOverride: boolean("is_r_manual_override").default(false).notNull(),
        netPnl: numeric("net_pnl", { precision: 14, scale: 2 }),
        fees: numeric("fees", { precision: 14, scale: 2 }).default("0.00").notNull(),

        // Setup, Psikologi & Evaluasi
        setupTags: jsonb("setup_tags").$type<string[]>().default([]).notNull(),
        emotionBefore: text("emotion_before"),
        emotionAfter: text("emotion_after"),
        followedPlan: boolean("followed_plan").default(true).notNull(),
        lessonsNotes: text("lessons_notes"),
        chartBeforeUrl: text("chart_before_url"),
        chartAfterUrl: text("chart_after_url"),

        // Penghubung ke AI XAUUSD (Nullable sejak awal)
        aiPredictionId: uuid("ai_prediction_id").references(() => aiPredictions.id, {
            onDelete: "set null",
        }),
        entrySource: entrySourceEnum("entry_source").default("manual").notNull(),

        createdAt: timestamp("created_at", { withTimezone: true}).defaultNow().notNull(),
        updatedAt: timestamp("updated_at", { withTimezone: true}).defaultNow().notNull(),
    },
    (t) => [
        index("trades_user_id_idx").on(t.userId),
        index("trades_opened_at_idx").on(t.openedAt),
        pgPolicy("trades_isolation_policy", {
            for: "all",
            to: authenticatedRole,
            using: sql`${t.userId} = ${authUid}`,
            withCheck: sql`${t.userId} = ${authUid}`,
        }),
    ]
).enableRLS();

