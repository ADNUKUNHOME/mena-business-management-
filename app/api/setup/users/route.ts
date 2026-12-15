
import { NextResponse } from "next/server";

import { client, db } from "@/lib/mongodb";
import { hashPassword } from "@/lib/auth/password";
import { BRANCH_IDS } from "@/types/report";
import { z } from "zod";

const userSchema = z.object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    password: z.string().min(8).max(128),
    role: z.enum(["OWNER", "ACCOUNTANT", "SHOPKEEPER"]),
    branchId: z.enum(BRANCH_IDS).nullable(),
});

const setupSchema = z.array(userSchema).length(7).superRefine(
    (users, ctx) => {
        const owners = users.filter((user) => user.role === "OWNER");
        const accountants = users.filter(
            (user) => user.role === "ACCOUNTANT",
        );
        const shopkeepers = users.filter(
            (user) => user.role === "SHOPKEEPER",
        );

        if (owners.length !== 1 || accountants.length !== 1) {
            ctx.addIssue({
                code: "custom",
                message: "Exactly one owner and one accountant are required.",
            });
        }

        if (shopkeepers.length !== 5) {
            ctx.addIssue({
                code: "custom",
                message: "Exactly five shopkeepers are required.",
            });
        }

        for (const user of users) {
            if (
                user.role === "SHOPKEEPER" &&
                !user.branchId
            ) {
                ctx.addIssue({
                    code: "custom",
                    message: "Every shopkeeper must have a branch.",
                });
            }

            if (
                user.role !== "SHOPKEEPER" &&
                user.branchId !== null
            ) {
                ctx.addIssue({
                    code: "custom",
                    message: "Only shopkeepers can be assigned a branch.",
                });
            }
        }

        const assignedBranches = shopkeepers
            .map((user) => user.branchId)
            .filter(Boolean);

        if (
            new Set(assignedBranches).size !== 5 ||
            !BRANCH_IDS.every((branch) =>
                assignedBranches.includes(branch),
            )
        ) {
            ctx.addIssue({
                code: "custom",
                message: "Each of the five branches must have one shopkeeper.",
            });
        }

        const emails = users.map((user) => user.email.toLowerCase());

        if (new Set(emails).size !== 7) {
            ctx.addIssue({
                code: "custom",
                message: "All seven email addresses must be unique.",
            });
        }
    },
);

export async function POST(request: Request) {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
            { success: false, message: "Setup is disabled in production." },
            { status: 403 },
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid request body." },
            { status: 400 },
        );
    }

    const validation = setupSchema.safeParse(body);

    if (!validation.success) {
        return NextResponse.json(
            {
                success: false,
                message: "Invalid initial user data.",
                errors: validation.error.flatten(),
            },
            { status: 400 },
        );
    }

    try {
        await client.connect();

        const usersCollection = db.collection("users");

        const existingUsers = await usersCollection.countDocuments();

        if (existingUsers > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Initial accounts have already been created.",
                },
                { status: 409 },
            );
        }

        const now = new Date();

        const documents = await Promise.all(
            validation.data.map(async (user) => ({
                name: user.name,
                email: user.email.toLowerCase(),
                passwordHash: await hashPassword(user.password),
                role: user.role,
                branchId: user.branchId,
                isActive: true,
                createdAt: now,
                updatedAt: now,
            })),
        );

        await usersCollection.insertMany(documents, { ordered: true });

        return NextResponse.json(
            {
                success: true,
                message: "All seven initial accounts created successfully.",
                accounts: documents.map((user) => ({
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    branchId: user.branchId,
                })),
            },
            { status: 201 },
        );
    } catch (error) {
        console.error("Initial user setup failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to create initial accounts.",
            },
            { status: 500 },
        );
    }
}
