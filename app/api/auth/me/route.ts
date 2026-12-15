
import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import {
    getSessionUser,
    SESSION_COOKIE_NAME,
} from "@/lib/auth/session";

export async function GET() {
    try {
        const cookieStore = await cookies();
        const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;

        if (!token) {
            return NextResponse.json(
                { success: false, user: null, message: "Not authenticated." },
                { status: 401 },
            );
        }

        const user = await getSessionUser(token);

        if (!user) {
            return NextResponse.json(
                { success: false, user: null, message: "Session expired or invalid." },
                { status: 401 },
            );
        }

        return NextResponse.json({
            success: true,
            user,
        });
    } catch (error) {
        console.error("Current user lookup failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to verify your session." },
            { status: 500 },
        );
    }
}
