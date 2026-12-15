
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { client, db } from "@/lib/mongodb";
import { getApiIdentity } from "@/lib/api/identity";
import { getBusinessDate } from "@/lib/utils/business-date";
import { reportSubmissionSchema } from "@/lib/validations/report";

export async function POST(request: Request) {
    const identity = getApiIdentity(request);

    if (!identity) {
        return NextResponse.json(
            { success: false, message: "Unauthorized." },
            { status: 401 },
        );
    }

    if (identity.role !== "SHOPKEEPER" || !identity.branchId) {
        return NextResponse.json(
            { success: false, message: "Only shopkeepers can submit reports." },
            { status: 403 },
        );
    }

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid JSON body." },
            { status: 400 },
        );
    }

    const validation = reportSubmissionSchema.safeParse(body);

    if (!validation.success) {
        return NextResponse.json(
            {
                success: false,
                message: "Invalid report data.",
                errors: validation.error.flatten(),
            },
            { status: 400 },
        );
    }

    try {
        await client.connect();

        const businessDate = getBusinessDate();
        const now = new Date();

        const physicalCashCount = validation.data.physicalCashCount.map(
            (item) => ({
                ...item,
                value: item.denomination * item.count,
            }),
        );

        const actualCashCounted = physicalCashCount.reduce(
            (total, item) => total + item.value,
            0,
        );

        const reportData = {
            ...validation.data,
            physicalCashCount,
            actualCashCounted,
            branchId: identity.branchId,
            businessDate,
            status: "SUBMITTED" as const,
            correctionReason: null,
            submittedAt: now,
            updatedAt: now,
            approvedAt: null,
            approvedBy: null,
        };

        const reports = db.collection("dailyReports");

        const existingReport = await reports.findOne({
            branchId: identity.branchId,
            businessDate,
        });

        if (existingReport) {
            if (existingReport.status !== "RETURNED") {
                return NextResponse.json(
                    {
                        success: false,
                        message: "A report for today already exists and cannot be overwritten.",
                    },
                    { status: 409 },
                );
            }

            const updateResult = await reports.updateOne(
                {
                    _id: existingReport._id,
                    status: "RETURNED",
                },
                { $set: reportData },
            );

            if (updateResult.modifiedCount !== 1) {
                return NextResponse.json(
                    {
                        success: false,
                        message: "The report could not be updated. Please try again.",
                    },
                    { status: 409 },
                );
            }

            const updatedReport = await reports.findOne({
                _id: existingReport._id,
            });

            return NextResponse.json({
                success: true,
                message: "Returned report corrected and resubmitted successfully.",
                report: {
                    ...updatedReport,
                    _id: updatedReport?._id.toString(),
                },
            });
        }

        const result = await reports.insertOne(reportData);

        return NextResponse.json(
            {
                success: true,
                message: "Daily report submitted successfully.",
                report: {
                    ...reportData,
                    _id: result.insertedId.toString(),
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
                    message: "A report for this branch and date already exists.",
                },
                { status: 409 },
            );
        }

        console.error("Report submission failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to submit daily report." },
            { status: 500 },
        );
    }
}
