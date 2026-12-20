import {jsonb, numeric, pgTable, text, timestamp, uuid}
from "drizzle-orm/pg-core";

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
});

// Tabel Versi Model Machine Learning 
export const modelVersions = pgTable("model_versions", {
    id: uuid("id").defaultRandom().primaryKey(),
    name: text("name").notNull(),
    featuresVersion: text("features_version").notNull(),
    metrics: jsonb("metrics").$type<ModelMetrics>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true}).defaultNow().notNull(),
});

// Tabel Riwayat Prediksi AI XAUUSD - Shadow Mode
export const aiPredictions = pgTable("ai_predictions", {
    id: uuid("id").defaultRandom().primaryKey(),
    modelId: uuid("model_id")
        .references(() => modelVersions.id, { onDelete: "cascade"})
        .notNull(),
    symbol: text("symbol").default("XAUUSD").notNull(),
    timeFrame: text("timeframe").default("H1").notNull(),
    candleTime: timestamp("candle_time", { withTimezone: true}).notNull(),
    predictedClass: text("predicted_class").$type<"BUY" | "HOLD" | "SELL">().notNull(),
    probabilities: jsonb("probabilities").$type<PredictionProbabilities>().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true}).defaultNow().notNull(),
})