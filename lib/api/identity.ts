import type { BranchId } from "@/types/report";

export type UserRole = "SHOPKEEPER" | "ACCOUNTANT" | "OWNER";

export interface ApiIdentity {
    userId: string;
    role: UserRole;
    branchId: BranchId | null;
}

const BRANCH_IDS: BranchId[] = [
    "MENA_1",
    "MENA_2",
    "MENA_3",
    "MENA_4",
    "MENA_5",
];

export function getApiIdentity(request: Request): ApiIdentity | null {
    if (process.env.NODE_ENV === "production") {
        return null;
    }

    const userId = request.headers.get("x-dev-user-id");
    const role = request.headers.get("x-dev-role");
    const branchId = request.headers.get("x-dev-branch-id");

    if (!userId) return null;

    if (
        role !== "SHOPKEEPER" &&
        role !== "ACCOUNTANT" &&
        role !== "OWNER"
    ) {
        return null;
    }

    if (role === "SHOPKEEPER") {
        if (!branchId || !BRANCH_IDS.includes(branchId as BranchId)) {
            return null;
        }

        return {
            userId,
            role,
            branchId: branchId as BranchId,
        };
    }

    return {
        userId,
        role,
        branchId: null,
    };
}