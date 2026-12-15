
import { CalendarDays } from "lucide-react";

import { db } from "@/lib/mongodb";
import { requireRole } from "@/lib/auth/guards";
import { getBusinessDate } from "@/lib/utils/business-date";
import { BRANCH_IDS } from "@/types/report";
import { ConsolidationWorkspace } from "@/components/accountant/consolidation-workspace";

export default async function AccountantConsolidationPage() {
    await requireRole(["ACCOUNTANT"]);

    const businessDate = getBusinessDate();

    const reports = await db
        .collection("dailyReports")
        .find({ businessDate })
        .toArray();

    const approvedCount = reports.filter(
        (report) => report.status === "APPROVED",
    ).length;

    return (
        <div className="space-y-7">
            <div>
                <p className="text-sm font-medium text-emerald-700">
                    Accountant workspace
                </p>

                <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                    Daily Consolidation
                </h1>

                <p className="mt-2 flex items-center gap-2 text-sm text-slate-500">
                    <CalendarDays className="h-4 w-4" />
                    {businessDate}
                </p>

                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
                    Review approval progress and finalize the combined financial
                    report for today. The owner will be able to view the report
                    after it is finalized.
                </p>
            </div>

            <ConsolidationWorkspace
                businessDate={businessDate}
                approvedCount={approvedCount}
                totalBranches={BRANCH_IDS.length}
            />
        </div>
    );
}