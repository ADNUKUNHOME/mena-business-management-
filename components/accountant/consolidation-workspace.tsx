
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    CheckCircle2,
    Clock3,
    FileCheck2,
    Loader2,
    LockKeyhole,
} from "lucide-react";
import { toast } from "sonner";

interface Consolidation {
    businessDate: string;
    branchCount: number;
    totals: {
        grossSales: number;
        creditSales: number;
        salesReturns: number;
        salesCommissions: number;
        otherReceipts: number;
        officeExpenses: number;
        supplierPayments: number;
        actualCashCounted: number;
    };
    status: "FINALIZED";
    createdAt: string;
}

interface ConsolidationWorkspaceProps {
    businessDate: string;
    approvedCount: number;
    totalBranches: number;
}

const TOTAL_FIELDS: {
    key: keyof Consolidation["totals"];
    label: string;
}[] = [
        { key: "grossSales", label: "Gross sales" },
        { key: "creditSales", label: "Credit sales" },
        { key: "salesReturns", label: "Sales returns" },
        { key: "salesCommissions", label: "Sales commissions" },
        { key: "otherReceipts", label: "Other receipts" },
        { key: "officeExpenses", label: "Office expenses" },
        { key: "supplierPayments", label: "Supplier payments" },
        { key: "actualCashCounted", label: "Physical cash counted" },
    ];

function formatAmount(value: number) {
    return new Intl.NumberFormat("en-AE", {
        style: "currency",
        currency: "AED",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(value);
}

export function ConsolidationWorkspace({
    businessDate,
    approvedCount,
    totalBranches,
}: ConsolidationWorkspaceProps) {
    const router = useRouter();

    const [consolidation, setConsolidation] =
        useState<Consolidation | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const isReady = approvedCount === totalBranches;

    const loadConsolidation = useCallback(async () => {
        try {
            const response = await fetch("/api/consolidations/today", {
                cache: "no-store",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to load consolidation.",
                );
            }

            setConsolidation(result.consolidation ?? null);
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to load consolidation.",
            );
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        void loadConsolidation();
    }, [loadConsolidation]);

    async function handleConsolidate() {
        if (!isReady || consolidation || submitting) return;

        setSubmitting(true);

        try {
            const response = await fetch("/api/consolidations", {
                method: "POST",
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to finalize consolidation.",
                );
            }

            toast.success(
                result.message || "Daily consolidation finalized successfully.",
            );

            await loadConsolidation();
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Unable to finalize consolidation.",
            );
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <div className="space-y-6">
            <section className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <p className="text-sm text-slate-500">
                            Branch approval progress
                        </p>
                        <p className="mt-1 text-2xl font-semibold text-slate-900">
                            {approvedCount} / {totalBranches}
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Branch reports approved
                        </p>
                    </div>

                    <div
                        className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold ${isReady
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                            }`}
                    >
                        {isReady ? (
                            <CheckCircle2 className="h-4 w-4" />
                        ) : (
                            <Clock3 className="h-4 w-4" />
                        )}
                        {isReady ? "Ready to consolidate" : "Awaiting approvals"}
                    </div>
                </div>

                <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                        className="h-full rounded-full bg-emerald-600 transition-all"
                        style={{
                            width: `${(approvedCount / totalBranches) * 100}%`,
                        }}
                    />
                </div>
            </section>

            {loading ? (
                <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-10 text-sm text-slate-500">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading consolidation...
                </div>
            ) : consolidation ? (
                <section className="space-y-5 rounded-xl border border-emerald-200 bg-white p-5">
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                                <h2 className="text-lg font-semibold text-slate-900">
                                    Consolidation finalized
                                </h2>
                            </div>
                            <p className="mt-1 text-sm text-slate-500">
                                The daily consolidated report is complete and available to the owner.
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700">
                            FINALIZED
                        </span>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {TOTAL_FIELDS.map(({ key, label }) => (
                            <div
                                key={key}
                                className="rounded-lg bg-slate-50 p-4"
                            >
                                <p className="text-sm text-slate-500">
                                    {label}
                                </p>
                                <p className="mt-2 text-lg font-semibold text-slate-900">
                                    {formatAmount(
                                        Number(consolidation.totals[key] ?? 0),
                                    )}
                                </p>
                            </div>
                        ))}
                    </div>

                    <div className="border-t border-slate-100 pt-4 text-sm text-slate-500">
                        {consolidation.branchCount} branch reports included.
                    </div>
                </section>
            ) : (
                <section className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="flex items-start gap-3">
                        <div className="rounded-lg bg-slate-100 p-2.5">
                            <FileCheck2 className="h-5 w-5 text-slate-600" />
                        </div>
                        <div>
                            <h2 className="font-semibold text-slate-900">
                                Finalize daily consolidation
                            </h2>
                            <p className="mt-1 text-sm leading-6 text-slate-500">
                                Consolidation combines the approved financial reports from all five branches into one finalized daily report.
                            </p>
                        </div>
                    </div>

                    {!isReady && (
                        <div className="mt-5 flex items-start gap-2 rounded-lg bg-amber-50 p-4 text-sm text-amber-800">
                            <LockKeyhole className="mt-0.5 h-4 w-4 shrink-0" />
                            All five branch reports must be approved before consolidation can be finalized. Currently, {approvedCount} of {totalBranches} are approved.
                        </div>
                    )}

                    <button
                        type="button"
                        onClick={handleConsolidate}
                        disabled={!isReady || submitting}
                        className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:w-auto"
                    >
                        {submitting ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <FileCheck2 className="h-4 w-4" />
                        )}
                        {submitting
                            ? "Finalizing..."
                            : "Finalize consolidation"}
                    </button>
                </section>
            )}
        </div>
    );
}