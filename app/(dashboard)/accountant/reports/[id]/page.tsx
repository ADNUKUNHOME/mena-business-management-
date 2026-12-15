
import Link from "next/link";
import { notFound } from "next/navigation";
import { ObjectId } from "mongodb";
import {
    ArrowLeft,
    CalendarDays,
    FileText,
    Wallet,
} from "lucide-react";

import { db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { ReportReviewActions } from "@/components/accountant/report-review-actions";

interface ReportEntry {
    [key: string]: unknown;
}

function formatAmount(value: number) {
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency: "AED",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

function formatLabel(value: string) {
    return value
        .replace(/([A-Z])/g, " $1")
        .replace(/^./, (character) => character.toUpperCase());
}

function DetailSection({
    title,
    entries,
    fields,
}: {
    title: string;
    entries: ReportEntry[];
    fields: string[];
}) {
    return (
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="border-b border-slate-100 px-5 py-4">
                <h2 className="font-semibold text-slate-900">{title}</h2>
                <p className="mt-1 text-xs text-slate-500">
                    {entries.length} {entries.length === 1 ? "entry" : "entries"}
                </p>
            </div>

            {entries.length === 0 ? (
                <p className="px-5 py-6 text-sm text-slate-400">
                    No entries recorded.
                </p>
            ) : (
                <div className="divide-y divide-slate-100">
                    {entries.map((entry, index) => (
                        <div
                            key={index}
                            className="grid grid-cols-1 gap-3 px-5 py-4 sm:grid-cols-2"
                        >
                            {fields.map((field) => {
                                const value = entry[field];

                                if (
                                    value === undefined ||
                                    value === null ||
                                    value === ""
                                ) {
                                    return null;
                                }

                                const displayValue =
                                    field === "amount" || field === "value"
                                        ? formatAmount(Number(value))
                                        : String(value);

                                return (
                                    <div key={field}>
                                        <p className="text-xs text-slate-400">
                                            {formatLabel(field)}
                                        </p>
                                        <p className="mt-1 break-words text-sm font-medium text-slate-800">
                                            {displayValue}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}

const STATUS_STYLES: Record<string, string> = {
    SUBMITTED: "bg-blue-50 text-blue-700",
    RETURNED: "bg-rose-50 text-rose-700",
    APPROVED: "bg-emerald-50 text-emerald-700",
};

export default async function AccountantReportDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireRole(["ACCOUNTANT"]);

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
        notFound();
    }

    const report = await db.collection("dailyReports").findOne({
        _id: new ObjectId(id),
    });

    if (!report) {
        notFound();
    }

    const status = String(report.status);
    const branchName = String(report.branchId).replace("_", " ");

    const creditSales = (report.creditSales ?? []) as ReportEntry[];
    const salesReturns = (report.salesReturns ?? []) as ReportEntry[];
    const commissions = (report.salesCommissions ?? []) as ReportEntry[];
    const otherReceipts = (report.otherReceipts ?? []) as ReportEntry[];
    const officeExpenses = (report.officeExpenses ?? []) as ReportEntry[];
    const supplierPayments = (report.supplierPayments ?? []) as ReportEntry[];
    const physicalCashCount = (report.physicalCashCount ?? []) as ReportEntry[];

    return (
        <div className="space-y-7">
            <div>
                <Link
                    href="/accountant/reports"
                    className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to branch reports
                </Link>

                <div className="mt-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                        <p className="text-sm font-medium text-emerald-700">
                            Daily financial report
                        </p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                            {branchName}
                        </h1>

                        <div className="mt-3 flex flex-wrap items-center gap-4 text-sm text-slate-500">
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarDays className="h-4 w-4" />
                                {String(report.businessDate)}
                            </span>
                            <span className="inline-flex items-center gap-1.5">
                                <FileText className="h-4 w-4" />
                                Daily report
                            </span>
                        </div>
                    </div>

                    <span
                        className={`w-fit rounded-full px-3 py-1.5 text-xs font-semibold ${STATUS_STYLES[status] ??
                            "bg-slate-100 text-slate-600"
                            }`}
                    >
                        {status}
                    </span>
                </div>
            </div>

            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center gap-2">
                    <Wallet className="h-5 w-5 text-emerald-700" />
                    <h2 className="font-semibold text-slate-900">
                        Sales and cash summary
                    </h2>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                    <div>
                        <p className="text-sm text-slate-500">Gross sales</p>
                        <p className="mt-1 text-xl font-semibold text-slate-900">
                            {formatAmount(Number(report.grossSales ?? 0))}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Opening cash</p>
                        <p className="mt-1 text-xl font-semibold text-slate-900">
                            {formatAmount(Number(report.openingCash ?? 0))}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">Card / POS sales</p>
                        <p className="mt-1 text-xl font-semibold text-slate-900">
                            {formatAmount(Number(report.cardPosSales ?? 0))}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-slate-500">
                            Physical cash counted
                        </p>
                        <p className="mt-1 text-xl font-semibold text-slate-900">
                            {formatAmount(Number(report.actualCashCounted ?? 0))}
                        </p>
                    </div>
                </div>
            </section>

            <div className="space-y-4">
                <DetailSection
                    title="Credit sales"
                    entries={creditSales}
                    fields={["customerName", "invoiceNumber", "amount"]}
                />

                <DetailSection
                    title="Sales returns"
                    entries={salesReturns}
                    fields={[
                        "customerName",
                        "originalInvoiceNumber",
                        "amount",
                        "type",
                    ]}
                />

                <DetailSection
                    title="Sales commissions"
                    entries={commissions}
                    fields={["description", "amount"]}
                />

                <DetailSection
                    title="Other receipts"
                    entries={otherReceipts}
                    fields={[
                        "description",
                        "receivedFrom",
                        "amount",
                        "reference",
                    ]}
                />

                <DetailSection
                    title="Office transfers and expenses"
                    entries={officeExpenses}
                    fields={[
                        "description",
                        "paidTo",
                        "amount",
                        "reference",
                    ]}
                />

                <DetailSection
                    title="Supplier payments"
                    entries={supplierPayments}
                    fields={[
                        "description",
                        "paidTo",
                        "amount",
                        "reference",
                    ]}
                />

                <DetailSection
                    title="Physical cash count"
                    entries={physicalCashCount}
                    fields={["denomination", "count", "value"]}
                />
            </div>

            {status === "RETURNED" && report.correctionReason && (
                <section className="rounded-xl border border-rose-200 bg-rose-50 p-5">
                    <h2 className="font-semibold text-rose-800">
                        Correction reason
                    </h2>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-rose-700">
                        {String(report.correctionReason)}
                    </p>
                </section>
            )}

            <ReportReviewActions
                reportId={report._id.toString()}
                status={status}
            />
        </div>
    );
}