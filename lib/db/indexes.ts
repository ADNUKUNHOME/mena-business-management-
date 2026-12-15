
import { db } from "@/lib/mongodb";

export async function initializeDatabaseIndexes() {
    await Promise.all([
        db.collection("dailyReports").createIndex(
            { branchId: 1, businessDate: 1 },
            { unique: true, name: "unique_branch_daily_report" },
        ),

        db.collection("consolidatedReports").createIndex(
            { businessDate: 1 },
            { unique: true, name: "unique_daily_consolidation" },
        ),

        db.collection("dailyReports").createIndex(
            { businessDate: 1, status: 1 },
            { name: "daily_report_status" },
        ),
    ]);
}
