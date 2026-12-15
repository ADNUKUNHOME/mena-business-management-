
export const BRANCH_IDS = [
    "MENA_1",
    "MENA_2",
    "MENA_3",
    "MENA_4",
    "MENA_5",
] as const;

export type BranchId = (typeof BRANCH_IDS)[number];

export type ReportStatus =
    | "SUBMITTED"
    | "RETURNED"
    | "APPROVED";

export interface CreditSale {
    customerName: string;
    invoiceNumber: string;
    amount: number;
}

export interface SalesReturn {
    customerName: string;
    originalInvoiceNumber: string;
    amount: number;
    type: "CASH" | "CREDIT";
}

export interface Commission {
    description: string;
    amount: number;
}

export interface Receipt {
    description: string;
    receivedFrom: string;
    amount: number;
    reference?: string;
}

export interface Payment {
    description: string;
    paidTo: string;
    amount: number;
    reference?: string;
}

export interface CashCount {
    denomination: number;
    count: number;
    value: number;
}

export interface DailyReport {
    _id?: string;
    branchId: BranchId;
    businessDate: string;

    grossSales: number;

    creditSales: CreditSale[];
    salesReturns: SalesReturn[];
    salesCommissions: Commission[];

    otherReceipts: Receipt[];
    officeExpenses: Payment[];
    supplierPayments: Payment[];

    openingCash: number;
    cardPosSales: number;

    physicalCashCount: CashCount[];
    actualCashCounted: number;

    status: ReportStatus;
    correctionReason: string | null;

    submittedAt: Date;
    updatedAt: Date;
    approvedAt: Date | null;
    approvedBy: string | null;
}

export interface ConsolidatedReport {
    _id?: string;
    businessDate: string;
    branchReportIds: string[];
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
    createdAt: Date;
    createdBy: string;
}