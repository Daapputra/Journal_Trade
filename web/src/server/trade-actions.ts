"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/db";
import { trades } from "@/db/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { TRADE_DIRECTIONS, TRADING_SESSIONS } from "@/lib/trade-constants";
import { calculateRMultiple, inferOutcomeFromR } from "@/lib/trade-math";

export interface TradeActionState {
  error?: string;
  success?: string;
}

// Mengubah input angka kosong "" dari form HTML menjadi undefined
function parseOptionalNumber(raw: FormDataEntryValue | null): number | undefined {
  if (raw === null) return undefined;
  const trimmed = String(raw).trim();
  if (trimmed === "") return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : Number.NaN;
}

// Mengubah input teks kosong "" dari form HTML menjadi undefined
function parseOptionalString(raw: FormDataEntryValue | null): string | undefined {
  if (raw === null) return undefined;
  const trimmed = String(raw).trim();
  return trimmed === "" ? undefined : trimmed;
}

// Mengubah input tanggal dari form HTML menjadi objek Date (jika diisi)
function parseOptionalDate(raw: FormDataEntryValue | null): Date | undefined {
  const str = parseOptionalString(raw);
  return str ? new Date(str) : undefined;
}

// Aturan validasi data trade di sisi server
const createTradeSchema = z.object({
  symbol: z.string().trim().min(2, "Nama pair minimal 2 karakter.").toUpperCase(),
  direction: z.enum(TRADE_DIRECTIONS, { error: "Pilih arah BUY atau SELL." }),
  session: z.enum(TRADING_SESSIONS, { error: "Pilih sesi trading yang valid." }),
  openedAt: z.date({ error: "Format waktu trade tidak valid." }).optional(),

  entryPrice: z.number({ error: "Harga entry harus berupa angka." }).positive("Harga entry harus lebih dari 0.").optional(),
  stopLoss: z.number({ error: "Stop Loss harus berupa angka." }).positive("Stop Loss harus lebih dari 0.").optional(),
  takeProfit: z.number({ error: "Take Profit harus berupa angka." }).positive("Take Profit harus lebih dari 0.").optional(),
  exitPrice: z.number({ error: "Harga exit harus berupa angka." }).positive("Harga exit harus lebih dari 0.").optional(),
  lotSize: z.number({ error: "Ukuran lot harus berupa angka." }).positive("Lot harus lebih dari 0.").optional(),
  riskPercent: z.number({ error: "Risiko (%) harus berupa angka." }).min(0).max(100, "Risiko maksimal 100%.").optional(),
  riskAmount: z.number({ error: "Nominal risiko harus berupa angka." }).min(0).optional(),

  rMultipleInput: z.number({ error: "Nilai R harus berupa angka." }).optional(),
  isRManualOverride: z.boolean(),
  netPnl: z.number({ error: "PnL bersih harus berupa angka." }).optional(),
  fees: z.number({ error: "Biaya/komisi harus berupa angka." }).min(0, "Biaya tidak boleh negatif.").default(0),

  setupTags: z.array(z.string().trim().min(1)).default([]),
  emotionBefore: z.string().optional(),
  emotionAfter: z.string().optional(),
  followedPlan: z.boolean(),
  lessonsNotes: z.string().max(2000, "Catatan evaluasi maksimal 2000 karakter.").optional(),
});

export async function createTradeAction(
  _prevState: TradeActionState,
  formData: FormData
): Promise<TradeActionState> {
  // 1. Pastikan user sedang login
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: "Sesi login berakhir. Silakan masuk kembali." };
  }

  // 2. Ambil & validasi seluruh field dari FormData
  const parsed = createTradeSchema.safeParse({
    symbol: formData.get("symbol"),
    direction: formData.get("direction"),
    session: formData.get("session"),
    openedAt: parseOptionalDate(formData.get("openedAt")),

    entryPrice: parseOptionalNumber(formData.get("entryPrice")),
    stopLoss: parseOptionalNumber(formData.get("stopLoss")),
    takeProfit: parseOptionalNumber(formData.get("takeProfit")),
    exitPrice: parseOptionalNumber(formData.get("exitPrice")),
    lotSize: parseOptionalNumber(formData.get("lotSize")),
    riskPercent: parseOptionalNumber(formData.get("riskPercent")),
    riskAmount: parseOptionalNumber(formData.get("riskAmount")),

    rMultipleInput: parseOptionalNumber(formData.get("rMultipleInput")),
    isRManualOverride:
      formData.get("isRManualOverride") === "true" ||
      formData.get("isRManualOverride") === "on",
    netPnl: parseOptionalNumber(formData.get("netPnl")),
    fees: parseOptionalNumber(formData.get("fees")) ?? 0,

    setupTags: formData.getAll("setupTags").map(String).filter(Boolean),
    emotionBefore: parseOptionalString(formData.get("emotionBefore")),
    emotionAfter: parseOptionalString(formData.get("emotionAfter")),
    followedPlan:
      formData.get("followedPlan") === "true" ||
      formData.get("followedPlan") === "on",
    lessonsNotes: parseOptionalString(formData.get("lessonsNotes")),
  });

  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data input trade belum valid.",
    };
  }

  const data = parsed.data;

  // 3. Hitung R-Multiple otomatis jika harga lengkap & tidak di-override manual
  let autoR: number | null = null;
  if (
    !data.isRManualOverride &&
    data.entryPrice !== undefined &&
    data.stopLoss !== undefined &&
    data.exitPrice !== undefined
  ) {
    autoR = calculateRMultiple({
      direction: data.direction,
      entryPrice: data.entryPrice,
      stopLoss: data.stopLoss,
      exitPrice: data.exitPrice,
    });
  }

  const finalR = autoR ?? data.rMultipleInput;

  if (finalR === undefined) {
    return {
      error:
        "Nilai R belum bisa ditentukan. Pastikan Entry, SL (tidak terbalik), dan Exit terisi, atau isi nilai R manual.",
    };
  }

  const isManualUsed = autoR === null;
  const outcome = inferOutcomeFromR(finalR);

  // 4. Simpan ke tabel trades di Supabase PostgreSQL
  try {
    await db.insert(trades).values({
      userId: user.id,
      symbol: data.symbol,
      direction: data.direction,
      session: data.session,
      openedAt: data.openedAt ?? new Date(),

      entryPrice: data.entryPrice?.toString(),
      stopLoss: data.stopLoss?.toString(),
      takeProfit: data.takeProfit?.toString(),
      exitPrice: data.exitPrice?.toString(),
      lotSize: data.lotSize?.toString(),
      riskPercent: data.riskPercent?.toString(),
      riskAmount: data.riskAmount?.toString(),

      outcome,
      rMultiple: finalR.toFixed(2),
      isRManualOverride: isManualUsed,
      netPnl: data.netPnl?.toFixed(2),
      fees: data.fees.toFixed(2),

      setupTags: data.setupTags,
      emotionBefore: data.emotionBefore,
      emotionAfter: data.emotionAfter,
      followedPlan: data.followedPlan,
      lessonsNotes: data.lessonsNotes,
    });
  } catch {
    return { error: "Gagal menyimpan data trade ke database." };
  }

  // 5. Segarkan data halaman jurnal & dashboard
  revalidatePath("/jurnal");
  revalidatePath("/");

  return { success: "Catatan trade berhasil disimpan!" };
}