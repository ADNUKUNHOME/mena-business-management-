
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { client, db } from "@/lib/mongodb";
import { loginSchema } from "@/lib/validations/auth";
import { verifyPassword } from "@/lib/auth/password";
import {
    createSession,
    SESSION_COOKIE_NAME,
} from "@/lib/auth/session";

export async function POST(request: Request) {
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid request body." },
            { status: 400 },
        );
    }

    const validation = loginSchema.safeParse(body);

    if (!validation.success) {
        return NextResponse.json(
            {
                success: false,
                message: "Please provide a valid email and password.",
                errors: validation.error.flatten(),
            },
            { status: 400 },
        );
    }

    try {
        await client.connect();

        const email = validation.data.email.toLowerCase();

        const user = await db.collection("users").findOne({
            email,
            isActive: true,
        });

        if (
            !user ||
            typeof user.passwordHash !== "string" ||
            !(await verifyPassword(
                validation.data.password,
                user.passwordHash,
            ))
        ) {
            return NextResponse.json(
                { success: false, message: "Invalid email or password." },
                { status: 401 },
            );
        }

        const { token, expiresAt } = await createSession(
            user._id.toString(),
        );

        const cookieStore = await cookies();

        cookieStore.set(SESSION_COOKIE_NAME, token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            expires: expiresAt,
        });

        return NextResponse.json({
            success: true,
            message: "Login successful.",
            user: {
                id: user._id.toString(),
                name: user.name,
                email: user.email,
                role: user.role,
                branchId: user.branchId ?? null,
            },
        });
    } catch (error) {
        console.error("Login failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to log in. Please try again." },
            { status: 500 },
        );
    }
}
