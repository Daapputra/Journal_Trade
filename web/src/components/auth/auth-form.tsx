"use client";

import { useActionState, useState } from "react";
import {
  loginAction,
  registerAction,
  type AuthActionState,
} from "@/server/auth-actions";

const initialState: AuthActionState = {};

export function AuthForm() {
  const [mode, setMode] = useState<"login" | "register">("login");

  const [loginState, loginFormAction, isLoginPending] = useActionState(
    loginAction,
    initialState
  );
  const [registerState, registerFormAction, isRegisterPending] = useActionState(
    registerAction,
    initialState
  );

  const state = mode === "login" ? loginState : registerState;
  const formAction = mode === "login" ? loginFormAction : registerFormAction;
  const isPending = mode === "login" ? isLoginPending : isRegisterPending;

  return (
    <div className="glass-card w-full max-w-md rounded-2xl p-6 sm:p-8">
      <div className="mb-6">
        <span className="text-xs font-medium tracking-wider text-accent uppercase">
          Aurix Trade Hub
        </span>
        <h1 className="mt-1 text-2xl font-semibold">
          {mode === "login" ? "Masuk ke Jurnal" : "Buat Akun Trader"}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {mode === "login"
            ? "Catat eksekusi, evaluasi R-multiple, dan pantau konsistensimu."
            : "Mulai bangun histori trading yang rapi dan terukur dari nol."}
        </p>
      </div>

      <div className="mb-6 grid grid-cols-2 rounded-xl border border-border-subtle bg-black/30 p-1">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            mode === "login"
              ? "bg-white/10 text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Masuk
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-lg py-2 text-sm font-medium transition ${
            mode === "register"
              ? "bg-white/10 text-foreground"
              : "text-muted hover:text-foreground"
          }`}
        >
          Daftar Akun
        </button>
      </div>

      <form action={formAction} className="flex flex-col gap-4">
        {mode === "register" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">
              Nama Panggilan (Opsional)
            </label>
            <input
              name="displayName"
              type="text"
              placeholder="Contoh: Daffa"
              className="w-full rounded-xl border border-border-subtle bg-black/40 px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-accent"
            />
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Email
          </label>
          <input
            name="email"
            type="email"
            required
            placeholder="nama@email.com"
            className="w-full rounded-xl border border-border-subtle bg-black/40 px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-accent"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">
            Kata Sandi
          </label>
          <input
            name="password"
            type="password"
            required
            minLength={6}
            placeholder="Minimal 6 karakter"
            className="w-full rounded-xl border border-border-subtle bg-black/40 px-3.5 py-2.5 text-sm text-foreground outline-none transition focus:border-accent"
          />
        </div>

        {state.error && (
          <p className="rounded-xl border border-loss/30 bg-loss-soft px-3.5 py-2.5 text-xs text-loss">
            {state.error}
          </p>
        )}

        {state.success && (
          <p className="rounded-xl border border-profit/30 bg-profit-soft px-3.5 py-2.5 text-xs text-profit">
            {state.success}
          </p>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="mt-2 rounded-xl bg-accent px-4 py-2.5 text-sm font-semibold text-black transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isPending
            ? "Memproses..."
            : mode === "login"
              ? "Masuk Sekarang"
              : "Daftar & Mulai Jurnal"}
        </button>
      </form>
    </div>
  );
}