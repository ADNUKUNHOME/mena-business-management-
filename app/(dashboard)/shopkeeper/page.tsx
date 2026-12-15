
import Link from "next/link";
import {
    ArrowRight,
    CalendarDays,
    CheckCircle2,
    Clock3,
    FileText,
    RotateCcw,
} from "lucide-react";

import { client, db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { getBusinessDate } from "@/lib/utils/business-date";

const currency = new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
});

const STATUS_CONFIG = {
    SUBMITTED: {
        label: "Submitted",
        description: "Your report is waiting for accountant review.",
        icon: Clock3,
        color: "text-blue-700",
        background: "bg-blue-50",
    },
    RETURNED: {
        label: "Correction required",
        description: "Your accountant has returned this report.",
        icon: RotateCcw,
        color: "text-amber-700",
        background: "bg-amber-50",
    },
    APPROVED: {
        label: "Approved",
        description: "Your report has been approved.",
        icon: CheckCircle2,
        color: "text-emerald-700",
        background: "bg-emerald-50",
    },
} as const;

export default async function ShopkeeperPage() {
    const user = await requireRole(["SHOPKEEPER"]);

    await client.connect();

    const businessDate = getBusinessDate();

    const report = user.branchId
        ? await db.collection("dailyReports").findOne({
            branchId: user.branchId,
            businessDate,
        })
        : null;

    const status = report?.status as
        | keyof typeof STATUS_CONFIG
        | undefined;

    const statusConfig = status
        ? STATUS_CONFIG[status]
        : null;

    const StatusIcon = statusConfig?.icon;

    const dateLabel = new Intl.DateTimeFormat("en", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
        timeZone: "Asia/Dubai",
    }).format(new Date(`${businessDate}T12:00:00+04:00`));

    return (
        <div className="space-y-8">
            {/* Welcome */}
            <section>
                <p className="text-sm font-medium text-[#9a8050]">
                    SHOPKEEPER WORKSPACE
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#172d27]">
                    Good day, {user.name.split(" ")[0]}.
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Here's your branch reporting overview for today.
                </p>
            </section>

            {/* Date and branch */}
            <section className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#f1f3ef] p-3 text-[#526c5e]">
                            <CalendarDays size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400">
                                Business date
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {dateLabel}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-[#f1f3ef] p-3 text-[#526c5e]">
                            <FileText size={20} />
                        </div>
                        <div>
                            <p className="text-xs text-gray-400">
                                Assigned branch
                            </p>
                            <p className="mt-1 text-sm font-semibold text-gray-800">
                                {user.branchId?.replace("_", " ")}
                            </p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Daily report status */}
            <section className="rounded-2xl border border-gray-200 bg-white p-6 sm:p-8">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-gray-400">
                            Today's daily report
                        </p>

                        <h2 className="mt-2 text-xl font-semibold text-[#172d27]">
                            {report
                                ? "Your report is recorded"
                                : "Your report is not submitted yet"}
                        </h2>

                        <p className="mt-2 text-sm text-gray-500">
                            {report
                                ? "Check the current status of your branch report below."
                                : "Complete today's report to keep your branch records up to date."}
                        </p>
                    </div>

                    {statusConfig && StatusIcon ? (
                        <div
                            className={`inline-flex w-fit items-center gap-2 rounded-full px-4 py-2 text-sm font-medium ${statusConfig.background} ${statusConfig.color}`}
                        >
                            <StatusIcon size={16} />
                            {statusConfig.label}
                        </div>
                    ) : (
                        <div className="inline-flex w-fit items-center gap-2 rounded-full bg-gray-100 px-4 py-2 text-sm font-medium text-gray-600">
                            <Clock3 size={16} />
                            Pending
                        </div>
                    )}
                </div>

                {report?.status === "RETURNED" &&
                    typeof report.correctionReason === "string" && (
                        <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                            <p className="text-sm font-semibold text-amber-900">
                                Accountant's correction request
                            </p>
                            <p className="mt-2 text-sm leading-6 text-amber-800">
                                {report.correctionReason}
                            </p>
                        </div>
                    )}

                {report && (
                    <div className="mt-7 grid gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
                        <div>
                            <p className="text-xs text-gray-400">
                                Gross sales
                            </p>
                            <p className="mt-1 text-lg font-semibold text-gray-800">
                                {currency.format(
                                    typeof report.grossSales === "number"
                                        ? report.grossSales
                                        : 0,
                                )}
                            </p>
                        </div>

                        <div>
                            <p className="text-xs text-gray-400">
                                Physical cash counted
                            </p>
                            <p className="mt-1 text-lg font-semibold text-gray-800">
                                {currency.format(
                                    typeof report.actualCashCounted === "number"
                                        ? report.actualCashCounted
                                        : 0,
                                )}
                            </p>
                        </div>
                    </div>
                )}

                <div className="mt-7 border-t border-gray-100 pt-6">
                    {(!report || report.status === "RETURNED") && (
                        <Link
                            href="/shopkeeper/report"
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#172d27] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#25453a] sm:w-auto"
                        >
                            {report
                                ? "Correct and resubmit report"
                                : "Prepare today's report"}
                            <ArrowRight size={17} />
                        </Link>
                    )}

                    {report?.status === "SUBMITTED" && (
                        <p className="text-sm text-blue-700">
                            Your report has been submitted. You can wait for
                            the accountant's review.
                        </p>
                    )}

                    {report?.status === "APPROVED" && (
                        <p className="text-sm text-emerald-700">
                            Today's report has been approved. No further
                            action is required.
                        </p>
                    )}
                </div>
            </section>
        </div>
    );
}
