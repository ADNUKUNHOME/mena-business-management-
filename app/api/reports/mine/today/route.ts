
import { NextResponse } from "next/server";

import { client, db } from "@/lib/mongodb";
import { getApiIdentity } from "@/lib/api/identity";
import { getBusinessDate } from "@/lib/utils/business-date";

export async function GET(request: Request) {
    const identity = getApiIdentity(request);

    if (!identity) {
        return NextResponse.json(
            { success: false, message: "Unauthorized." },
            { status: 401 },
        );
    }

    if (identity.role !== "SHOPKEEPER" || !identity.branchId) {
        return NextResponse.json(
            { success: false, message: "Only shopkeepers can access this report." },
            { status: 403 },
        );
    }

    try {
        await client.connect();

        const report = await db.collection("dailyReports").findOne({
            branchId: identity.branchId,
            businessDate: getBusinessDate(),
        });

        if (!report) {
            return NextResponse.json({
                success: true,
                report: null,
                message: "No report has been submitted today.",
            });
        }

        return NextResponse.json({
            success: true,
            report: {
                ...report,
                _id: report._id.toString(),
            },
        });
    } catch (error) {
        console.error("Fetching shopkeeper report failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to fetch today's report." },
            { status: 500 },
        );
    }
}
