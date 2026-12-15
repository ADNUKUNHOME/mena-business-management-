
import {
    createHash,
    randomBytes,
} from "node:crypto";

import { client, db } from "@/lib/mongodb";

import { ObjectId } from "mongodb";

import type { UserRole } from "@/types/user";
import { BRANCH_IDS } from "@/types/report";

const SESSION_DURATION_DAYS = 7;

export const SESSION_COOKIE_NAME = "mena_session";

function hashSessionToken(token: string): string {
    return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
    await client.connect();

    const token = randomBytes(32).toString("hex");
    const now = new Date();

    const expiresAt = new Date(
        now.getTime() +
        SESSION_DURATION_DAYS * 24 * 60 * 60 * 1000,
    );

    await db.collection("sessions").insertOne({
        userId,
        tokenHash: hashSessionToken(token),
        createdAt: now,
        expiresAt,
    });

    return { token, expiresAt };
}

export async function deleteSession(token: string) {
    await client.connect();

    await db.collection("sessions").deleteOne({
        tokenHash: hashSessionToken(token),
    });
}

export async function getSessionUser(token: string) {
    await client.connect();

    const session = await db.collection("sessions").findOne({
        tokenHash: hashSessionToken(token),
        expiresAt: { $gt: new Date() },
    });

    if (!session) return null;

    if (!ObjectId.isValid(session.userId)) return null;

    const user = await db.collection("users").findOne({
        _id: new ObjectId(session.userId),
        isActive: true,
    });

    if (!user) return null;

    const validRoles: UserRole[] = [
        "SHOPKEEPER",
        "ACCOUNTANT",
        "OWNER",
    ];

    if (!validRoles.includes(user.role)) {
        return null;
    }

    if (
        user.role === "SHOPKEEPER" &&
        !BRANCH_IDS.includes(user.branchId)
    ) {
        return null;
    }

    if (
        user.role !== "SHOPKEEPER" &&
        user.branchId != null
    ) {
        return null;
    }

    return {
        id: user._id.toString(),
        name: String(user.name),
        email: String(user.email),
        role: user.role as UserRole,
        branchId: user.branchId ?? null,
    };
}
