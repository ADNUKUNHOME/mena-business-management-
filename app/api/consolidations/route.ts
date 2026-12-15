
import { NextResponse } from "next/server";

import { client, db } from "@/lib/mongodb";
import { getApiIdentity } from "@/lib/api/identity";
import { getBusinessDate } from "@/lib/utils/business-date";
import { BRANCH_IDS } from "@/types/report";

function sumAmounts(
    items: Array<{ amount: number }> = [],
): number {
    return items.reduce((total, item) => total + item.amount, 0);
}

export async function POST(request: Request) {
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
                message: "Only accountants can consolidate reports.",
            },
            { status: 403 },
        );
    }

    try {
        await client.connect();

        const businessDate = getBusinessDate();

        const consolidatedReports = db.collection("consolidatedReports");

        const existingConsolidation = await consolidatedReports.findOne({
            businessDate,
        });

        if (existingConsolidation) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Today's reports have already been consolidated.",
                },
                { status: 409 },
            );
        }

        const reports = await db
            .collection("dailyReports")
            .find({
                businessDate,
                status: "APPROVED",
                branchId: { $in: [...BRANCH_IDS] },
            })
            .toArray();

        const reportMap = new Map(
            reports.map((report) => [report.branchId, report]),
        );

        const missingBranches = BRANCH_IDS.filter(
            (branchId) => !reportMap.has(branchId),
        );

        if (missingBranches.length > 0) {
            return NextResponse.json(
                {
                    success: false,
                    message: "All five branches must be approved before consolidation.",
                    missingBranches,
                    approvedCount: reports.length,
                    requiredCount: BRANCH_IDS.length,
                },
                { status: 409 },
            );
        }

        const totals = {
            grossSales: 0,
            creditSales: 0,
            salesReturns: 0,
            salesCommissions: 0,
            otherReceipts: 0,
            officeExpenses: 0,
            supplierPayments: 0,
            actualCashCounted: 0,
        };

        for (const report of reports) {
            totals.grossSales += report.grossSales;
            totals.creditSales += sumAmounts(report.creditSales);
            totals.salesReturns += sumAmounts(report.salesReturns);
            totals.salesCommissions += sumAmounts(report.salesCommissions);
            totals.otherReceipts += sumAmounts(report.otherReceipts);
            totals.officeExpenses += sumAmounts(report.officeExpenses);
            totals.supplierPayments += sumAmounts(report.supplierPayments);
            totals.actualCashCounted += report.actualCashCounted;
        }

        const now = new Date();

        const consolidation = {
            businessDate,
            branchReportIds: BRANCH_IDS.map((branchId) =>
                reportMap.get(branchId)!._id.toString(),
            ),
            branchCount: BRANCH_IDS.length,
            totals,
            status: "FINALIZED" as const,
            createdAt: now,
            createdBy: identity.userId,
        };

        const result = await consolidatedReports.insertOne(consolidation);

        return NextResponse.json(
            {
                success: true,
                message: "Daily reports consolidated successfully.",
                consolidation: {
                    ...consolidation,
                    _id: result.insertedId.toString(),
                    currency: "AED",
                },
            },
            { status: 201 },
        );
    } catch (error) {
        if (
            typeof error === "object" &&
            error !== null &&
            "code" in error &&
            error.code === 11000
        ) {
            return NextResponse.json(
                {
                    success: false,
                    message: "Today's reports have already been consolidated.",
                },
                { status: 409 },
            );
        }

        console.error("Daily consolidation failed:", error);

        return NextResponse.json(
            {
                success: false,
                message: "Unable to consolidate daily reports.",
            },
            { status: 500 },
        );
    }
}