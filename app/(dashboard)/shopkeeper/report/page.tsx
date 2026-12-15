
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
    useFieldArray,
    useForm,
} from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowLeft,
    Plus,
    Trash2,
    LoaderCircle,
    Save,
} from "lucide-react";

import {
    reportSubmissionSchema,
    type ReportSubmissionInput,
} from "@/lib/validations/report";

const EMPTY_FORM: ReportSubmissionInput = {
    grossSales: 0,
    creditSales: [],
    salesReturns: [],
    salesCommissions: [],
    otherReceipts: [],
    officeExpenses: [],
    supplierPayments: [],
    openingCash: 0,
    cardPosSales: 0,
    physicalCashCount: [],
};

const currency = new Intl.NumberFormat("en-AE", {
    style: "currency",
    currency: "AED",
    maximumFractionDigits: 2,
});

type ExistingReport = ReportSubmissionInput & {
    status: "SUBMITTED" | "RETURNED" | "APPROVED";
    correctionReason?: string | null;
};

function SectionHeading({
    title,
    description,
    onAdd,
}: {
    title: string;
    description: string;
    onAdd: () => void;
}) {
    return (
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
                <h3 className="text-base font-semibold text-[#172d27]">
                    {title}
                </h3>
                <p className="mt-1 text-xs text-gray-400">{description}</p>
            </div>

            <button
                type="button"
                onClick={onAdd}
                className="inline-flex w-fit items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold text-[#344f41] transition hover:bg-gray-50"
            >
                <Plus size={15} />
                Add entry
            </button>
        </div>
    );
}

