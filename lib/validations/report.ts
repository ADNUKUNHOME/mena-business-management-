
import { z } from "zod";

const amount = z.number().finite().min(0);

const creditSaleSchema = z.object({
    customerName: z.string().trim().min(1).max(150),
    invoiceNumber: z.string().trim().min(1).max(100),
    amount,
});

const salesReturnSchema = z.object({
    customerName: z.string().trim().min(1).max(150),
    originalInvoiceNumber: z.string().trim().min(1).max(100),
    amount,
    type: z.enum(["CASH", "CREDIT"]),
});

const commissionSchema = z.object({
    description: z.string().trim().min(1).max(200),
    amount,
});

const receiptSchema = z.object({
    description: z.string().trim().min(1).max(200),
    receivedFrom: z.string().trim().min(1).max(150),
    amount,
    reference: z.string().trim().max(100).optional(),
});

const paymentSchema = z.object({
    description: z.string().trim().min(1).max(200),
    paidTo: z.string().trim().min(1).max(150),
    amount,
    reference: z.string().trim().max(100).optional(),
});

const cashCountSchema = z.object({
    denomination: z.number().positive(),
    count: z.number().int().min(0),
});

export const reportSubmissionSchema = z.object({
    grossSales: amount,

    creditSales: z.array(creditSaleSchema).max(200),
    salesReturns: z.array(salesReturnSchema).max(200),
    salesCommissions: z.array(commissionSchema).max(100),

    otherReceipts: z.array(receiptSchema).max(100),
    officeExpenses: z.array(paymentSchema).max(100),
    supplierPayments: z.array(paymentSchema).max(100),

    openingCash: amount,
    cardPosSales: amount,

    physicalCashCount: z.array(cashCountSchema),
});

export type ReportSubmissionInput =
    z.infer<typeof reportSubmissionSchema>;