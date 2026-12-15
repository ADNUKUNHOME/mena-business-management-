
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
    ArrowRight,
    Eye,
    EyeOff,
    LoaderCircle,
    LockKeyhole,
    Mail,
} from "lucide-react";

import {
    loginSchema,
    type LoginInput,
} from "@/lib/validations/auth";

type LoginResponse = {
    success: boolean;
    message: string;
    user?: {
        id: string;
        name: string;
        role: "SHOPKEEPER" | "ACCOUNTANT" | "OWNER";
        branchId: string | null;
    };
};

const ROLE_HOME_PATHS = {
    SHOPKEEPER: "/shopkeeper",
    ACCOUNTANT: "/accountant",
    OWNER: "/owner",
} as const;

export default function LoginPage() {
    const router = useRouter();

    const [showPassword, setShowPassword] = useState(false);
    const [serverError, setServerError] = useState("");

    const {
        register,
        handleSubmit,
        formState: { errors, isSubmitting },
    } = useForm<LoginInput>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    async function onSubmit(values: LoginInput) {
        setServerError("");

        try {
            const response = await fetch("/api/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(values),
            });

            const data = (await response.json()) as LoginResponse;

            if (!response.ok || !data.success || !data.user) {
                setServerError(
                    data.message || "Unable to sign in. Please try again.",
                );
                return;
            }

            router.replace(ROLE_HOME_PATHS[data.user.role]);
            router.refresh();
        } catch {
            setServerError(
                "Something went wrong. Please check your connection and try again.",
            );
        }
    }

    return (
        <main className="min-h-screen bg-[#f5f5f2] p-4 sm:p-6 lg:p-8">
            <div className="mx-auto grid min-h-[calc(100vh-2rem)] max-w-7xl overflow-hidden rounded-3xl bg-white shadow-sm sm:min-h-[calc(100vh-3rem)] lg:grid-cols-2">
                {/* Brand panel */}
                <section className="relative hidden flex-col justify-between overflow-hidden bg-[#172d27] p-12 text-white lg:flex xl:p-16">
                    <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10" />
                    <div className="absolute -bottom-40 -left-32 h-[30rem] w-[30rem] rounded-full border border-white/10" />

                    <div className="relative z-10">
                        <p className="text-2xl font-semibold tracking-[0.2em]">
                            MENA<span className="text-[#c7ad7a]">.</span>
                        </p>
                        <p className="mt-2 text-xs font-medium uppercase tracking-[0.25em] text-white/50">
                            Business management
                        </p>
                    </div>

                    <div className="relative z-10 max-w-lg">
                        <div className="mb-7 h-px w-16 bg-[#c7ad7a]" />

                        <h1 className="text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl">
                            One business.
                            <br />
                            Five branches.
                            <br />
                            <span className="text-[#c7ad7a]">
                                One clear picture.
                            </span>
                        </h1>

                        <p className="mt-6 max-w-md text-base leading-7 text-white/65">
                            Your daily business reporting workspace.
                            Submit, review and consolidate branch reports
                            in one place.
                        </p>
                    </div>

                    <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-6 text-xs text-white/45">
                        <span>MENA Business Management</span>
                        <span>UAE · AED</span>
                    </div>
                </section>

                {/* Login form */}
                <section className="flex items-center justify-center px-5 py-14 sm:px-12 lg:px-14 xl:px-20">
                    <div className="w-full max-w-md">
                        <div className="mb-12 lg:hidden">
                            <p className="text-2xl font-semibold tracking-[0.2em] text-[#172d27]">
                                MENA<span className="text-[#a88b55]">.</span>
                            </p>
                            <p className="mt-2 text-xs font-medium uppercase tracking-[0.2em] text-gray-400">
                                Business management
                            </p>
                        </div>

                        <div className="mb-10">
                            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#9a8050]">
                                Welcome back
                            </p>

                            <h2 className="text-3xl font-semibold tracking-tight text-[#172d27] sm:text-4xl">
                                Sign in to your account
                            </h2>

                            <p className="mt-3 text-sm leading-6 text-gray-500">
                                Enter your assigned credentials to access
                                your workspace.
                            </p>
                        </div>

                        <form
                            onSubmit={handleSubmit(onSubmit)}
                            className="space-y-6"
                        >
                            <div>
                                <label
                                    htmlFor="email"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Email address
                                </label>

                                <div className="relative">
                                    <Mail
                                        size={18}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="username"
                                        placeholder="name@company.com"
                                        {...register("email")}
                                        className="h-13 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-4 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#637d70] focus:ring-4 focus:ring-[#637d70]/10"
                                    />
                                </div>

                                {errors.email && (
                                    <p className="mt-2 text-xs text-red-600">
                                        {errors.email.message}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label
                                    htmlFor="password"
                                    className="mb-2 block text-sm font-medium text-gray-700"
                                >
                                    Password
                                </label>

                                <div className="relative">
                                    <LockKeyhole
                                        size={18}
                                        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
                                    />

                                    <input
                                        id="password"
                                        type={showPassword ? "text" : "password"}
                                        autoComplete="current-password"
                                        placeholder="Enter your password"
                                        {...register("password")}
                                        className="h-13 w-full rounded-xl border border-gray-200 bg-white pl-11 pr-12 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#637d70] focus:ring-4 focus:ring-[#637d70]/10"
                                    />

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setShowPassword((current) => !current)
                                        }
                                        aria-label={
                                            showPassword
                                                ? "Hide password"
                                                : "Show password"
                                        }
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 transition hover:text-gray-700"
                                    >
                                        {showPassword ? (
                                            <EyeOff size={18} />
                                        ) : (
                                            <Eye size={18} />
                                        )}
                                    </button>
                                </div>

                                {errors.password && (
                                    <p className="mt-2 text-xs text-red-600">
                                        {errors.password.message}
                                    </p>
                                )}
                            </div>

                            {serverError && (
                                <div
                                    role="alert"
                                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                                >
                                    {serverError}
                                </div>
                            )}

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="flex h-13 w-full items-center justify-center gap-2 rounded-xl bg-[#172d27] px-5 text-sm font-semibold text-white transition hover:bg-[#25453a] focus:outline-none focus:ring-4 focus:ring-[#172d27]/15 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {isSubmitting ? (
                                    <>
                                        <LoaderCircle
                                            size={18}
                                            className="animate-spin"
                                        />
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign in
                                        <ArrowRight size={18} />
                                    </>
                                )}
                            </button>
                        </form>

                        <p className="mt-10 text-center text-xs leading-6 text-gray-400">
                            Access is provided by your business administrator.
                            <br />
                            Contact them if you need assistance signing in.
                        </p>
                    </div>
                </section>
            </div>
        </main>
    );
}
