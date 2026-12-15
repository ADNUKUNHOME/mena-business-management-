
import { NextResponse } from "next/server";
import { initializeDatabaseIndexes } from "@/lib/db/indexes";


export async function POST() {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
            { error: "Setup endpoint is disabled in production." },
            { status: 403 },
        );
    }

    try {
        await initializeDatabaseIndexes();

        return NextResponse.json({
            success: true,
            message: "Database indexes initialized successfully.",
        });
    } catch (error) {
        console.error("Database index initialization failed:", error);

        return NextResponse.json(
            { error: "Unable to initialize database indexes." },
            { status: 500 },
        );
    }
}
