
import { NextResponse } from "next/server";

import { client, db } from "@/lib/mongodb";
import { getApiIdentity } from "@/lib/api/identity";
import { getBusinessDate } from "@/lib/utils/business-date";
import { BRANCH_IDS } from "@/types/report";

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
                message: "Only accountants can access the daily report overview.",
            },
            { status: 403 },
        );
    }

    try {
        await client.connect();

        const businessDate = getBusinessDate();

        const reports = await db
            .collection("dailyReports")
            .find({ businessDate })
            .toArray();

        const reportMap = new Map(
            reports.map((report) => [report.branchId, report]),
        );

        const branches = BRANCH_IDS.map((branchId) => {
            const report = reportMap.get(branchId);

            if (!report) {
                return {
                    branchId,
                    status: "PENDING",
                    report: null,
                };
            }

            return {
                branchId,
                status: report.status,
                report: {
                    ...report,
                    _id: report._id.toString(),
                },
            };
        });

        const summary = {
            totalBranches: BRANCH_IDS.length,
            submitted: branches.filter(
                (branch) => branch.status === "SUBMITTED",
            ).length,
            returned: branches.filter(
                (branch) => branch.status === "RETURNED",
            ).length,
            approved: branches.filter(
                (branch) => branch.status === "APPROVED",
            ).length,
            pending: branches.filter(
                (branch) => branch.status === "PENDING",
            ).length,
        };

        return NextResponse.json({
            success: true,
            businessDate,
            currency: "AED",
            summary,
            branches,
        });
    } catch (error) {
        console.error("Accountant daily overview failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to fetch today's branch reports.",
            },
            { status: 500 },
        );
    }
}
