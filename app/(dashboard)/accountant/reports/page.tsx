
import Link from "next/link";
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    FileText,
    RotateCcw,
} from "lucide-react";

import { db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { getBusinessDate } from "@/lib/utils/business-date";
import { BRANCH_IDS } from "@/types/report";

const STATUS_CONFIG = {
    PENDING: {
        label: "Pending",
        className: "bg-amber-50 text-amber-700",
        icon: Clock3,
        description: "Waiting for shopkeeper submission",
    },
    SUBMITTED: {
        label: "Submitted",
        className: "bg-blue-50 text-blue-700",
        icon: FileText,
        description: "Ready for review",
    },
    RETURNED: {
        label: "Returned",
        className: "bg-rose-50 text-rose-700",
        icon: RotateCcw,
        description: "Waiting for correction",
    },
    APPROVED: {
        label: "Approved",
        className: "bg-emerald-50 text-emerald-700",
        icon: CheckCircle2,
        description: "Review completed",
    },
} as const;

function formatAmount(value: number) {
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency: "AED",
        maximumFractionDigits: 2,
    }).format(value);
}

export default async function AccountantReportsPage() {
    await requireRole(["ACCOUNTANT"]);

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

    const counts = {
        pending: branches.filter((item) => item.status === "PENDING").length,
        submitted: branches.filter((item) => item.status === "SUBMITTED").length,
        returned: branches.filter((item) => item.status === "RETURNED").length,
        approved: branches.filter((item) => item.status === "APPROVED").length,
    };

    return (
        <div className="space-y-8">
            <div>
                <p className="text-sm font-medium text-emerald-700">
                    {businessDate}
                </p>
                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Branch Reports
                </h1>
                <p className="mt-2 text-sm text-slate-500">
                    Review today&apos;s financial submissions from all five branches.
                </p>
            </div>

            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {[
                    { label: "Pending", value: counts.pending, color: "text-amber-700" },
                    { label: "Submitted", value: counts.submitted, color: "text-blue-700" },
                    { label: "Returned", value: counts.returned, color: "text-rose-700" },
                    { label: "Approved", value: counts.approved, color: "text-emerald-700" },
                ].map((item) => (
                    <div
                        key={item.label}
                        className="rounded-xl border border-slate-200 bg-white p-4"
                    >
                        <p className="text-sm text-slate-500">{item.label}</p>
                        <p className={`mt-2 text-2xl font-semibold ${item.color}`}>
                            {item.value}
                        </p>
                    </div>
                ))}
            </div>

            <div className="space-y-3">
                <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                        Today&apos;s submissions
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Select a report to inspect its financial details.
                    </p>
                </div>

                {branches.map(({ branchId, report, status }) => {
                    const config =
                        STATUS_CONFIG[status as keyof typeof STATUS_CONFIG] ??
                        STATUS_CONFIG.PENDING;

                    const StatusIcon = config.icon;

                    return (
                        <div
                            key={branchId}
                            className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                        >
                            <div className="flex items-start gap-3">
                                <div className="rounded-lg bg-slate-100 p-2.5">
                                    <FileText className="h-5 w-5 text-slate-600" />
                                </div>

                                <div>
                                    <h3 className="font-semibold text-slate-900">
                                        {branchId.replace("_", " ")}
                                    </h3>

                                    <p className="mt-1 text-sm text-slate-500">
                                        {config.description}
                                    </p>

                                    {report && (
                                        <p className="mt-2 text-sm font-medium text-slate-700">
                                            Gross sales: {formatAmount(report.grossSales)}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div className="flex items-center justify-between gap-4 sm:justify-end">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${config.className}`}
                                >
                                    <StatusIcon className="h-3.5 w-3.5" />
                                    {config.label}
                                </span>

                                {report ? (
                                    <Link
                                        href={`/accountant/reports/${report._id.toString()}`}
                                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                                    >
                                        View report
                                        <ArrowRight className="h-4 w-4" />
                                    </Link>
                                ) : (
                                    <span className="text-sm text-slate-400">
                                        No report
                                    </span>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
