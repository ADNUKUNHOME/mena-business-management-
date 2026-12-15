import Link from "next/link";
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    FileText,
    RotateCcw,
} from "lucide-react";

import { client, db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { getBusinessDate } from "@/lib/utils/business-date";
import { BRANCH_IDS } from "@/types/report";

const STATUS_CONFIG = {
    PENDING: {
        label: "Pending",
        className: "bg-slate-100 text-slate-600",
        icon: Clock3,
    },
    SUBMITTED: {
        label: "Awaiting review",
        className: "bg-blue-50 text-blue-700",
        icon: FileText,
    },
    RETURNED: {
        label: "Returned",
        className: "bg-amber-50 text-amber-700",
        icon: RotateCcw,
    },
    APPROVED: {
        label: "Approved",
        className: "bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
    },
};

function formatAED(value: number) {
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency: "AED",
        maximumFractionDigits: 2,
    }).format(value);
}

export default async function AccountantReportsPage() {
    await requireRole(["ACCOUNTANT"]);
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

        return {
            branchId,
            report,
            status: report?.status ?? "PENDING",
        };
    });

    const summary = {
        pending: branches.filter((item) => item.status === "PENDING").length,
        submitted: branches.filter((item) => item.status === "SUBMITTED").length,
        returned: branches.filter((item) => item.status === "RETURNED").length,
        approved: branches.filter((item) => item.status === "APPROVED").length,
    };

    return (
        <div className="space-y-8">
            <div>
                <p className="text-sm font-medium text-slate-500">
                    {businessDate}
                </p>
                <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                    Branch reports
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    Review today&apos;s daily reports from all five branches.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    { label: "Pending", value: summary.pending },
                    { label: "Awaiting review", value: summary.submitted },
                    { label: "Returned", value: summary.returned },
                    { label: "Approved", value: summary.approved },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                        <p className="text-sm text-slate-500">{item.label}</p>
                        <p className="mt-2 text-2xl font-semibold text-slate-900">
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="space-y-3">
                {branches.map(({ branchId, report, status }) => {
                    const config =
                        STATUS_CONFIG[status as keyof typeof STATUS_CONFIG];
                    const StatusIcon = config.icon;

                    return (
                        <div
                            key={branchId}
                            className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-3">
                                    <h2 className="font-semibold text-slate-900">
                                        {branchId.replace("_", " ")}
                                    </h2>
                                    <span
                                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${config.className}`}
                                    >
                                        <StatusIcon size={13} />
                                        {config.label}
                                    </span>
                                </div>

                                {report ? (
                                    <div className="mt-2 space-y-1 text-sm text-slate-500">
                                        <p>
                                            Gross sales:{" "}
                                            <span className="font-medium text-slate-800">
                                                {formatAED(report.grossSales)}
                                            </span>
                                        </p>
                                        <p>
                                            Submitted:{" "}
                                            {report.submittedAt
                                                ? new Date(
                                                    report.submittedAt,
                                                ).toLocaleString("en-AE", {
                                                    timeZone: "Asia/Dubai",
                                                })
                                                : "—"}
                                        </p>
                                    </div>
                                ) : (
                                    <p className="mt-2 text-sm text-slate-500">
                                        This branch has not submitted its report.
                                    </p>
                                )}
                            </div>

                            {report?._id && (
                                <Link
                                    href={`/accountant/reports/${report._id.toString()}`}
                                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                >
                                    View report
                                    <ArrowRight size={16} />
                                </Link>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}