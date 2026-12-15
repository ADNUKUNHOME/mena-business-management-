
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

    if (identity.role !== "ACCOUNTANT") {
        return NextResponse.json(
            {
                success: false,
                message: "Only accountants can access this report.",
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
            });

        if (!consolidation) {
            return NextResponse.json({
                success: true,
                consolidation: null,
                message: "Today's reports have not been consolidated yet.",
            });
        }

        return NextResponse.json({
            success: true,
            consolidation: {
                ...consolidation,
                _id: consolidation._id.toString(),
                currency: "AED",
            },
        });
    } catch (error) {
        console.error("Fetching consolidated report failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch today's consolidated report.",
            },
            { status: 500 },
        );
    }
}
