"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, Bot, Cpu, LayoutDashboard } from "lucide-react";

const navItems = [
    { href: "/", label: "Dashboard", icon: LayoutDashboard },
    { href: "/jurnal", label: "Jurnal Trading", icon: BookOpen},
    { href: "/aurix-chatbot", label: "Aurix Chatbot AI", icon: Bot},
    { href: "/ai-trade", label: "AI Lab XAUUSD", icon: Cpu},
];

export function SidebarNav() {
    const pathname = usePathname();

    return (
        <nav className="flex gap-1 overflow-x-auto md:flex-col">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                    item.href === "/"
                    ? pathname === "/"
                    : pathname.startsWith(item.href);

                return (
                    <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium whitespace-nowrap transition ${
                        isActive
                            ? "border border-border-subtle bg-white/[0.07] text-foreground"
                            : "text-muted hover:bg-white/[0.03] hover:text-foreground"
                        }`}
                    >
                        <Icon
                            className={`h-4 w-4 shrink-0 ${isActive ? "text-accent" : ""}`}
                        />
                        <span>{item.label}</span>
                    </Link>
                );
            })}
        </nav> 
    );
}