import { useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import { Plus, Trash2, Cloud } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { StatCard } from '@/components/common/StatCard';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { InferenceBadge } from '@/components/ai/InferenceBadge';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { useAppStore } from '@/store/app.store';
import { calculateBudgetSummary } from '@/utils/budget';
import { formatIDR } from '@/utils/format';
import {
  removeBudgetCategory,
  upsertBudgetCategory,
} from '@/services/firebase/firestore.service';
import { enqueueSharedMutation, countPendingMutations } from '@/services/sync/sync.service';
import { analyzeSharedBudgetWithCloudAI } from '@/services/ai/shared-ai.service';
import type { SharedBudgetAnalysis } from '@/services/ai/ai-schemas';
import type { BudgetCategory, InferenceMetadata } from '@/types';

export function BudgetPage() {
  const user = useAppStore((s) => s.user);
  const isOnline = useAppStore((s) => s.isOnline);
  const setPendingSyncCount = useAppStore((s) => s.setPendingSyncCount);
  const { workspace, isDemo, categories, loading, error, reload, setLocalCategories } =
    useWorkspaceData();

  const [catName, setCatName] = useState('');
  const [allocated, setAllocated] = useState('');
  const [spent, setSpent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  const [aiBusy, setAiBusy] = useState(false);
  const [aiMeta, setAiMeta] = useState<InferenceMetadata | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<SharedBudgetAnalysis | null>(null);

  if (loading) return <LoadingState message="Loading wedding budget..." />;
  if (error) return <ErrorState message={error} />;

  const summary = calculateBudgetSummary(workspace.totalBudget, categories);

  const handleSaveCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;

    const item: BudgetCategory = {
      id: editingId ?? `cat-${Date.now()}`,
      workspaceId: workspace.id,
      name: catName.trim(),
      allocated: Math.max(0, Number(allocated) || 0),
      spent: Math.max(0, Number(spent) || 0),
      updatedAt: new Date().toISOString(),
      updatedBy: user?.uid ?? 'demo-user',
    };

    if (isDemo) {
      setLocalCategories((prev) =>
        editingId ? prev.map((c) => (c.id === editingId ? item : c)) : [...prev, item]
      );
    } else if (!isOnline) {
      await enqueueSharedMutation({
        workspaceId: workspace.id,
        collection: 'budget_categories',
        operation: 'set',
        docId: item.id,
        payload: item as unknown as Record<string, unknown>,
        clientTimestamp: item.updatedAt,
      });
      setPendingSyncCount(await countPendingMutations());
      setLocalCategories((prev) =>
        editingId ? prev.map((c) => (c.id === editingId ? item : c)) : [...prev, item]
      );
    } else {
      await upsertBudgetCategory(item);
      await reload();
    }

    setEditingId(null);
    setCatName('');
    setAllocated('');
    setSpent('');
  };

  const handleDeleteCategory = async (id: string) => {
    if (isDemo) {
      setLocalCategories((prev) => prev.filter((c) => c.id !== id));
    } else if (!isOnline) {
      await enqueueSharedMutation({
        workspaceId: workspace.id,
        collection: 'budget_categories',
        operation: 'delete',
        docId: id,
        payload: {},
        clientTimestamp: new Date().toISOString(),
      });
      setPendingSyncCount(await countPendingMutations());
      setLocalCategories((prev) => prev.filter((c) => c.id !== id));
    } else {
      await removeBudgetCategory(workspace.id, id);
      await reload();
    }
  };

  const handleAnalyzeBudget = async () => {
    setAiBusy(true);
    const res = await analyzeSharedBudgetWithCloudAI({
      totalBudget: summary.totalBudget,
      totalAllocated: summary.totalAllocated,
      totalSpent: summary.totalSpent,
      guestTarget: workspace.guestTarget,
      categories: categories.map((c) => ({
        name: c.name,
        allocated: c.allocated,
        spent: c.spent,
      })),
    });
    setAiMeta(res.metadata);
    setAiAnalysis(res.analysis);
    setAiBusy(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Wedding Budget"
        subtitle="Deterministic IDR budget tracking. Totals and percentages are computed in application code."
        actions={
          <button
            type="button"
            onClick={handleAnalyzeBudget}
            disabled={aiBusy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
          >
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>{aiBusy ? 'Analyzing...' : 'Analyze Budget with Cloud AI'}</span>
          </button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total Budget" value={formatIDR(summary.totalBudget)} />
        <StatCard
          label="Allocated"
          value={formatIDR(summary.totalAllocated)}
          helper={`${summary.allocationPercentage}% of total budget`}
        />
        <StatCard
          label="Actual Spending"
          value={formatIDR(summary.totalSpent)}
          helper={`${summary.utilizationPercentage}% utilized`}
          tone={summary.isOverBudget ? 'error' : 'default'}
        />
        <StatCard
          label="Remaining Balance"
          value={formatIDR(summary.remainingFromBudget)}
          helper={`Unallocated: ${formatIDR(summary.unallocatedBudget)}`}
          tone={summary.isOverBudget ? 'error' : 'success'}
        />
      </div>

      {aiMeta ? (
        <section className="space-y-3 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#38332E]">
              Shared Cloud AI Budget Advisory
            </h2>
            <InferenceBadge
              source={aiMeta.inferenceSource}
              requestedMode={aiMeta.requestedMode}
              durationMs={aiMeta.durationMs}
            />
          </div>
          {aiMeta.success && aiAnalysis ? (
            <div className="space-y-3 text-sm text-[#38332E]">
              <p>{aiAnalysis.summary}</p>
              {aiAnalysis.recommendations.length > 0 ? (
                <ul className="list-disc space-y-1 pl-5 text-xs text-[#6B6257]">
                  {aiAnalysis.recommendations.map((r, i) => (
                    <li key={i}>
                      <strong className="text-[#38332E]">{r.category}:</strong> {r.action}
                    </li>
                  ))}
                </ul>
              ) : null}
              <p className="text-[11px] text-[#6B6257]">
                Advisory only. Deterministic totals above remain authoritative.
              </p>
            </div>
          ) : (
            <ErrorState message={aiMeta.errorMessage ?? 'Cloud AI analysis failed.'} />
          )}
        </section>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5 lg:col-span-7">
          <h2 className="font-serif text-xl font-semibold text-[#38332E]">
            Allocated vs Actual Spending by Category
          </h2>
          {categories.length === 0 ? (
            <EmptyState
              className="mt-4"
              title="No budget categories yet"
              description="Add your first wedding budget category to track allocations and expenses."
            />
          ) : (
            <div className="mt-4 h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={categories}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E9E1D5" />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#38332E' }} />
                  <YAxis
                    tick={{ fontSize: 11, fill: '#6B6257' }}
                    tickFormatter={(v: number) => `${Math.round(v / 1_000_000)}M`}
                  />
                  <Tooltip formatter={(value: number) => formatIDR(value)} />
                  <Bar dataKey="allocated" name="Allocated" fill="#B89A63" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="spent" name="Spent" fill="#493E33" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5 lg:col-span-5">
          <h2 className="font-serif text-xl font-semibold text-[#38332E]">
            {editingId ? 'Edit Category' : 'Add Category or Expense'}
          </h2>
          <form onSubmit={handleSaveCategory} className="mt-4 space-y-3">
            <div>
              <label htmlFor="cat-name" className="block text-xs font-semibold text-[#6B6257]">
                Category Name
              </label>
              <input
                id="cat-name"
                type="text"
                value={catName}
                onChange={(e) => setCatName(e.target.value)}
                placeholder="e.g., Catering"
                className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
            </div>
            <div>
              <label htmlFor="cat-alloc" className="block text-xs font-semibold text-[#6B6257]">
                Allocated Amount (IDR)
              </label>
              <input
                id="cat-alloc"
                type="number"
                min="0"
                value={allocated}
                onChange={(e) => setAllocated(e.target.value)}
                placeholder="0"
                className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
            </div>
            <div>
              <label htmlFor="cat-spent" className="block text-xs font-semibold text-[#6B6257]">
                Actual Spending (IDR)
              </label>
              <input
                id="cat-spent"
                type="number"
                min="0"
                value={spent}
                onChange={(e) => setSpent(e.target.value)}
                placeholder="0"
                className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{editingId ? 'Save Category' : 'Add Category'}</span>
              </button>
              {editingId ? (
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setCatName('');
                    setAllocated('');
                    setSpent('');
                  }}
                  className="min-h-[44px] rounded-lg border border-[#E9E1D5] px-4 py-2 text-xs font-semibold text-[#38332E]"
                >
                  Cancel
                </button>
              ) : null}
            </div>
          </form>
        </section>
      </div>

      <section className="overflow-x-auto rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
        <h2 className="font-serif text-xl font-semibold text-[#38332E]">Budget Categories</h2>
        <table className="mt-4 w-full min-w-[560px] text-left text-sm">
          <thead>
            <tr className="border-b border-[#E9E1D5] text-xs uppercase text-[#6B6257]">
              <th className="py-2.5 pr-4">Category</th>
              <th className="py-2.5 pr-4">Allocated</th>
              <th className="py-2.5 pr-4">Spent</th>
              <th className="py-2.5 pr-4">Remaining</th>
              <th className="py-2.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9E1D5]">
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td className="py-3 pr-4 font-medium text-[#38332E]">{cat.name}</td>
                <td className="py-3 pr-4 text-[#38332E]">{formatIDR(cat.allocated)}</td>
                <td className="py-3 pr-4 text-[#38332E]">{formatIDR(cat.spent)}</td>
                <td className="py-3 pr-4 text-[#6B6257]">
                  {formatIDR(cat.allocated - cat.spent)}
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(cat.id);
                      setCatName(cat.name);
                      setAllocated(String(cat.allocated));
                      setSpent(String(cat.spent));
                    }}
                    className="mr-2 rounded border border-[#E9E1D5] px-2.5 py-1 text-xs font-medium text-[#38332E]"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${cat.name}`}
                    onClick={() => handleDeleteCategory(cat.id)}
                    className="inline-flex items-center rounded border border-[#E9E1D5] p-1.5 text-[#9B433D]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
