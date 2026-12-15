import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { ObjectId } from "mongodb";

import { client, db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import ReviewActions from "./review-actions";

interface PageProps {
    params: Promise<{ id: string }>;
}

function formatAED(value: number | undefined) {
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency: "AED",
        maximumFractionDigits: 2,
    }).format(value ?? 0);
}

function DetailCard({
    title,
    children,
}: {
    title: string;
    children: React.ReactNode;
}) {
    return (
        <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="mb-4 font-semibold text-slate-900">{title}</h2>
            {children}
        </section>
    );
}

function AmountRow({
    label,
    value,
}: {
    label: string;
    value: number;
}) {
    return (
        <div className="flex items-center justify-between gap-4 border-b border-slate-100 py-3 last:border-0">
            <span className="text-sm text-slate-600">{label}</span>
            <span className="text-sm font-medium text-slate-900">
                {formatAED(value)}
            </span>
        </div>
    );
}

function EntryList({
    title,
    entries,
    fields,
}: {
    title: string;
    entries: Record<string, unknown>[];
    fields: { key: string; label: string; amount?: boolean }[];
}) {
    return (
        <DetailCard title={`${title} (${entries.length})`}>
            {entries.length === 0 ? (
                <p className="text-sm text-slate-400">No entries.</p>
            ) : (
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] text-left text-sm">
                        <thead>
                            <tr className="border-b border-slate-100 text-xs text-slate-500">
                                {fields.map((field) => (
                                    <th
                                        key={field.key}
                                        className="pb-3 pr-4 font-medium"
                                    >
                                        {field.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {entries.map((entry, index) => (
                                <tr
                                    key={index}
                                    className="border-b border-slate-100 last:border-0"
                                >
                                    {fields.map((field) => (
                                        <td
                                            key={field.key}
                                            className="py-3 pr-4 text-slate-700"
                                        >
                                            {field.amount
                                                ? formatAED(
                                                    Number(entry[field.key] ?? 0),
                                                )
                                                : String(entry[field.key] ?? "—")}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </DetailCard>
    );
}

export default async function AccountantReportDetailPage({
    params,
}: PageProps) {
    await requireRole(["ACCOUNTANT"]);

    const { id } = await params;

    if (!ObjectId.isValid(id)) {
        notFound();
    }

    await client.connect();

    const report = await db.collection("dailyReports").findOne({
        _id: new ObjectId(id),
    });

    if (!report) {
        notFound();
    }

    const isSubmitted = report.status === "SUBMITTED";

    return (
        <div className="space-y-6">
            <Link
                href="/accountant/reports"
                className="inline-flex items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-slate-900"
            >
                <ArrowLeft size={16} />
                Back to branch reports
            </Link>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {report.businessDate}
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-slate-900">
                        {String(report.branchId).replace("_", " ")} report
                    </h1>
                    <p className="mt-2 text-sm text-slate-500">
                        Submitted{" "}
                        {report.submittedAt
                            ? new Date(report.submittedAt).toLocaleString(
                                "en-AE",
                                { timeZone: "Asia/Dubai" },
                            )
                            : "—"}
                    </p>
                </div>

                <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                    {report.status}
                </span>
            </div>

            {report.status === "RETURNED" && report.correctionReason && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-semibold text-amber-900">
                        Returned for correction
                    </p>
                    <p className="mt-1 text-sm text-amber-800">
                        {report.correctionReason}
                    </p>
                </div>
            )}

            <DetailCard title="Sales summary">
                <AmountRow label="Gross sales" value={report.grossSales} />
            </DetailCard>

            <EntryList
                title="Credit sales"
                entries={report.creditSales ?? []}
                fields={[
                    { key: "customerName", label: "Customer" },
                    { key: "invoiceNumber", label: "Invoice number" },
                    { key: "amount", label: "Amount", amount: true },
                ]}
            />

            <EntryList
                title="Sales returns"
                entries={report.salesReturns ?? []}
                fields={[
                    { key: "customerName", label: "Customer" },
                    {
                        key: "originalInvoiceNumber",
                        label: "Original invoice",
                    },
                    { key: "type", label: "Type" },
                    { key: "amount", label: "Amount", amount: true },
                ]}
            />

            <EntryList
                title="Sales commissions"
                entries={report.salesCommissions ?? []}
                fields={[
                    { key: "description", label: "Description / party" },
                    { key: "amount", label: "Amount", amount: true },
                ]}
            />

            <EntryList
                title="Other receipts"
                entries={report.otherReceipts ?? []}
                fields={[
                    { key: "description", label: "Description" },
                    { key: "receivedFrom", label: "Received from" },
                    { key: "reference", label: "Reference" },
                    { key: "amount", label: "Amount", amount: true },
                ]}
            />

            <EntryList
                title="Office transfers & expenses"
                entries={report.officeExpenses ?? []}
                fields={[
                    { key: "description", label: "Description" },
                    { key: "paidTo", label: "Paid to" },
                    { key: "reference", label: "Reference" },
                    { key: "amount", label: "Amount", amount: true },
                ]}
            />

            <EntryList
                title="Supplier payments"
                entries={report.supplierPayments ?? []}
                fields={[
                    { key: "description", label: "Description" },
                    { key: "paidTo", label: "Paid to" },
                    { key: "reference", label: "Reference" },
                    { key: "amount", label: "Amount", amount: true },
                ]}
            />

            <DetailCard title="Cash reconciliation">
                <AmountRow
                    label="Opening cash"
                    value={report.openingCash}
                />
                <AmountRow
                    label="Card / POS sales"
                    value={report.cardPosSales}
                />
            </DetailCard>

            <DetailCard title="Physical cash count">
                {(report.physicalCashCount ?? []).length === 0 ? (
                    <p className="text-sm text-slate-400">
                        No denomination entries.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-100 text-xs text-slate-500">
                                    <th className="pb-3 font-medium">
                                        Denomination
                                    </th>
                                    <th className="pb-3 font-medium">Count</th>
                                    <th className="pb-3 text-right font-medium">
                                        Value
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.physicalCashCount.map(
                                    (
                                        item: {
                                            denomination: number;
                                            count: number;
                                            value: number;
                                        },
                                        index: number,
                                    ) => (
                                        <tr
                                            key={index}
                                            className="border-b border-slate-100 last:border-0"
                                        >
                                            <td className="py-3">
                                                {formatAED(item.denomination)}
                                            </td>
                                            <td className="py-3">
                                                {item.count}
                                            </td>
                                            <td className="py-3 text-right font-medium">
                                                {formatAED(item.value)}
                                            </td>
                                        </tr>
                                    ),
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="mt-4 border-t border-slate-200 pt-4">
                    <AmountRow
                        label="Actual cash counted"
                        value={report.actualCashCounted}
                    />
                </div>
            </DetailCard>

            {isSubmitted && (
                <ReviewActions reportId={id} />
            )}

            {report.status === "APPROVED" && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                    This report has been approved. No further review action is
                    available.
                </div>
            )}

            {report.status === "RETURNED" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
                    Waiting for the shopkeeper to correct and resubmit this
                    report.
                </div>
            )}
        </div>
    );
}