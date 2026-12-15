
import Link from "next/link";
import {
    ArrowRight,
    CheckCircle2,
    Clock3,
    ClipboardList,
    FileCheck2,
    RotateCcw,
} from "lucide-react";

import { client, db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { getBusinessDate } from "@/lib/utils/business-date";
import { BRANCH_IDS } from "@/types/report";

const currency = new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
});

const STATUS_CONFIG = {
    PENDING: {
        label: "Pending",
        icon: Clock3,
        color: "text-gray-600",
        background: "bg-gray-100",
    },
    SUBMITTED: {
        label: "Awaiting review",
        icon: ClipboardList,
        color: "text-blue-700",
        background: "bg-blue-50",
    },
    RETURNED: {
        label: "Returned",
        icon: RotateCcw,
        color: "text-amber-700",
        background: "bg-amber-50",
    },
    APPROVED: {
        label: "Approved",
        icon: CheckCircle2,
        color: "text-emerald-700",
        background: "bg-emerald-50",
    },
} as const;

export default async function AccountantPage() {
    await requireRole(["ACCOUNTANT"]);

    await client.connect();

    const businessDate = getBusinessDate();

    const reports = await db.collection("dailyReports")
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
        pending: branches.filter(
            (branch) => branch.status === "PENDING",
        ).length,
        submitted: branches.filter(
            (branch) => branch.status === "SUBMITTED",
        ).length,
        returned: branches.filter(
            (branch) => branch.status === "RETURNED",
        ).length,
        approved: branches.filter(
            (branch) => branch.status === "APPROVED",
        ).length,
    };

    const dateLabel = new Intl.DateTimeFormat("en", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Dubai",
    }).format(new Date(`${businessDate}T12:00:00+04:00`));

    return (
        <div className="space-y-8">
            <section>
                <p className="text-sm font-medium text-[#9a8050]">
                    ACCOUNTANT WORKSPACE
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#172d27]">
                    Daily reporting overview
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Monitor submissions and review reports from all five branches.
                </p>

                <p className="mt-4 text-xs text-gray-400">
                    Business date: {dateLabel}
                </p>
            </section>

            {/* Summary */}
            <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {[
                    {
                        label: "Pending branches",
                        value: counts.pending,
                        color: "text-gray-800",
                        icon: Clock3,
                    },
                    {
                        label: "Awaiting review",
                        value: counts.submitted,
                        color: "text-blue-700",
                        icon: ClipboardList,
                    },
                    {
                        label: "Returned for correction",
                        value: counts.returned,
                        color: "text-amber-700",
                        icon: RotateCcw,
                    },
                    {
                        label: "Approved reports",
                        value: counts.approved,
                        color: "text-emerald-700",
                        icon: CheckCircle2,
                    },
                ].map((item) => {
                    const Icon = item.icon;

                    return (
                        <div
                            key={item.label}
                            className="rounded-2xl border border-gray-200 bg-white p-5"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-medium text-gray-400">
                                    {item.label}
                                </p>
                                <Icon size={19} className={item.color} />
                            </div>

                            <p className={`mt-4 text-3xl font-semibold ${item.color}`}>
                                {item.value}
                            </p>

                            <p className="mt-1 text-xs text-gray-400">
                                Out of 5 branches
                            </p>
                        </div>
                    );
                })}
            </section>

            {/* Branch overview */}
            <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white">
                <div className="flex flex-col justify-between gap-3 border-b border-gray-100 p-5 sm:flex-row sm:items-center sm:px-7">
                    <div>
                        <h2 className="text-base font-semibold text-[#172d27]">
                            Branch submissions
                        </h2>
                        <p className="mt-1 text-xs text-gray-400">
                            Today's reporting status for MENA 1–5.
                        </p>
                    </div>

                    <Link
                        href="/accountant/reports"
                        className="inline-flex items-center gap-2 text-sm font-semibold text-[#526c5e] hover:text-[#172d27]"
                    >
                        View all reports
                        <ArrowRight size={16} />
                    </Link>
                </div>

                <div className="divide-y divide-gray-100">
                    {branches.map(({ branchId, report, status }) => {
                        const config =
                            STATUS_CONFIG[
                            status as keyof typeof STATUS_CONFIG
                            ];

                        const Icon = config.icon;

                        return (
                            <div
                                key={branchId}
                                className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:px-7"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#f1f3ef] text-sm font-semibold text-[#526c5e]">
                                        {branchId.replace("MENA_", "")}
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-gray-800">
                                            {branchId.replace("_", " ")}
                                        </p>

                                        <p className="mt-1 text-xs text-gray-400">
                                            {report
                                                ? `Gross sales: ${currency.format(
                                                    typeof report.grossSales === "number"
                                                        ? report.grossSales
                                                        : 0,
                                                )}`
                                                : "No report submitted"}
                                        </p>
                                    </div>
                                </div>

                                <div className="flex items-center justify-between gap-4">
                                    <span
                                        className={`inline-flex items-center gap-2 rounded-full px-3 py-2 text-xs font-medium ${config.background} ${config.color}`}
                                    >
                                        <Icon size={14} />
                                        {config.label}
                                    </span>

                                    <Link
                                        href="/accountant/reports"
                                        className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-gray-600 transition hover:bg-gray-50"
                                    >
                                        {status === "SUBMITTED" ||
                                            status === "RETURNED"
                                            ? "Review"
                                            : "View"}
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </section>

            {/* Consolidation */}
            <section className="flex flex-col justify-between gap-5 rounded-2xl bg-[#172d27] p-6 text-white sm:flex-row sm:items-center sm:p-8">
                <div>
                    <div className="flex items-center gap-2 text-[#c7ad7a]">
                        <FileCheck2 size={18} />
                        <p className="text-xs font-semibold uppercase tracking-[0.15em]">
                            Daily consolidation
                        </p>
                    </div>

                    <h2 className="mt-3 text-xl font-semibold">
                        Finalize today's branch reports
                    </h2>

                    <p className="mt-2 max-w-lg text-sm leading-6 text-white/60">
                        All five branches must be approved before you can
                        create the finalized consolidated report.
                    </p>
                </div>

                <Link
                    href="/accountant/consolidation"
                    className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#172d27] transition hover:bg-gray-100"
                >
                    Open consolidation
                    <ArrowRight size={17} />
                </Link>
            </section>
        </div>
    );
}
