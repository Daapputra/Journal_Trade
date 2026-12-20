export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col justify-center gap-6 p-8">
      <div>
        <span className="text-xs font-medium tracking-wider text-accent uppercase">
          Fondasi Design System • Fase 0
        </span>
        <h1 className="mt-1 text-2xl font-semibold">Jurnal Trading & Aurix AI Hub</h1>
        <p className="text-sm text-muted">Preview permukaan glassmorphism, warna semantik, dan angka tabular</p>
      </div>

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-muted">XAUUSD • BUY (Win)</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-profit tabular-nums">+2.50R</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-muted">EURUSD • SELL(Loss)</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-loss tabular-nums">-1.00R</p>
        </div>

        <div className="glass-card rounded-2xl p-5">
          <p className="text-xs text-muted">GBPUSD • Breakeven / Hold</p>
          <p className="mt-2 font-mono text-2xl font-semibold text-neutral tabular-nums">0.00R</p>
        </div>
      </section>
    </main>
  );
}
 