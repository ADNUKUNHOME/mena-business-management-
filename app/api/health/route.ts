import { NextResponse } from "next/server";
import { client, db } from "@/lib/mongodb";

export async function GET() {
    try {
        await client.connect();
        await db.command({ ping: 1 });

        return NextResponse.json({
            success: true,
            message: "MongoDB connected successfully.",
            database: db.databaseName,
        });
    } catch (error) {
        console.error("MongoDB health check failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "MongoDB connection failed.",
            },
            { status: 500 },
        );
    }
}