
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";

import { getCurrentUser } from "@/lib/auth/current-user";
import type { UserRole } from "@/types/user";

const ROLE_HOME_PATHS: Record<UserRole, string> = {
  SHOPKEEPER: "/shopkeeper",
  ACCOUNTANT: "/accountant",
  OWNER: "/owner",
};

export default async function Home() {
  const user = await getCurrentUser();

  const destination = user
    ? ROLE_HOME_PATHS[user.role]
    : "/login";

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-[#fafaf8] text-slate-900">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -right-40 -top-40 h-[500px] w-[500px] rounded-full bg-emerald-100/40 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-40 h-[450px] w-[450px] rounded-full bg-amber-100/30 blur-3xl" />

      {/* Header */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between px-6 py-7 sm:px-10 lg:px-12">
        <Link href="/" className="text-2xl font-bold tracking-[0.2em] text-slate-900">
          MENA<span className="text-emerald-700">.</span>
        </Link>

        <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-slate-500">
          <ShieldCheck className="h-4 w-4 text-emerald-700" />
          SECURE BUSINESS MANAGEMENT
        </div>
      </header>

      {/* Main content */}
      <section className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-6 py-16 sm:px-10 lg:px-12">
        <div className="grid w-full items-center gap-16 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="max-w-2xl">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wider text-emerald-800">
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              YOUR BUSINESS. IN CONTROL.
            </div>

            <h1 className="text-5xl font-semibold leading-[1.12] tracking-tight text-slate-900 sm:text-6xl lg:text-7xl">
              Clarity for
              <br />
              every day.
              <br />
              <span className="text-emerald-800">
                Control for
                <br className="hidden sm:block" /> every decision.
              </span>
            </h1>

            <p className="mt-8 max-w-lg text-base leading-8 text-slate-500 sm:text-lg">
              One connected space to manage daily reports,
              review business performance, and stay in control
              of your operations.
            </p>

            <div className="mt-10">
              <Link
                href={destination}
                className="group inline-flex items-center gap-4 rounded-xl bg-emerald-800 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/10 transition duration-300 hover:-translate-y-1 hover:bg-emerald-900 hover:shadow-xl"
              >
                {user ? "Go to Dashboard" : "Get Started"}

                <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
              </Link>
            </div>

            <div className="mt-8 flex items-center gap-3 text-sm text-slate-400">
              <ShieldCheck className="h-4 w-4" />
              Secure access for your team
            </div>
          </div>

          {/* Visual panel */}
          <div className="relative hidden lg:block">
            <div className="relative mx-auto aspect-[4/5] max-w-md overflow-hidden rounded-[2rem] bg-[#123d32] p-10 shadow-2xl shadow-emerald-950/15">
              <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
              <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-white/10" />

              <div className="relative flex h-full flex-col justify-between">
                <div>
                  <p className="text-xs font-semibold tracking-[0.25em] text-emerald-200/70">
                    MENA BUSINESS MANAGEMENT
                  </p>

                  <div className="mt-20">
                    <p className="text-sm text-emerald-100/60">
                      Built around
                    </p>
                    <h2 className="mt-3 text-5xl font-medium leading-tight tracking-tight text-white">
                      Better
                      <br />
                      business
                      <br />
                      decisions.
                    </h2>
                  </div>
                </div>

                <div>
                  <div className="mb-6 h-px w-full bg-white/20" />
                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-xs tracking-widest text-emerald-100/60">
                        ONE PLATFORM
                      </p>
                      <p className="mt-2 text-sm font-medium text-white">
                        Every branch. One view.
                      </p>
                    </div>

                    <span className="text-4xl font-light text-emerald-200">
                      M.
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="absolute -bottom-6 -left-10 rounded-2xl border border-slate-100 bg-white px-5 py-4 shadow-xl">
              <p className="text-xs text-slate-400">
                Designed for
              </p>
              <p className="mt-1 text-sm font-semibold text-slate-800">
                Simplicity & clarity
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 mx-auto flex w-full max-w-7xl flex-col gap-2 border-t border-slate-200/80 px-6 py-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between sm:px-10 lg:px-12">
        <p>© {new Date().getFullYear()} MENA. All rights reserved.</p>
        <p>Business management, made simpler.</p>
      </footer>
    </main>
  );
}
