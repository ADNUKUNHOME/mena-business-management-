import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function AccountantLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireRole(["ACCOUNTANT"]);

    return <DashboardShell user={user}>{children}</DashboardShell>;
}