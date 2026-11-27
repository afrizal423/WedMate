import { useState } from 'react';
import { Users, Copy, Check } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { LoadingState } from '@/components/common/LoadingState';
import { ErrorState } from '@/components/common/ErrorState';
import { EmptyState } from '@/components/common/EmptyState';
import { useWorkspaceData } from '@/hooks/useWorkspaceData';
import { useAppStore } from '@/store/app.store';
import { updateWorkspaceDetails } from '@/services/firebase/firestore.service';
import { formatDateShort, formatIDR } from '@/utils/format';

export function SharedWorkspacePage() {
  const { workspace, isDemo, members, decisions, activities, loading, error, reload, setLocalWorkspace } =
    useWorkspaceData();
  const setGlobalWorkspace = useAppStore((s) => s.setWorkspace);

  const [title, setTitle] = useState(workspace.title);
  const [weddingDate, setWeddingDate] = useState(workspace.weddingDate);
  const [totalBudget, setTotalBudget] = useState(String(workspace.totalBudget));
  const [guestTarget, setGuestTarget] = useState(String(workspace.guestTarget));
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);

  if (loading) return <LoadingState message="Loading shared workspace..." />;
  if (error) return <ErrorState message={error} />;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveMessage(null);
    const updates = {
      title: title.trim() || workspace.title,
      weddingDate,
      totalBudget: Number(totalBudget) || 0,
      guestTarget: Number(guestTarget) || 0,
    };

    if (isDemo) {
      setLocalWorkspace((prev) => ({ ...prev, ...updates }));
      setSaveMessage('Updated sample workspace locally.');
    } else {
      await updateWorkspaceDetails(workspace.id, updates);
      setGlobalWorkspace({ ...workspace, ...updates });
      await reload();
      setSaveMessage('Shared workspace updated for both partners.');
    }
    setSaving(false);
  };

  const handleCopyInvite = async () => {
    if (!workspace.inviteCode) return;
    await navigator.clipboard.writeText(workspace.inviteCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Our Wedding"
        subtitle="Shared couple workspace where both partners collaborate on dates, targets, and approved decisions."
      />

      {saveMessage ? (
        <div className="rounded-xl border border-[#66866C]/50 bg-[#66866C]/10 px-4 py-3 text-sm text-[#38332E]">
          {saveMessage}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6 lg:col-span-7">
          <h2 className="font-serif text-2xl font-semibold text-[#38332E]">Wedding Overview</h2>
          <form onSubmit={handleSave} className="mt-4 space-y-4">
            <div>
              <label htmlFor="ws-title" className="block text-xs font-semibold text-[#6B6257]">
                Workspace Title
              </label>
              <input
                id="ws-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label htmlFor="ws-date" className="block text-xs font-semibold text-[#6B6257]">
                  Wedding Date
                </label>
                <input
                  id="ws-date"
                  type="date"
                  value={weddingDate}
                  onChange={(e) => setWeddingDate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
                />
              </div>

              <div>
                <label htmlFor="ws-budget" className="block text-xs font-semibold text-[#6B6257]">
                  Budget Target (IDR)
                </label>
                <input
                  id="ws-budget"
                  type="number"
                  min="0"
                  value={totalBudget}
                  onChange={(e) => setTotalBudget(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
                />
              </div>

              <div>
                <label htmlFor="ws-guests" className="block text-xs font-semibold text-[#6B6257]">
                  Guest Target
                </label>
                <input
                  id="ws-guests"
                  type="number"
                  min="0"
                  value={guestTarget}
                  onChange={(e) => setGuestTarget(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 text-xs text-[#6B6257]">
              <span>
                Current target: {formatIDR(workspace.totalBudget)} · {workspace.guestTarget} guests ·{' '}
                {formatDateShort(workspace.weddingDate)}
              </span>
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
              >
                {saving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </section>

        <section className="space-y-4 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6 lg:col-span-5">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#493E33]" aria-hidden="true" />
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
              Workspace Members ({members.length || workspace.memberIds.length}/2)
            </h2>
          </div>

          {workspace.inviteCode ? (
            <div className="rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-4">
              <p className="text-xs font-semibold text-[#6B6257]">Partner Invitation Code</p>
              <div className="mt-1.5 flex items-center justify-between gap-2">
                <code className="font-mono text-base font-semibold text-[#38332E]">
                  {workspace.inviteCode}
                </code>
                <button
                  type="button"
                  onClick={handleCopyInvite}
                  className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-1.5 text-xs font-semibold text-[#38332E]"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-[#46664C]" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
          ) : null}

          {members.length > 0 ? (
            <ul className="space-y-2">
              {members.map((m) => (
                <li
                  key={m.uid}
                  className="flex items-center justify-between rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] px-3.5 py-2.5 text-sm"
                >
                  <div>
                    <p className="font-semibold text-[#38332E]">{m.displayName}</p>
                    <p className="text-xs text-[#6B6257]">{m.email}</p>
                  </div>
                  <span className="rounded bg-[#FFFDF9] px-2 py-0.5 text-[11px] font-semibold uppercase text-[#493E33] border border-[#E9E1D5]">
                    {m.role}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#6B6257]">
              Sign in and create a workspace to invite your partner. Maximum 2 active members.
            </p>
          )}
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
            Approved Shared Decisions
          </h2>
          {decisions.length === 0 ? (
            <EmptyState
              className="mt-4"
              title="No shared decisions yet"
              description="Approve a summary from My Private Space to share it with your partner here."
            />
          ) : (
            <ul className="mt-4 space-y-3">
              {decisions.map((d) => (
                <li key={d.id} className="rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-4">
                  <p className="text-sm font-semibold text-[#38332E]">{d.title}</p>
                  <p className="mt-1 text-xs text-[#38332E]">{d.summary}</p>
                  <p className="mt-1.5 text-[11px] text-[#6B6257]">
                    Approved by {d.approvedByName} · {formatDateShort(d.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
          <h2 className="font-serif text-2xl font-semibold text-[#38332E]">Couple Activity</h2>
          {activities.length === 0 ? (
            <EmptyState
              className="mt-4"
              title="No activity recorded yet"
              description="Workspace updates, shared decisions, and partner joins appear here."
            />
          ) : (
            <ul className="mt-4 divide-y divide-[#E9E1D5]">
              {activities.map((a) => (
                <li key={a.id} className="py-2.5 text-sm">
                  <span className="font-semibold text-[#38332E]">{a.actorName}</span>{' '}
                  <span className="text-[#6B6257]">{a.detail}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
