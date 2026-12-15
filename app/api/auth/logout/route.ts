
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
    deleteSession,
    SESSION_COOKIE_NAME,
} from "@/lib/auth/session";

export async function POST() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

        if (token) {
            await deleteSession(token);
        }

        cookieStore.set(SESSION_COOKIE_NAME, "", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: "lax",
            path: "/",
            expires: new Date(0),
        });

        return NextResponse.json({
            success: true,
            message: "Logged out successfully.",
        });
    } catch (error) {
        console.error("Logout failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to log out." },
            { status: 500 },
        );
    }
}
