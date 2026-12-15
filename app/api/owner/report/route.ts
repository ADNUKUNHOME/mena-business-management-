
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

    if (identity.role !== "OWNER") {
        return NextResponse.json(
            {
                success: false,
                message: "Only the owner can access the finalized report.",
            },
            { status: 403 },
        );
    }

    try {
        await client.connect();

        const consolidation = await db
            .collection("consolidatedReports")
            .findOne({
                businessDate: getBusinessDate(),
                status: "FINALIZED",
            });

        if (!consolidation) {
            return NextResponse.json({
                success: true,
                report: null,
                message: "Today's finalized report is not available yet.",
            });
        }

        // Return only the consolidated financial information.
        // Do not expose individual branch report IDs or branch details.
        return NextResponse.json({
            success: true,
            report: {
                businessDate: consolidation.businessDate,
                currency: "AED",
                branchCount: consolidation.branchCount,
                totals: consolidation.totals,
                status: consolidation.status,
                finalizedAt: consolidation.createdAt,
            },
        });
    } catch (error) {
        console.error("Fetching owner report failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch the finalized report.",
            },
            { status: 500 },
        );
    }
}
