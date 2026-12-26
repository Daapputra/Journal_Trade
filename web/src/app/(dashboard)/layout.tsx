import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { LogOut } from "lucide-react";
import { db } from "@/db";
import { profiles } from "@/db/schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { logoutAction } from "@/server/auth-actions";
import { SidebarNav } from "@/components/layout/sidebar-nav";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const supabase = await createSupabaseServerClient();
    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const [profile] = await db
        .select()
        .from(profiles)
        .where(eq(profiles.userId, user.id))
        .limit(1);
    
    const traderName =
        profile?.displayName ?? user.email?.split("@")[0] ?? "Trader";
    
    return (
        <div className="flex min-h-screen flex-col md:flex-row">    
            <aside className="glass-card flex flex-col justify-between gap-4 border-b border-border-subtle p-4 md:w-64 md:shrink-0 md:border-r md:border-b-0 md:p-5">
                <div className="flex flex-col gap-6">
                    <div className="px-2">
                        <span className="text-[11px] font-semibold tracking-widest text-accent uppercase">Aurix Hub</span>
                        <p className="text-base font-semibold">Trading Journal</p>
                    </div>

                    <SidebarNav />
                </div>

                <div className="flex items-center justify-between gap-2 rounded-xl border-border-subtle bg-black/30 px-3 py-2.5">
                    <div className="min-w-0">
                        <p className="truncate text-xs font-semibold">{traderName}</p>
                        <p className="font-mono text-[11px] text-muted tabular-nums">
                            Modal: {profile?.accountCurrency ?? "USD"}{" "}
                            {profile?.initialBalance ?? "100.00"}
                        </p>
                    </div>

                    <form action={logoutAction}>
                        <button
                            type="submit"
                            title="Keluar Akun"
                            className="rounded-lg p-1.5 text-muted transition hover:bg-loss-soft hover:text-loss">
                            <LogOut className="h-4 w-4" />
                        </button>
                    </form>
                </div>
            </aside>

            <div className="flex-1 overflow-y-auto">{children}</div>
        </div>
    );
}