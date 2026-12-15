
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";

import { client, db } from "@/lib/mongodb";
import { getApiIdentity } from "@/lib/api/identity";

type RouteContext = {
    params: Promise<{ id: string }>;
};

export async function PATCH(
    request: Request,
    { params }: RouteContext,
) {
    const identity = getApiIdentity(request);

    if (!identity) {
        return NextResponse.json(
            { success: false, message: "Unauthorized." },
            { status: 401 },
        );
    }

    if (identity.role !== "ACCOUNTANT") {
        return NextResponse.json(
            { success: false, message: "Only accountants can approve reports." },
            { status: 403 },
        );
    }

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
        return NextResponse.json(
            { success: false, message: "Invalid report ID." },
            { status: 400 },
        );
    }

    try {
        await client.connect();

        const reports = db.collection("dailyReports");
        const now = new Date();

        const result = await reports.updateOne(
            {
                _id: new ObjectId(id),
                status: "SUBMITTED",
            },
            {
                $set: {
                    status: "APPROVED",
                    approvedAt: now,
                    approvedBy: identity.userId,
                    updatedAt: now,
                    correctionReason: null,
                },
            },
        );

        if (result.matchedCount === 0) {
            const existingReport = await reports.findOne({
                _id: new ObjectId(id),
            });

            if (!existingReport) {
                return NextResponse.json(
                    { success: false, message: "Report not found." },
                    { status: 404 },
                );
            }

            return NextResponse.json(
                {
                    success: false,
                    message: `Cannot approve a report with status ${existingReport.status}. Only submitted reports can be approved.`,
                },
                { status: 409 },
            );
        }

        const approvedReport = await reports.findOne({
            _id: new ObjectId(id),
        });

        return NextResponse.json({
            success: true,
            message: "Report approved successfully.",
            report: {
                ...approvedReport,
                _id: approvedReport?._id.toString(),
            },
        });
    } catch (error) {
        console.error("Report approval failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to approve the report." },
            { status: 500 },
        );
    }
}