function TextField({
    label,
    registration,
    error,
    placeholder,
}: {
    label: string;
    registration: object;
    error?: string;
    placeholder?: string;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-600">
                {label}
            </label>
            <input
                {...registration}
                placeholder={placeholder}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none transition placeholder:text-gray-300 focus:border-[#637d70] focus:ring-2 focus:ring-[#637d70]/10"
            />
            {error && (
                <p className="mt-1 text-xs text-red-600">{error}</p>
            )}
        </div>
    );
}

function NumberField({
    label,
    registration,
    error,
    step = "0.01",
}: {
    label: string;
    registration: object;
    error?: string;
    step?: string;
}) {
    return (
        <div>
            <label className="mb-1.5 block text-xs font-medium text-gray-600">
                {label}
            </label>
            <input
                type="number"
                min="0"
                step={step}
                {...registration}
                className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none transition focus:border-[#637d70] focus:ring-2 focus:ring-[#637d70]/10"
            />
            {error && (
                <p className="mt-1 text-xs text-red-600">{error}</p>
            )}
        </div>
    );
}

export default function DailyReportPage() {
    const router = useRouter();

    const [loading, setLoading] = useState(true);
    const [existingReport, setExistingReport] =
        useState<ExistingReport | null>(null);
    const [pageError, setPageError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const {
        register,
        control,
        handleSubmit,
        reset,
        watch,
        formState: { errors, isSubmitting },
    } = useForm<ReportSubmissionInput>({
        resolver: zodResolver(reportSubmissionSchema),
        defaultValues: EMPTY_FORM,
    });

    const creditSales = useFieldArray({
        control,
        name: "creditSales",
    });

    const salesReturns = useFieldArray({
        control,
        name: "salesReturns",
    });

    const commissions = useFieldArray({
        control,
        name: "salesCommissions",
    });

    const receipts = useFieldArray({
        control,
        name: "otherReceipts",
    });

    const officeExpenses = useFieldArray({
        control,
        name: "officeExpenses",
    });

    const supplierPayments = useFieldArray({
        control,
        name: "supplierPayments",
    });

    const cashCounts = useFieldArray({
        control,
        name: "physicalCashCount",
    });

    const physicalCash = watch("physicalCashCount");

    const estimatedCashTotal = physicalCash.reduce(
        (total, item) => {
            const denomination = Number(item.denomination) || 0;
            const count = Number(item.count) || 0;

            return total + denomination * count;
        },
        0,
    );

    useEffect(() => {
        async function loadReport() {
            try {
                const response = await fetch(
                    "/api/reports/mine/today",
                    { cache: "no-store" },
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || "Unable to load today's report.",
                    );
                }

                if (data.report) {
                    const report = data.report as ExistingReport;

                    setExistingReport(report);

                    reset({
                        grossSales: report.grossSales,
                        creditSales: report.creditSales ?? [],
                        salesReturns: report.salesReturns ?? [],
                        salesCommissions: report.salesCommissions ?? [],
                        otherReceipts: report.otherReceipts ?? [],
                        officeExpenses: report.officeExpenses ?? [],
                        supplierPayments: report.supplierPayments ?? [],
                        openingCash: report.openingCash,
                        cardPosSales: report.cardPosSales,
                        physicalCashCount:
                            report.physicalCashCount?.map((item) => ({
                                denomination: item.denomination,
                                count: item.count,
                            })) ?? [],
                    });
                }
            } catch (error) {
                setPageError(
                    error instanceof Error
                        ? error.message
                        : "Unable to load today's report.",
                );
            } finally {
                setLoading(false);
            }
        }

        loadReport();
    }, [reset]);

    async function onSubmit(values: ReportSubmissionInput) {
        setPageError("");
        setSuccessMessage("");

        try {
            const response = await fetch("/api/reports", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(values),
            });

            const data = await response.json();

            if (!response.ok || !data.success) {
                setPageError(
                    data.message || "Unable to submit your report.",
                );
                return;
            }

            setSuccessMessage(
                "Your daily report was submitted successfully.",
            );

            router.replace("/shopkeeper");
            router.refresh();
        } catch {
            setPageError(
                "Something went wrong. Please try again.",
            );
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center">
                <LoaderCircle
                    size={28}
                    className="animate-spin text-[#526c5e]"
                />
            </div>
        );
    }

    if (
        existingReport &&
        existingReport.status !== "RETURNED"
    ) {
        return (
            <div className="mx-auto max-w-2xl rounded-2xl border border-gray-200 bg-white p-8 text-center">
                <h1 className="text-xl font-semibold text-[#172d27]">
                    Report already submitted
                </h1>
                <p className="mt-3 text-sm text-gray-500">
                    Your report status is {existingReport.status}.
                    You cannot edit it unless the accountant returns it.
                </p>
                <button
                    onClick={() => router.push("/shopkeeper")}
                    className="mt-6 rounded-xl bg-[#172d27] px-5 py-3 text-sm font-semibold text-white"
                >
                    Back to dashboard
                </button>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">
            <div>
                <button
                    onClick={() => router.push("/shopkeeper")}
                    className="mb-5 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-[#172d27]"
                >
                    <ArrowLeft size={16} />
                    Back to dashboard
                </button>

                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9a8050]">
                    Daily reporting
                </p>

                <h1 className="mt-2 text-3xl font-semibold tracking-tight text-[#172d27]">
                    {existingReport
                        ? "Correct your report"
                        : "Today's branch report"}
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Enter your branch's daily financial information carefully.
                    All amounts are in AED.
                </p>
            </div>

            {existingReport?.status === "RETURNED" && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                    <p className="text-sm font-semibold text-amber-900">
                        Correction requested by accountant
                    </p>
                    <p className="mt-2 text-sm leading-6 text-amber-800">
                        {existingReport.correctionReason ||
                            "Please review and correct your report."}
                    </p>
                </div>
            )}

            {pageError && (
                <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    {pageError}
                </div>
            )}

            {successMessage && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-700">
                    {successMessage}
                </div>
            )}

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-6"
            >
                {/* Gross sales */}
                <section className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <h2 className="text-base font-semibold text-[#172d27]">
                        Gross sales
                    </h2>
                    <p className="mt-1 text-xs text-gray-400">
                        Enter the total gross sales for the business day.
                    </p>

                    <div className="mt-5 max-w-sm">
                        <NumberField
                            label="Gross sales (AED)"
                            registration={register("grossSales", {
                                valueAsNumber: true,
                            })}
                            error={errors.grossSales?.message}
                        />
                    </div>
                </section>

                {/* Credit sales */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Credit sales"
                        description="Record each credit sale with its customer and invoice."
                        onAdd={() =>
                            creditSales.append({
                                customerName: "",
                                invoiceNumber: "",
                                amount: 0,
                            })
                        }
                    />

                    {creditSales.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3"
                        >
                            <TextField
                                label="Customer name"
                                registration={register(
                                    `creditSales.${index}.customerName`,
                                )}
                                error={
                                    errors.creditSales?.[index]?.customerName?.message
                                }
                            />

                            <TextField
                                label="Invoice number"
                                registration={register(
                                    `creditSales.${index}.invoiceNumber`,
                                )}
                                error={
                                    errors.creditSales?.[index]?.invoiceNumber?.message
                                }
                            />

                            <div className="flex items-end gap-2">
                                <div className="flex-1">
                                    <NumberField
                                        label="Amount (AED)"
                                        registration={register(
                                            `creditSales.${index}.amount`,
                                            { valueAsNumber: true },
                                        )}
                                        error={
                                            errors.creditSales?.[index]?.amount?.message
                                        }
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => creditSales.remove(index)}
                                    className="mb-0.5 rounded-lg p-3 text-red-500 hover:bg-red-50"
                                    aria-label="Remove credit sale"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {creditSales.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No credit sales added.
                        </p>
                    )}
                </section>

                {/* Sales returns */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Sales returns"
                        description="Record returned sales and identify their original invoices."
                        onAdd={() =>
                            salesReturns.append({
                                customerName: "",
                                originalInvoiceNumber: "",
                                amount: 0,
                                type: "CASH",
                            })
                        }
                    />

                    {salesReturns.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2"
                        >
                            <TextField
                                label="Customer name"
                                registration={register(
                                    `salesReturns.${index}.customerName`,
                                )}
                                error={
                                    errors.salesReturns?.[index]?.customerName?.message
                                }
                            />

                            <TextField
                                label="Original invoice number"
                                registration={register(
                                    `salesReturns.${index}.originalInvoiceNumber`,
                                )}
                                error={
                                    errors.salesReturns?.[index]?.originalInvoiceNumber?.message
                                }
                            />

                            <NumberField
                                label="Amount (AED)"
                                registration={register(
                                    `salesReturns.${index}.amount`,
                                    { valueAsNumber: true },
                                )}
                                error={
                                    errors.salesReturns?.[index]?.amount?.message
                                }
                            />

                            <div>
                                <label className="mb-1.5 block text-xs font-medium text-gray-600">
                                    Return type
                                </label>
                                <select
                                    {...register(
                                        `salesReturns.${index}.type`,
                                    )}
                                    className="h-11 w-full rounded-lg border border-gray-200 bg-white px-3 text-sm outline-none focus:border-[#637d70]"
                                >
                                    <option value="CASH">Cash</option>
                                    <option value="CREDIT">Credit</option>
                                </select>
                                <button
                                    type="button"
                                    onClick={() => salesReturns.remove(index)}
                                    className="mt-2 inline-flex items-center gap-1 text-xs text-red-500"
                                >
                                    <Trash2 size={13} />
                                    Remove entry
                                </button>
                            </div>
                        </div>
                    ))}

                    {salesReturns.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No sales returns added.
                        </p>
                    )}
                </section>

                {/* Commissions */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Sales commissions"
                        description="Enter commission descriptions and amounts."
                        onAdd={() =>
                            commissions.append({
                                description: "",
                                amount: 0,
                            })
                        }
                    />

                    {commissions.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2"
                        >
                            <TextField
                                label="Description / party"
                                registration={register(
                                    `salesCommissions.${index}.description`,
                                )}
                                error={
                                    errors.salesCommissions?.[index]?.description?.message
                                }
                            />

                            <div className="flex items-end gap-2">
                                <div className="flex-1">
                                    <NumberField
                                        label="Amount (AED)"
                                        registration={register(
                                            `salesCommissions.${index}.amount`,
                                            { valueAsNumber: true },
                                        )}
                                        error={
                                            errors.salesCommissions?.[index]?.amount?.message
                                        }
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => commissions.remove(index)}
                                    className="mb-0.5 rounded-lg p-3 text-red-500 hover:bg-red-50"
                                    aria-label="Remove commission"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {commissions.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No commissions added.
                        </p>
                    )}
                </section>

                {/* Other receipts */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Other receipts"
                        description="Record other amounts received by the branch."
                        onAdd={() =>
                            receipts.append({
                                description: "",
                                receivedFrom: "",
                                amount: 0,
                                reference: "",
                            })
                        }
                    />

                    {receipts.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2"
                        >
                            <TextField
                                label="Description"
                                registration={register(
                                    `otherReceipts.${index}.description`,
                                )}
                                error={
                                    errors.otherReceipts?.[index]?.description?.message
                                }
                            />

                            <TextField
                                label="Received from"
                                registration={register(
                                    `otherReceipts.${index}.receivedFrom`,
                                )}
                                error={
                                    errors.otherReceipts?.[index]?.receivedFrom?.message
                                }
                            />

                            <NumberField
                                label="Amount (AED)"
                                registration={register(
                                    `otherReceipts.${index}.amount`,
                                    { valueAsNumber: true },
                                )}
                                error={
                                    errors.otherReceipts?.[index]?.amount?.message
                                }
                            />

                            <div>
                                <TextField
                                    label="Reference (optional)"
                                    registration={register(
                                        `otherReceipts.${index}.reference`,
                                    )}
                                    error={
                                        errors.otherReceipts?.[index]?.reference?.message
                                    }
                                />
                                <button
                                    type="button"
                                    onClick={() => receipts.remove(index)}
                                    className="mt-2 inline-flex items-center gap-1 text-xs text-red-500"
                                >
                                    <Trash2 size={13} />
                                    Remove entry
                                </button>
                            </div>
                        </div>
                    ))}

                    {receipts.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No other receipts added.
                        </p>
                    )}
                </section>

                {/* Office expenses */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Office transfers & expenses"
                        description="Record office expenses and transfers."
                        onAdd={() =>
                            officeExpenses.append({
                                description: "",
                                paidTo: "",
                                amount: 0,
                                reference: "",
                            })
                        }
                    />

                    {officeExpenses.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2"
                        >
                            <TextField
                                label="Description"
                                registration={register(
                                    `officeExpenses.${index}.description`,
                                )}
                                error={
                                    errors.officeExpenses?.[index]?.description?.message
                                }
                            />

                            <TextField
                                label="Paid to"
                                registration={register(
                                    `officeExpenses.${index}.paidTo`,
                                )}
                                error={
                                    errors.officeExpenses?.[index]?.paidTo?.message
                                }
                            />

                            <NumberField
                                label="Amount (AED)"
                                registration={register(
                                    `officeExpenses.${index}.amount`,
                                    { valueAsNumber: true },
                                )}
                                error={
                                    errors.officeExpenses?.[index]?.amount?.message
                                }
                            />

                            <div>
                                <TextField
                                    label="Reference (optional)"
                                    registration={register(
                                        `officeExpenses.${index}.reference`,
                                    )}
                                    error={
                                        errors.officeExpenses?.[index]?.reference?.message
                                    }
                                />
                                <button
                                    type="button"
                                    onClick={() => officeExpenses.remove(index)}
                                    className="mt-2 inline-flex items-center gap-1 text-xs text-red-500"
                                >
                                    <Trash2 size={13} />
                                    Remove entry
                                </button>
                            </div>
                        </div>
                    ))}

                    {officeExpenses.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No office expenses added.
                        </p>
                    )}
                </section>

                {/* Supplier payments */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Supplier payments"
                        description="Record payments made to suppliers."
                        onAdd={() =>
                            supplierPayments.append({
                                description: "",
                                paidTo: "",
                                amount: 0,
                                reference: "",
                            })
                        }
                    />

                    {supplierPayments.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2"
                        >
                            <TextField
                                label="Description"
                                registration={register(
                                    `supplierPayments.${index}.description`,
                                )}
                                error={
                                    errors.supplierPayments?.[index]?.description?.message
                                }
                            />

                            <TextField
                                label="Paid to"
                                registration={register(
                                    `supplierPayments.${index}.paidTo`,
                                )}
                                error={
                                    errors.supplierPayments?.[index]?.paidTo?.message
                                }
                            />

                            <NumberField
                                label="Amount (AED)"
                                registration={register(
                                    `supplierPayments.${index}.amount`,
                                    { valueAsNumber: true },
                                )}
                                error={
                                    errors.supplierPayments?.[index]?.amount?.message
                                }
                            />

                            <div>
                                <TextField
                                    label="Reference (optional)"
                                    registration={register(
                                        `supplierPayments.${index}.reference`,
                                    )}
                                    error={
                                        errors.supplierPayments?.[index]?.reference?.message
                                    }
                                />
                                <button
                                    type="button"
                                    onClick={() => supplierPayments.remove(index)}
                                    className="mt-2 inline-flex items-center gap-1 text-xs text-red-500"
                                >
                                    <Trash2 size={13} />
                                    Remove entry
                                </button>
                            </div>
                        </div>
                    ))}

                    {supplierPayments.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No supplier payments added.
                        </p>
                    )}
                </section>

                {/* Cash reconciliation */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <div>
                        <h3 className="text-base font-semibold text-[#172d27]">
                            Cash reconciliation
                        </h3>
                        <p className="mt-1 text-xs text-gray-400">
                            Enter the opening cash and card/POS sales.
                        </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                        <NumberField
                            label="Opening cash (AED)"
                            registration={register("openingCash", {
                                valueAsNumber: true,
                            })}
                            error={errors.openingCash?.message}
                        />

                        <NumberField
                            label="Card / POS sales (AED)"
                            registration={register("cardPosSales", {
                                valueAsNumber: true,
                            })}
                            error={errors.cardPosSales?.message}
                        />
                    </div>
                </section>

                {/* Physical cash count */}
                <section className="space-y-5 rounded-2xl border border-gray-200 bg-white p-5 sm:p-7">
                    <SectionHeading
                        title="Physical cash count"
                        description="Enter each cash denomination and the number of notes or coins."
                        onAdd={() =>
                            cashCounts.append({
                                denomination: 0,
                                count: 0,
                            })
                        }
                    />

                    {cashCounts.fields.map((field, index) => (
                        <div
                            key={field.id}
                            className="grid grid-cols-2 items-end gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-3"
                        >
                            <NumberField
                                label="Denomination (AED)"
                                step="any"
                                registration={register(
                                    `physicalCashCount.${index}.denomination`,
                                    { valueAsNumber: true },
                                )}
                                error={
                                    errors.physicalCashCount?.[index]?.denomination?.message
                                }
                            />

                            <NumberField
                                label="Number of notes / coins"
                                step="1"
                                registration={register(
                                    `physicalCashCount.${index}.count`,
                                    { valueAsNumber: true },
                                )}
                                error={
                                    errors.physicalCashCount?.[index]?.count?.message
                                }
                            />

                            <div className="col-span-2 flex items-center justify-between sm:col-span-1">
                                <div>
                                    <p className="text-xs text-gray-400">
                                        Calculated value
                                    </p>
                                    <p className="mt-1 text-sm font-semibold text-[#172d27]">
                                        {currency.format(
                                            (Number(watch(
                                                `physicalCashCount.${index}.denomination`,
                                            )) || 0) *
                                            (Number(watch(
                                                `physicalCashCount.${index}.count`,
                                            )) || 0),
                                        )}
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => cashCounts.remove(index)}
                                    className="rounded-lg p-3 text-red-500 hover:bg-red-50"
                                    aria-label="Remove denomination"
                                >
                                    <Trash2 size={17} />
                                </button>
                            </div>
                        </div>
                    ))}

                    {cashCounts.fields.length === 0 && (
                        <p className="rounded-xl bg-gray-50 p-4 text-sm text-gray-400">
                            No cash denominations added.
                        </p>
                    )}

                    <div className="flex flex-col justify-between gap-2 rounded-xl bg-[#172d27] p-5 text-white sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs text-white/60">
                                Estimated physical cash total
                            </p>
                            <p className="mt-1 text-xl font-semibold">
                                {currency.format(estimatedCashTotal)}
                            </p>
                        </div>
                        <p className="text-xs text-white/50">
                            Calculated again securely on submission.
                        </p>
                    </div>
                </section>

                {/* Submit */}
                <div className="flex flex-col-reverse justify-between gap-4 pb-8 sm:flex-row sm:items-center">
                    <p className="max-w-md text-xs leading-5 text-gray-400">
                        Please review all entries before submitting.
                        Once submitted, your report can only be edited
                        if the accountant returns it for correction.
                    </p>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-[#172d27] px-7 text-sm font-semibold text-white transition hover:bg-[#25453a] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                        {isSubmitting ? (
                            <>
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                                Submitting...
                            </>
                        ) : (
                            <>
                                <Save size={17} />
                                {existingReport
                                    ? "Resubmit corrected report"
                                    : "Submit daily report"}
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
