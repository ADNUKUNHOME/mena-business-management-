import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function ShopkeeperLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireRole(["SHOPKEEPER"]);

    return <DashboardShell user={user}>{children}</DashboardShell>;
}