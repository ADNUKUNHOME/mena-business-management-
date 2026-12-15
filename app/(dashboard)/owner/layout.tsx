import { requireRole } from "@/lib/auth/guards";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function OwnerLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const user = await requireRole(["OWNER"]);

    return <DashboardShell user={user}>{children}</DashboardShell>;
}