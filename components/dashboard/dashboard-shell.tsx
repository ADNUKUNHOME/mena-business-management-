
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    FileText,
    ClipboardCheck,
    Calculator,
    Menu,
    X,
    Building2,
} from "lucide-react";

import { LogoutButton } from "@/components/auth/logout-button";
import type { UserRole } from "@/types/user";

type DashboardShellProps = {
    children: React.ReactNode;
    user: {
        name: string;
        email: string;
        role: UserRole;
        branchId: string | null;
    };
};

const NAVIGATION = {
    SHOPKEEPER: [
        {
            label: "Dashboard",
            href: "/shopkeeper",
            icon: LayoutDashboard,
        },
        {
            label: "Daily report",
            href: "/shopkeeper/report",
            icon: FileText,
        },
    ],
    ACCOUNTANT: [
        {
            label: "Dashboard",
            href: "/accountant",
            icon: LayoutDashboard,
        },
        {
            label: "Branch reports",
            href: "/accountant/reports",
            icon: ClipboardCheck,
        },
        {
            label: "Consolidation",
            href: "/accountant/consolidation",
            icon: Calculator,
        },
    ],
    OWNER: [
        {
            label: "Dashboard",
            href: "/owner",
            icon: LayoutDashboard,
        },
    ],
} satisfies Record<
    UserRole,
    {
        label: string;
        href: string;
        icon: typeof LayoutDashboard;
    }[]
>;

const ROLE_LABELS: Record<UserRole, string> = {
    SHOPKEEPER: "Shopkeeper",
    ACCOUNTANT: "Accountant",
    OWNER: "Business owner",
};

export function DashboardShell({
    children,
    user,
}: DashboardShellProps) {
    const pathname = usePathname();
    const [mobileOpen, setMobileOpen] = useState(false);

    const navigation = NAVIGATION[user.role];

    const sidebar = (
        <div className="flex h-full flex-col bg-[#172d27] text-white">
            <div className="flex h-20 items-center border-b border-white/10 px-7">
                <Link href={navigation[0].href}>
                    <span className="text-2xl font-semibold tracking-[0.2em]">
                        MENA<span className="text-[#c7ad7a]">.</span>
                    </span>
                    <span className="mt-1 block text-[10px] uppercase tracking-[0.2em] text-white/45">
                        Business management
                    </span>
                </Link>

                <button
                    type="button"
                    onClick={() => setMobileOpen(false)}
                    className="ml-auto rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
                    aria-label="Close navigation"
                >
                    <X size={20} />
                </button>
            </div>

            <div className="px-5 pt-8">
                <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white/40">
                    Workspace
                </p>

                <nav className="space-y-1">
                    {navigation.map((item) => {
                        const active =
                            pathname === item.href ||
                            (item.href !== navigation[0].href &&
                                pathname.startsWith(`${item.href}/`));

                        const Icon = item.icon;

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition ${active
                                        ? "bg-white/10 font-medium text-white"
                                        : "text-white/60 hover:bg-white/5 hover:text-white"
                                    }`}
                            >
                                <Icon size={18} />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>
            </div>

            <div className="mt-auto border-t border-white/10 p-5">
                <div className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#c7ad7a]/20 text-sm font-semibold text-[#e2cda2]">
                        {user.name.charAt(0).toUpperCase()}
                    </div>

                    <div className="min-w-0">
                        <p className="truncate text-sm font-medium">
                            {user.name}
                        </p>
                        <p className="truncate text-xs text-white/45">
                            {ROLE_LABELS[user.role]}
                        </p>
                    </div>
                </div>

                <div className="mt-4">
                    <LogoutButton />
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#f5f5f2]">
            <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
                {sidebar}
            </aside>

            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/40 lg:hidden"
                    onClick={() => setMobileOpen(false)}
                >
                    <aside
                        className="h-full w-72 max-w-[85vw]"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {sidebar}
                    </aside>
                </div>
            )}

            <div className="min-h-screen lg:pl-64">
                <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-gray-200/80 bg-white/90 px-5 backdrop-blur-md sm:px-8">
                    <div className="flex items-center gap-3">
                        <button
                            type="button"
                            onClick={() => setMobileOpen(true)}
                            className="rounded-lg p-2 text-gray-600 hover:bg-gray-100 lg:hidden"
                            aria-label="Open navigation"
                        >
                            <Menu size={21} />
                        </button>

                        <div>
                            <p className="text-sm font-semibold text-[#172d27]">
                                MENA Workspace
                            </p>
                            <p className="mt-0.5 text-xs text-gray-400">
                                {user.role === "SHOPKEEPER"
                                    ? `Branch ${user.branchId?.replace("_", " ") ?? ""}`
                                    : ROLE_LABELS[user.role]}
                            </p>
                        </div>
                    </div>

                    <div className="hidden items-center gap-2 rounded-full border border-gray-200 bg-white px-3 py-2 sm:flex">
                        <Building2 size={15} className="text-[#637d70]" />
                        <span className="text-xs font-medium text-gray-600">
                            MENA Business
                        </span>
                    </div>
                </header>

                <main className="mx-auto w-full max-w-[1600px] p-5 sm:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}
