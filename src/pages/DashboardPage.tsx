import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarHeart, Wallet, CheckSquare, Lock, Scale, RotateCcw } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { InferenceBadge } from '@/components/ai/InferenceBadge';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { useAppStore } from '@/store/app.store';
import { calculateBudgetSummary } from '@/utils/budget';
import { daysUntil, formatDateShort, formatIDR } from '@/utils/format';
import { runHybridPreferOnDevicePrompt } from '@/services/ai/hybrid-ai.service';
import type { InferenceMetadata } from '@/types';

export function DashboardPage() {
  const user = useAppStore((s) => s.user);
  const {
    workspace,
    isDemo,
    categories,
    tasks,
    activities,
    loading,
    error,
    resetDemoData,
  } = useWorkspaceData();

  const [aiSuggestion, setAiSuggestion] = useState<InferenceMetadata | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  if (loading) {
    return <LoadingState message="Loading wedding dashboard..." />;
  }

  if (error) {
    return <ErrorState message={error} />;
  }

  const budget = calculateBudgetSummary(workspace.totalBudget, categories);
  const completedTasks = tasks.filter((t) => t.status === 'completed').length;
  const progressPct = tasks.length > 0 ? Math.round((completedTasks / tasks.length) * 100) : 0;
  const countdownDays = daysUntil(workspace.weddingDate);
  const upcomingTasks = tasks.filter((t) => t.status !== 'completed').slice(0, 4);

  const handleGenerateSuggestions = async () => {
    setAiLoading(true);
    const prompt = `Provide 3 concise, practical next planning priorities for a wedding on ${workspace.weddingDate} with ${workspace.guestTarget} guests, total budget ${formatIDR(workspace.totalBudget)}, and ${completedTasks}/${tasks.length} tasks completed.`;
    const res = await runHybridPreferOnDevicePrompt(prompt);
    setAiSuggestion(res);
    setAiLoading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Welcome, ${user?.displayName || 'Couple'}`}
        subtitle={`${workspace.title} · Target date ${formatDateShort(workspace.weddingDate)}`}
        badge={
          isDemo ? (
            <span className="inline-flex items-center gap-2 rounded-md border border-[#B89A63]/60 bg-[#E8DCC8]/60 px-2.5 py-1 text-xs font-semibold text-[#38332E]">
              Sample Demo Data (No live workspace connected)
            </span>
          ) : undefined
        }
        actions={
          isDemo ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={resetDemoData}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#38332E] hover:bg-[#F8F5EF]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Demo Data</span>
              </button>
              <Link
                to="/onboarding"
                className="inline-flex min-h-[44px] items-center rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
              >
                Create Real Workspace
              </Link>
            </div>
          ) : undefined
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Wedding Countdown"
          value={countdownDays !== null ? `${Math.max(0, countdownDays)} days` : '-'}
          helper={`Date: ${formatDateShort(workspace.weddingDate)}`}
          icon={<CalendarHeart className="h-4 w-4" />}
        />
        <StatCard
          label="Planning Progress"
          value={`${progressPct}%`}
          helper={`${completedTasks} of ${tasks.length} tasks completed`}
          icon={<CheckSquare className="h-4 w-4" />}
        />
        <StatCard
          label="Total Budget"
          value={formatIDR(budget.totalBudget)}
          helper={`Allocated: ${formatIDR(budget.totalAllocated)}`}
          icon={<Wallet className="h-4 w-4" />}
        />
        <StatCard
          label="Budget Remaining"
          value={formatIDR(budget.remainingFromBudget)}
          helper={`Spent ${budget.utilizationPercentage}% of total`}
          tone={budget.isOverBudget ? 'error' : 'success'}
          icon={<Wallet className="h-4 w-4" />}
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="space-y-4 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">Upcoming Tasks</h2>
            <Link to="/tasks" className="text-xs font-semibold text-[#493E33] underline">
              View all tasks
            </Link>
          </div>
          {upcomingTasks.length === 0 ? (
            <p className="text-sm text-[#6B6257]">All tasks are completed.</p>
          ) : (
            <ul className="divide-y divide-[#E9E1D5]">
              {upcomingTasks.map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                  <div>
                    <p className="text-sm font-medium text-[#38332E]">{task.title}</p>
                    <p className="text-xs text-[#6B6257]">
                      Due {formatDateShort(task.dueDate)}
                      {task.assignedName ? ` · Assigned to ${task.assignedName}` : ''}
                    </p>
                  </div>
                  <span className="rounded-md border border-[#E9E1D5] bg-[#F8F5EF] px-2 py-1 text-[11px] font-semibold uppercase text-[#493E33]">
                    {task.priority}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="space-y-4 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5 lg:col-span-5">
          <h2 className="font-serif text-2xl font-semibold text-[#38332E]">Quick Actions</h2>
          <div className="grid gap-2.5">
            <Link
              to="/private"
              className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] px-4 py-3 text-sm font-medium text-[#38332E] hover:bg-[#E8DCC8]/50"
            >
              <Lock className="h-4 w-4 text-[#46664C]" aria-hidden="true" />
              <span>Open My Private Space (On-Device AI)</span>
            </Link>
            <Link
              to="/budget"
              className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] px-4 py-3 text-sm font-medium text-[#38332E] hover:bg-[#E8DCC8]/50"
            >
              <Wallet className="h-4 w-4 text-[#493E33]" aria-hidden="true" />
              <span>Review IDR Budget Categories</span>
            </Link>
            <Link
              to="/vendors"
              className="flex min-h-[44px] items-center gap-3 rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] px-4 py-3 text-sm font-medium text-[#38332E] hover:bg-[#E8DCC8]/50"
            >
              <Scale className="h-4 w-4 text-[#493E33]" aria-hidden="true" />
              <span>Compare Vendor Quotations</span>
            </Link>
          </div>
        </section>
      </div>

      <section className="space-y-4 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
              WedMate Planning Suggestions
            </h2>
            <p className="text-xs text-[#6B6257]">
              Uses non-sensitive shared overview with PREFER_ON_DEVICE and discloses the actual
              inference source.
            </p>
          </div>
          <button
            type="button"
            onClick={handleGenerateSuggestions}
            disabled={aiLoading}
            className="min-h-[44px] rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
          >
            {aiLoading ? 'Generating...' : 'Get Next Priorities'}
          </button>
        </div>

        {aiSuggestion ? (
          <div className="space-y-3">
            <InferenceBadge
              source={aiSuggestion.inferenceSource}
              requestedMode={aiSuggestion.requestedMode}
              durationMs={aiSuggestion.durationMs}
            />
            {aiSuggestion.success ? (
              <div className="whitespace-pre-wrap rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-4 text-sm leading-relaxed text-[#38332E]">
                {aiSuggestion.answer}
              </div>
            ) : (
              <ErrorState message={aiSuggestion.errorMessage ?? 'Unable to generate suggestions.'} />
            )}
          </div>
        ) : null}
      </section>

      {activities.length > 0 ? (
        <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
          <h2 className="font-serif text-2xl font-semibold text-[#38332E]">Recent Activities</h2>
          <ul className="mt-3 divide-y divide-[#E9E1D5]">
            {activities.slice(0, 5).map((act) => (
              <li key={act.id} className="py-2.5 text-sm">
                <span className="font-semibold text-[#38332E]">{act.actorName}</span>{' '}
                <span className="text-[#6B6257]">{act.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
