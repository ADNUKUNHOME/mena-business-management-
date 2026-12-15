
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
            { success: false, message: "Only accountants can return reports." },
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

    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { success: false, message: "Invalid JSON body." },
            { status: 400 },
        );
    }

    if (
        typeof body !== "object" ||
        body === null ||
        !("correctionReason" in body) ||
        typeof body.correctionReason !== "string"
    ) {
        return NextResponse.json(
            { success: false, message: "Correction reason is required." },
            { status: 400 },
        );
    }

    const correctionReason = body.correctionReason.trim();

    if (!correctionReason || correctionReason.length > 1000) {
        return NextResponse.json(
            {
                success: false,
                message: "Correction reason must be between 1 and 1000 characters.",
            },
            { status: 400 },
        );
    }

    try {
        await client.connect();

        const reports = db.collection("dailyReports");

        const result = await reports.updateOne(
            {
                _id: new ObjectId(id),
                status: "SUBMITTED",
            },
            {
                $set: {
                    status: "RETURNED",
                    correctionReason,
                    updatedAt: new Date(),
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
                    message: `Cannot return a report with status ${existingReport.status}. Only submitted reports can be returned.`,
                },
                { status: 409 },
            );
        }

        const updatedReport = await reports.findOne({
            _id: new ObjectId(id),
        });

        return NextResponse.json({
            success: true,
            message: "Report returned to the shopkeeper successfully.",
            report: {
                ...updatedReport,
                _id: updatedReport?._id.toString(),
            },
        });
    } catch (error) {
        console.error("Returning report failed:", error);

        return NextResponse.json(
            { success: false, message: "Unable to return the report." },
            { status: 500 },
        );
    }
}
