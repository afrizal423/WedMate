import { Link } from 'react-router-dom';
import { Lock, Users, Cpu, Cloud, Wallet, Scale, CheckSquare } from 'lucide-react';

export function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F8F5EF] text-[#38332E]">
      <header className="border-b border-[#E9E1D5] bg-[#FFFDF9]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#493E33] font-serif text-base font-semibold text-[#FFFDF9]">
              W
            </span>
            <span className="font-serif text-2xl font-semibold text-[#38332E]">WedMate</span>
          </Link>

          <nav aria-label="Landing navigation" className="flex items-center gap-3">
            <Link
              to="/login"
              className="inline-flex min-h-[44px] items-center rounded-lg px-3.5 py-2 text-sm font-medium text-[#38332E] hover:bg-[#F8F5EF]"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="inline-flex min-h-[44px] items-center rounded-lg bg-[#493E33] px-4 py-2 text-sm font-medium text-[#FFFDF9] hover:bg-[#38332E]"
            >
              Start Planning
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:items-center lg:py-20">
          <div className="space-y-6 lg:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-widest text-[#6B6257]">
              Two Hearts. One Plan.
            </p>
            <h1 className="font-serif text-4xl font-semibold leading-tight tracking-tight text-[#38332E] sm:text-5xl lg:text-6xl">
              Your Wedding, Beautifully Planned.
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-[#6B6257] sm:text-lg">
              One thoughtful space for two people to plan their wedding, manage their budget, and
              make decisions together, powered by private and collaborative AI.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to="/register"
                className="inline-flex min-h-[48px] items-center rounded-lg bg-[#493E33] px-6 py-3 text-sm font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
              >
                Start Planning
              </Link>
              <a
                href="#architecture"
                className="inline-flex min-h-[48px] items-center rounded-lg border border-[#B89A63] bg-[#FFFDF9] px-6 py-3 text-sm font-semibold text-[#38332E] hover:bg-[#E8DCC8]/40"
              >
                Discover WedMate
              </a>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-[#E9E1D5] bg-[#FFFDF9] p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6B6257]">
                Privacy Architecture
              </p>
              <div className="mt-4 space-y-4">
                <div className="rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-4">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#38332E]">
                    <Lock className="h-4 w-4 text-[#46664C]" aria-hidden="true" />
                    <span>Private Space (On-Device Only)</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B6257]">
                    Personal notes and preferences stay in local IndexedDB. Processed via
                    ONLY_ON_DEVICE with zero silent cloud fallback.
                  </p>
                </div>

                <div className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-4">
                  <div className="flex items-center gap-2.5 text-sm font-semibold text-[#38332E]">
                    <Users className="h-4 w-4 text-[#493E33]" aria-hidden="true" />
                    <span>Shared Couple Workspace</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#6B6257]">
                    Approved budgets, vendor quotes, and tasks sync in Cloud Firestore for both
                    partners, analyzed via ONLY_IN_CLOUD.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section
          id="architecture"
          className="border-y border-[#E9E1D5] bg-[#FFFDF9] py-14 sm:py-16"
        >
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="max-w-2xl space-y-2">
              <h2 className="font-serif text-3xl font-semibold text-[#38332E]">
                Private AI meets shared couple planning
              </h2>
              <p className="text-sm leading-relaxed text-[#6B6257] sm:text-base">
                Keep personal thoughts separate until you choose to share a summary with your
                partner.
              </p>
            </div>

            <div className="mt-8 grid gap-6 md:grid-cols-2">
              <article className="rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-6">
                <div className="flex items-center gap-2.5">
                  <Cpu className="h-5 w-5 text-[#46664C]" aria-hidden="true" />
                  <h3 className="font-serif text-2xl font-semibold text-[#38332E]">
                    My Private Space
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#6B6257]">
                  Draft personal priorities, budget comfort levels, and ideas offline. Summarize
                  your notes on-device with Gemini Nano, then approve only what you want to share.
                </p>
              </article>

              <article className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
                <div className="flex items-center gap-2.5">
                  <Cloud className="h-5 w-5 text-[#493E33]" aria-hidden="true" />
                  <h3 className="font-serif text-2xl font-semibold text-[#38332E]">
                    Our Wedding Workspace
                  </h3>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[#6B6257]">
                  Invite your partner with a single workspace code. Track Indonesian Rupiah budgets,
                  compare vendor packages side by side, and review cloud AI recommendations together.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-serif text-3xl font-semibold text-[#38332E]">
            Built for real wedding decisions
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            <div className="space-y-2 border-t border-[#B89A63] pt-4">
              <Wallet className="h-5 w-5 text-[#493E33]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#38332E]">
                Deterministic Budget Control
              </h3>
              <p className="text-sm text-[#6B6257]">
                Track allocated vs actual spending in IDR with exact application math and clear
                utilization alerts.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#B89A63] pt-4">
              <Scale className="h-5 w-5 text-[#493E33]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#38332E]">
                Side-by-Side Vendor Comparison
              </h3>
              <p className="text-sm text-[#6B6257]">
                Compare packages, additional fees, and cost per guest from your own quotations
                without invented ratings.
              </p>
            </div>

            <div className="space-y-2 border-t border-[#B89A63] pt-4">
              <CheckSquare className="h-5 w-5 text-[#493E33]" aria-hidden="true" />
              <h3 className="font-serif text-xl font-semibold text-[#38332E]">
                Shared Tasks & Offline Resilience
              </h3>
              <p className="text-sm text-[#6B6257]">
                Assign tasks between partners, keep private notes accessible offline, and sync
                changes when reconnected.
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E9E1D5] bg-[#FFFDF9] py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 text-xs text-[#6B6257] sm:flex-row sm:items-center sm:px-6">
          <p>WedMate. Two Hearts. One Plan.</p>
          <div className="flex items-center gap-4">
            <Link to="/login" className="hover:text-[#38332E]">
              Sign In
            </Link>
            <Link to="/register" className="hover:text-[#38332E]">
              Create Account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
