
import { redirect } from "next/navigation";

import { getCurrentUser } from "@/lib/auth/current-user";
import type { UserRole } from "@/types/user";

export async function requireRole(allowedRoles: UserRole[]) {
    const user = await getCurrentUser();

    if (!user) {
        redirect("/login");
    }

    if (!allowedRoles.includes(user.role)) {
        const homePaths: Record<UserRole, string> = {
            SHOPKEEPER: "/shopkeeper",
            ACCOUNTANT: "/accountant",
            OWNER: "/owner",
        };

        redirect(homePaths[user.role]);
    }

    return user;
}
