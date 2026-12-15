"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, RotateCcw } from "lucide-react";

interface ReviewActionsProps {
    reportId: string;
}

export default function ReviewActions({ reportId }: ReviewActionsProps) {
    const router = useRouter();

    const [reason, setReason] = useState("");
    const [loading, setLoading] = useState<"approve" | "return" | null>(null);
    const [error, setError] = useState("");

    async function approveReport() {
        setLoading("approve");
        setError("");

        try {
            const response = await fetch(
                `/api/reports/${reportId}/approve`,
                { method: "PATCH" },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to approve report.");
            }

            router.replace("/accountant/reports");
            router.refresh();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong.",
            );
            setLoading(null);
        }
    }

    async function returnReport() {
        const correctionReason = reason.trim();

        if (!correctionReason) {
            setError("Please enter a correction reason.");
            return;
        }

        setLoading("return");
        setError("");

        try {
            const response = await fetch(
                `/api/reports/${reportId}/return`,
                {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ correctionReason }),
                },
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Unable to return report.");
            }

            router.replace("/accountant/reports");
            router.refresh();
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong.",
            );
            setLoading(null);
        }
    }

    return (
        <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5">
            <div>
                <h2 className="font-semibold text-slate-900">
                    Review decision
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                    Approve this report or return it to the shopkeeper with a
                    correction reason.
                </p>
            </div>

            <div className="space-y-2">
                <label
                    htmlFor="correctionReason"
                    className="text-sm font-medium text-slate-700"
                >
                    Correction reason
                </label>
                <textarea
                    id="correctionReason"
                    value={reason}
                    onChange={(event) => setReason(event.target.value)}
                    maxLength={1000}
                    rows={3}
                    placeholder="Explain what needs to be corrected..."
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none transition focus:border-slate-400 focus:ring-2 focus:ring-slate-100"
                />
            </div>

            {error && (
                <p className="text-sm text-red-600" role="alert">
                    {error}
                </p>
            )}

            <div className="flex flex-col gap-3 sm:flex-row">
                <button
                    type="button"
                    onClick={approveReport}
                    disabled={loading !== null}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <CheckCircle2 size={16} />
                    {loading === "approve" ? "Approving..." : "Approve report"}
                </button>

                <button
                    type="button"
                    onClick={returnReport}
                    disabled={loading !== null}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-amber-300 px-4 py-2.5 text-sm font-medium text-amber-800 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    <RotateCcw size={16} />
                    {loading === "return" ? "Returning..." : "Return for correction"}
                </button>
            </div>
        </div>
    );
}