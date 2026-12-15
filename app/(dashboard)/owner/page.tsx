
import {
    CalendarDays,
    CheckCircle2,
    Clock3,
    Wallet,
} from "lucide-react";

import { db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { getBusinessDate } from "@/lib/utils/business-date";

const TOTAL_FIELDS = [
    { key: "grossSales", label: "Gross sales" },
    { key: "creditSales", label: "Credit sales" },
    { key: "salesReturns", label: "Sales returns" },
    { key: "salesCommissions", label: "Sales commissions" },
    { key: "otherReceipts", label: "Other receipts" },
    { key: "officeExpenses", label: "Office expenses" },
    { key: "supplierPayments", label: "Supplier payments" },
    { key: "actualCashCounted", label: "Physical cash counted" },
] as const;

function formatAmount(value: number) {
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency: "AED",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

export default async function OwnerDashboardPage() {
    await requireRole(["OWNER"]);

    const businessDate = getBusinessDate();

    const consolidation = await db
        .collection("consolidatedReports")
        .findOne({
            businessDate,
            status: "FINALIZED",
        });

    return (
        <div className="space-y-7">
            <div>
                <p className="text-sm font-medium text-emerald-700">
                    Management overview
                </p>

                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Owner Dashboard
                </h1>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    {businessDate}
                </p>

                <p className="mt-3 text-sm leading-6 text-slate-500">
                    View your company's finalized daily financial summary.
                </p>
            </div>

            {!consolidation ? (
                <section className="rounded-xl border border-slate-200 bg-white p-6 sm:p-8">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
                        <Clock3 className="h-6 w-6 text-amber-600" />
                    </div>

                    <h2 className="mt-5 text-lg font-semibold text-slate-900">
                        Today's report is not ready yet
                    </h2>

                    <p className="mt-2 max-w-lg text-sm leading-6 text-slate-500">
                        The accountant has not finalized today's consolidated
                        financial report. Once finalized, your company-wide
                        financial summary will appear here.
                    </p>

                    <div className="mt-5 inline-flex items-center gap-2 rounded-full bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-700">
                        <Clock3 className="h-3.5 w-3.5" />
                        Awaiting finalization
                    </div>
                </section>
            ) : (
                <>
                    <section className="rounded-xl border border-emerald-200 bg-white p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                            <div>
                                <div className="flex items-center gap-2">
                                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                    <h2 className="font-semibold text-slate-900">
                                        Daily report finalized
                                    </h2>
                                </div>

                                <p className="mt-2 text-sm text-slate-500">
                                    Your company's consolidated report is ready.
                                </p>
                            </div>

                            <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                                FINALIZED
                            </span>
                        </div>

                        <div className="mt-5 flex items-center gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500">
                            <Wallet className="h-4 w-4" />
                            Company-wide financial summary · AED
                        </div>
                    </section>

                    <section>
                        <div className="mb-4">
                            <h2 className="text-lg font-semibold text-slate-900">
                                Financial summary
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Consolidated figures for {businessDate}.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {TOTAL_FIELDS.map(({ key, label }) => (
                                <div
                                    key={key}
                                    className="rounded-xl border border-slate-200 bg-white p-5"
                                >
                                    <p className="text-sm text-slate-500">
                                        {label}
                                    </p>

                                    <p className="mt-3 text-xl font-semibold tracking-tight text-slate-900">
                                        {formatAmount(
                                            Number(
                                                consolidation.totals?.[key] ?? 0,
                                            ),
                                        )}
                                    </p>
                                </div>
                            ))}
                        </div>
                    </section>

                    <p className="text-xs text-slate-400">
                        This report contains finalized consolidated figures.
                    </p>
                </>
            )}
        </div>
    );
}
