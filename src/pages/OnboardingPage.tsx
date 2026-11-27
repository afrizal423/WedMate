import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { ErrorState } from '@/components/common/ErrorState';
import { useAppStore } from '@/store/app.store';
import {
  createWeddingWorkspace,
  joinWorkspaceByInviteCode,
} from '@/services/firebase/firestore.service';

export function OnboardingPage() {
  const navigate = useNavigate();
  const user = useAppStore((s) => s.user);
  const setWorkspace = useAppStore((s) => s.setWorkspace);

  const [mode, setMode] = useState<'create' | 'join'>('create');
  const [displayName, setDisplayName] = useState(user?.displayName ?? '');
  const [title, setTitle] = useState('');
  const [weddingDate, setWeddingDate] = useState('2027-06-19');
  const [totalBudget, setTotalBudget] = useState('120000000');
  const [guestTarget, setGuestTarget] = useState('350');
  const [inviteCode, setInviteCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setError('Please sign in before creating or joining a workspace.');
      return;
    }

    setBusy(true);
    setError(null);

    try {
      const cleanName = displayName.trim() || user.email?.split('@')[0] || 'Partner';
      if (mode === 'create') {
        const ws = await createWeddingWorkspace({
          uid: user.uid,
          email: user.email ?? '',
          displayName: cleanName,
          title: title.trim() || `The Wedding of ${cleanName}`,
          weddingDate,
          totalBudget: Number(totalBudget) || 0,
          guestTarget: Number(guestTarget) || 0,
        });
        setWorkspace(ws);
      } else {
        const ws = await joinWorkspaceByInviteCode({
          uid: user.uid,
          email: user.email ?? '',
          displayName: cleanName,
          inviteCode,
        });
        setWorkspace(ws);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete onboarding.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6 py-4">
      <PageHeader
        title="Set Up Your Wedding Workspace"
        subtitle="Create a new shared couple workspace or join your partner using an invitation code."
      />

      {error ? <ErrorState message={error} /> : null}

      <div className="rounded-2xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
              mode === 'create'
                ? 'border-[#493E33] bg-[#493E33] text-[#FFFDF9]'
                : 'border-[#E9E1D5] bg-[#F8F5EF] text-[#38332E]'
            }`}
          >
            Create Wedding Workspace
          </button>
          <button
            type="button"
            onClick={() => setMode('join')}
            className={`min-h-[44px] rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors ${
              mode === 'join'
                ? 'border-[#493E33] bg-[#493E33] text-[#FFFDF9]'
                : 'border-[#E9E1D5] bg-[#F8F5EF] text-[#38332E]'
            }`}
          >
            Join Workspace
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label htmlFor="onb-name" className="block text-sm font-medium text-[#38332E]">
              Your Display Name
            </label>
            <input
              id="onb-name"
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Your Name"
              className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
            />
          </div>

          {mode === 'create' ? (
            <>
              <div>
                <label htmlFor="onb-title" className="block text-sm font-medium text-[#38332E]">
                  Workspace Title (optional)
                </label>
                <input
                  id="onb-title"
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="The Wedding of Alex & Maya"
                  className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#38332E]"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label htmlFor="onb-date" className="block text-sm font-medium text-[#38332E]">
                    Wedding Date
                  </label>
                  <input
                    id="onb-date"
                    type="date"
                    value={weddingDate}
                    onChange={(e) => setWeddingDate(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#38332E]"
                  />
                </div>

                <div>
                  <label htmlFor="onb-budget" className="block text-sm font-medium text-[#38332E]">
                    Initial Budget (IDR)
                  </label>
                  <input
                    id="onb-budget"
                    type="number"
                    min="0"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#38332E]"
                  />
                </div>

                <div>
                  <label htmlFor="onb-guests" className="block text-sm font-medium text-[#38332E]">
                    Estimated Guests
                  </label>
                  <input
                    id="onb-guests"
                    type="number"
                    min="0"
                    value={guestTarget}
                    onChange={(e) => setGuestTarget(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2.5 text-sm text-[#38332E]"
                  />
                </div>
              </div>
            </>
          ) : (
            <div>
              <label htmlFor="onb-code" className="block text-sm font-medium text-[#38332E]">
                Partner Invitation Code
              </label>
              <input
                id="onb-code"
                type="text"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                placeholder="WM-XXXXXX"
                className="mt-1.5 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2.5 font-mono text-sm uppercase text-[#38332E]"
              />
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="min-h-[44px] rounded-lg border border-[#E9E1D5] px-4 py-2 text-sm font-medium text-[#38332E] hover:bg-[#F8F5EF]"
            >
              Skip for now
            </button>
            <button
              type="submit"
              disabled={busy}
              className="min-h-[44px] rounded-lg bg-[#493E33] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
            >
              {busy
                ? 'Saving...'
                : mode === 'create'
                  ? 'Create Workspace'
                  : 'Join Partner Workspace'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
