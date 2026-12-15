
import type { BranchId } from "@/types/report";

export type UserRole = "SHOPKEEPER" | "ACCOUNTANT" | "OWNER";

export interface User {
    _id?: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    branchId: BranchId | null;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}

export interface AuthUser {
    id: string;
    name: string;
    email: string;
    role: UserRole;
    branchId: BranchId | null;
}
