"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export interface AuthActionState {
    error?: string;
    success?: string;
}

const authSchema = z.object({
    email: z.email("Format email tidak valid."),
    password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

export async function loginAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return {error: parsed.error.issues[0].message ?? "Input tidak valid."};
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);

  if (error || !data.user) {
    return { error: error?.message ?? "Email atau kata sandi salah."};
  }

  // Pastikan profil awal trader tersedia di tabel profiles
  await db
    .insert(profiles)
    .values({
        userId: data.user.id,
        displayName: data.user.email?.split("@")[0] ?? "Trader",
    })
    .onConflictDoNothing();
  
  redirect("/");
}
export async function registerAction(
  _prevState: AuthActionState,
  formData: FormData
): Promise<AuthActionState> {
  const displayNameRaw = String(formData.get("displayName") ?? "").trim();
  const parsed = authSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Input tidak valid." };
  }

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.auth.signUp(parsed.data);

  if (error || !data.user) {
    return { error: error?.message ?? "Gagal mendaftarkan akun." };
  }

  await db
    .insert(profiles)
    .values({
      userId: data.user.id,
      displayName:
        displayNameRaw || (data.user.email?.split("@")[0] ?? "Trader"),
    })
    .onConflictDoNothing();

  // Jika Confirm Email di Supabase dimatikan, sesi langsung aktif -> masuk ke "/"
  if (data.session) {
    redirect("/");
  }

  return {
    success:
      "Akun berhasil dibuat! Silakan cek email kamu untuk verifikasi, lalu masuk.",
  };
}

export async function logoutAction(): Promise<void> {
  const supabase = await createSupabaseServerClient();
  await supabase.auth.signOut();
  redirect("/login");
}