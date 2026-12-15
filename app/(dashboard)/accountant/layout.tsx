
import { requireRole } from "@/lib/auth/guards";

export default async function AccountantLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await requireRole(["ACCOUNTANT"]);

    return <>{children}</>;
}