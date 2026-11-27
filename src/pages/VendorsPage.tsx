import { useState } from 'react';
import { Plus, Trash2, Cloud } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { InferenceBadge } from '@/components/ai/InferenceBadge';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { useAppStore } from '@/store/app.store';
import { buildVendorComparison } from '@/utils/vendor';
import { formatIDR } from '@/utils/format';
import { removeVendor, upsertVendor } from '@/services/firebase/firestore.service';
import { compareVendorsWithCloudAI } from '@/services/ai/shared-ai.service';
import type { VendorComparisonAnalysis } from '@/services/ai/ai-schemas';
import type { InferenceMetadata, VendorQuote } from '@/types';

export function VendorsPage() {
  const user = useAppStore((s) => s.user);
  const { workspace, isDemo, vendors, loading, error, reload, setLocalVendors } =
    useWorkspaceData();

  const [name, setName] = useState('');
  const [category, setCategory] = useState('Catering');
  const [packageName, setPackageName] = useState('');
  const [price, setPrice] = useState('');
  const [additionalCosts, setAdditionalCosts] = useState('0');
  const [description, setDescription] = useState('');
  const [featuresText, setFeaturesText] = useState('');
  const [notes, setNotes] = useState('');
  const [perGuestApplicable, setPerGuestApplicable] = useState(true);

  const [aiBusy, setAiBusy] = useState(false);
  const [aiMeta, setAiMeta] = useState<InferenceMetadata | null>(null);
  const [aiAnalysis, setAiAnalysis] = useState<VendorComparisonAnalysis | null>(null);

  if (loading) return <LoadingState message="Loading vendor quotations..." />;
  if (error) return <ErrorState message={error} />;

  const rows = buildVendorComparison(vendors, workspace.guestTarget);

  const handleAddVendor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const vendor: VendorQuote = {
      id: `vendor-${Date.now()}`,
      workspaceId: workspace.id,
      name: name.trim(),
      category,
      packageName: packageName.trim() || 'Standard Package',
      price: Math.max(0, Number(price) || 0),
      additionalCosts: Math.max(0, Number(additionalCosts) || 0),
      description: description.trim(),
      features: featuresText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      notes: notes.trim(),
      perGuestApplicable,
      updatedAt: new Date().toISOString(),
      updatedBy: user?.uid ?? 'demo-user',
    };

    if (isDemo) {
      setLocalVendors((prev) => [...prev, vendor]);
    } else {
      await upsertVendor(vendor);
      await reload();
    }

    setName('');
    setPackageName('');
    setPrice('');
    setAdditionalCosts('0');
    setDescription('');
    setFeaturesText('');
    setNotes('');
  };

  const handleDeleteVendor = async (id: string) => {
    if (isDemo) {
      setLocalVendors((prev) => prev.filter((v) => v.id !== id));
    } else {
      await removeVendor(workspace.id, id);
      await reload();
    }
  };

  const handleCompareWithAI = async () => {
    if (vendors.length === 0) return;
    setAiBusy(true);
    const res = await compareVendorsWithCloudAI({
      guestTarget: workspace.guestTarget,
      vendors: vendors.map((v) => ({
        name: v.name,
        category: v.category,
        packageName: v.packageName,
        price: v.price,
        additionalCosts: v.additionalCosts,
        features: v.features,
        notes: v.notes,
      })),
    });
    setAiMeta(res.metadata);
    setAiAnalysis(res.analysis);
    setAiBusy(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Vendor Comparison"
        subtitle="Compare manual quotations side by side. AI uses only the vendor details you provide."
        actions={
          <button
            type="button"
            onClick={handleCompareWithAI}
            disabled={aiBusy || vendors.length === 0}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
          >
            <Cloud className="h-4 w-4" aria-hidden="true" />
            <span>{aiBusy ? 'Comparing...' : 'Analyze Vendors with Cloud AI'}</span>
          </button>
        }
      />

      {aiMeta ? (
        <section className="space-y-3 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl font-semibold text-[#38332E]">
              Shared Cloud AI Vendor Analysis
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
              {aiAnalysis.trade_offs.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold uppercase text-[#6B6257]">Trade-offs</p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-[#38332E]">
                    {aiAnalysis.trade_offs.map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {aiAnalysis.questions_for_vendors.length > 0 ? (
                <div>
                  <p className="text-xs font-semibold uppercase text-[#6B6257]">
                    Questions to Ask Vendors
                  </p>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-xs text-[#38332E]">
                    {aiAnalysis.questions_for_vendors.map((q, i) => (
                      <li key={i}>{q}</li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          ) : (
            <ErrorState message={aiMeta.errorMessage ?? 'Vendor AI analysis failed.'} />
          )}
        </section>
      ) : null}

      <section className="overflow-x-auto rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
        <h2 className="font-serif text-xl font-semibold text-[#38332E]">
          Comparison Table (Target: {workspace.guestTarget} guests)
        </h2>
        {rows.length === 0 ? (
          <EmptyState
            className="mt-4"
            title="No vendor quotations yet"
            description="Add at least two vendor packages below to compare total cost and price per guest."
          />
        ) : (
          <table className="mt-4 w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#E9E1D5] text-xs uppercase text-[#6B6257]">
                <th className="py-2.5 pr-4">Vendor & Package</th>
                <th className="py-2.5 pr-4">Category</th>
                <th className="py-2.5 pr-4">Base + Extra</th>
                <th className="py-2.5 pr-4">Total Cost</th>
                <th className="py-2.5 pr-4">Per Guest</th>
                <th className="py-2.5 pr-4">Features</th>
                <th className="py-2.5 text-right">Remove</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E9E1D5]">
              {rows.map((v) => (
                <tr key={v.id}>
                  <td className="py-3 pr-4">
                    <div className="font-semibold text-[#38332E]">{v.name}</div>
                    <div className="text-xs text-[#6B6257]">{v.packageName}</div>
                    {v.isLowestTotal ? (
                      <span className="mt-1 inline-block rounded border border-[#66866C]/50 bg-[#66866C]/10 px-2 py-0.5 text-[11px] font-semibold text-[#46664C]">
                        Lowest Total
                      </span>
                    ) : null}
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#38332E]">{v.category}</td>
                  <td className="py-3 pr-4 text-xs text-[#6B6257]">
                    {formatIDR(v.price)} + {formatIDR(v.additionalCosts)}
                  </td>
                  <td className="py-3 pr-4 font-semibold text-[#38332E]">
                    {formatIDR(v.totalCost)}
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#38332E]">
                    {v.pricePerGuest !== null ? formatIDR(v.pricePerGuest) : 'N/A'}
                  </td>
                  <td className="py-3 pr-4 text-xs text-[#6B6257]">
                    {v.features.length > 0 ? v.features.join(', ') : v.description || '-'}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Delete ${v.name}`}
                      onClick={() => handleDeleteVendor(v.id)}
                      className="inline-flex items-center rounded border border-[#E9E1D5] p-1.5 text-[#9B433D]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
        <h2 className="font-serif text-xl font-semibold text-[#38332E]">Add Vendor Quotation</h2>
        <form onSubmit={handleAddVendor} className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="v-name" className="block text-xs font-semibold text-[#6B6257]">
              Vendor Name
            </label>
            <input
              id="v-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Vendor Catering A"
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div>
            <label htmlFor="v-cat" className="block text-xs font-semibold text-[#6B6257]">
              Category
            </label>
            <select
              id="v-cat"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            >
              <option>Catering</option>
              <option>Venue</option>
              <option>Decoration</option>
              <option>Photography</option>
              <option>Attire and Makeup</option>
              <option>Entertainment</option>
              <option>Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="v-pkg" className="block text-xs font-semibold text-[#6B6257]">
              Package Name
            </label>
            <input
              id="v-pkg"
              type="text"
              value={packageName}
              onChange={(e) => setPackageName(e.target.value)}
              placeholder="e.g., Ivory Buffet 350"
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label htmlFor="v-price" className="block text-xs font-semibold text-[#6B6257]">
                Package Price (IDR)
              </label>
              <input
                id="v-price"
                type="number"
                min="0"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
            </div>
            <div>
              <label htmlFor="v-extra" className="block text-xs font-semibold text-[#6B6257]">
                Additional Costs (IDR)
              </label>
              <input
                id="v-extra"
                type="number"
                min="0"
                value={additionalCosts}
                onChange={(e) => setAdditionalCosts(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
            </div>
          </div>
          <div>
            <label htmlFor="v-features" className="block text-xs font-semibold text-[#6B6257]">
              Features (comma-separated)
            </label>
            <input
              id="v-features"
              type="text"
              value={featuresText}
              onChange={(e) => setFeaturesText(e.target.value)}
              placeholder="350 portions, 3 live stalls, waitstaff"
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div>
            <label htmlFor="v-notes" className="block text-xs font-semibold text-[#6B6257]">
              Notes
            </label>
            <input
              id="v-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Optional terms or tasting notes"
              className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="v-per-guest"
              type="checkbox"
              checked={perGuestApplicable}
              onChange={(e) => setPerGuestApplicable(e.target.checked)}
            />
            <label htmlFor="v-per-guest" className="text-xs text-[#38332E]">
              Calculate price per guest ({workspace.guestTarget} guests)
            </label>
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#493E33] px-5 py-2.5 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Vendor Quotation</span>
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}
