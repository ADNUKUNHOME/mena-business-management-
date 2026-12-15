
import { requireRole } from "@/lib/auth/guards";

export default async function ShopkeeperLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    await requireRole(["SHOPKEEPER"]);

    return <>{children}</>;
}
