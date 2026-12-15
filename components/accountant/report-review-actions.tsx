
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { toast } from "sonner";

interface ReportReviewActionsProps {
    reportId: string;
    status: string;
}

export function ReportReviewActions({
    reportId,
    status,
}: ReportReviewActionsProps) {
    const router = useRouter();

    const [showReturnForm, setShowReturnForm] = useState(false);
    const [correctionReason, setCorrectionReason] = useState("");
    const [loading, setLoading] = useState<"approve" | "return" | null>(null);

    const isSubmitted = status === "SUBMITTED";

    async function handleApprove() {
        if (!isSubmitted || loading) return;

        setLoading("approve");

        try {
            const response = await fetch(
                `/api/reports/${reportId}/approve`,
                { method: "PATCH" },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to approve report.");
            }

            toast.success("Report approved successfully.");
            router.replace("/accountant/reports");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong.",
            );
        } finally {
            setLoading(null);
        }
    }

    async function handleReturn() {
        const reason = correctionReason.trim();

        if (!reason) {
            toast.error("Please enter a correction reason.");
            return;
        }

        if (reason.length > 1000) {
            toast.error("Correction reason cannot exceed 1000 characters.");
            return;
        }

        if (!isSubmitted || loading) return;

        setLoading("return");

        try {
            const response = await fetch(
                `/api/reports/${reportId}/return`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        correctionReason: reason,
                    }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.message || "Unable to return report.",
                );
            }

            toast.success("Report returned for correction.");
            router.replace("/accountant/reports");
            router.refresh();
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Something went wrong.",
            );
        } finally {
            setLoading(null);
        }
    }

    if (!isSubmitted) {
        return (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-600">
                    {status === "APPROVED"
                        ? "This report has already been approved. No further review actions are available."
                        : status === "RETURNED"
                            ? "This report has been returned to the shopkeeper and is waiting for correction."
                            : "This report is not currently available for review."}
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div>
                <h2 className="font-semibold text-slate-900">
                    Review decision
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Approve this report or return it to the shopkeeper for correction.
                </p>
            </div>

            {showReturnForm && (
                <div className="space-y-3">
                    <label
                        htmlFor="correctionReason"
                        className="block text-sm font-medium text-slate-700"
                    >
                        Correction reason
                    </label>

                    <textarea
                        id="correctionReason"
                        value={correctionReason}
                        onChange={(event) =>
                            setCorrectionReason(event.target.value)
                        }
                        maxLength={1000}
                        rows={4}
                        placeholder="Clearly explain what needs to be corrected..."
                        className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-600/10"
                    />

                    <p className="text-right text-xs text-slate-400">
                        {correctionReason.length}/1000
                    </p>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            disabled={loading !== null}
                            onClick={handleReturn}
                            className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                            {loading === "return" && (
                                <Loader2 className="h-4 w-4 animate-spin" />
                            )}
                            Return report
                        </button>

                        <button
                            type="button"
                            disabled={loading !== null}
                            onClick={() => setShowReturnForm(false)}
                            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-60"
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            )}

            {!showReturnForm && (
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        disabled={loading !== null}
                        onClick={handleApprove}
                        className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {loading === "approve" ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <CheckCircle2 className="h-4 w-4" />
                        )}
                        Approve report
                    </button>

                    <button
                        type="button"
                        disabled={loading !== null}
                        onClick={() => setShowReturnForm(true)}
                        className="inline-flex items-center gap-2 rounded-lg border border-rose-200 px-4 py-2.5 text-sm font-medium text-rose-700 transition hover:bg-rose-50 disabled:opacity-60"
                    >
                        <RotateCcw className="h-4 w-4" />
                        Return for correction
                    </button>
                </div>
            )}
        </div>
    );
}