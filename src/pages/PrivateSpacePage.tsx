import { useEffect, useState } from 'react';
import { Lock, Plus, Trash2, Share2, Send, Cpu } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { InferenceBadge } from '@/components/ai/InferenceBadge';
import { useAppStore } from '@/store/app.store';
import {
  appendPrivateAIMessage,
  createPrivateNote,
  deletePrivateNote,
  listPrivateAIMessages,
  listPrivateNotes,
  updatePrivateNote,
} from '@/services/storage/private-notes.repository';
import {
  deletePrivatePreference,
  listPrivatePreferences,
  savePrivatePreference,
} from '@/services/storage/preferences.repository';
import {
  runPrivateOnDevicePrompt,
  summarizePrivateNoteOnDevice,
} from '@/services/ai/private-ai.service';
import { checkLocalModelReadiness } from '@/services/ai/ai.service';
import { addSharedDecision, logWorkspaceActivity } from '@/services/firebase/firestore.service';
import type { PrivateAIMessage, PrivateNote, PrivatePreference } from '@/types';

export function PrivateSpacePage() {
  const user = useAppStore((s) => s.user);
  const workspace = useAppStore((s) => s.workspace);
  const ownerUid = user?.uid ?? 'local-guest';

  const [notes, setNotes] = useState<PrivateNote[]>([]);
  const [preferences, setPreferences] = useState<PrivatePreference[]>([]);
  const [messages, setMessages] = useState<PrivateAIMessage[]>([]);
  const [readinessText, setReadinessText] = useState('Checking on-device model...');

  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);

  const [prefLabel, setPrefLabel] = useState('');
  const [prefCategory, setPrefCategory] = useState('Catering');
  const [prefPriority, setPrefPriority] =
    useState<PrivatePreference['priority']>('must_have');

  const [chatInput, setChatInput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [shareCandidate, setShareCandidate] = useState<PrivateNote | null>(null);
  const [shareBusy, setShareBusy] = useState(false);
  const [shareSuccess, setShareSuccess] = useState<string | null>(null);

  const loadLocalData = async () => {
    const [n, p, m, r] = await Promise.all([
      listPrivateNotes(ownerUid),
      listPrivatePreferences(ownerUid),
      listPrivateAIMessages(ownerUid),
      checkLocalModelReadiness(),
    ]);
    setNotes(n);
    setPreferences(p);
    setMessages(m);
    setReadinessText(r.detail);
  };

  useEffect(() => {
    void loadLocalData();
  }, [ownerUid]);

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;
    if (editingId !== null) {
      await updatePrivateNote(editingId, ownerUid, {
        title: noteTitle.trim() || 'Untitled Note',
        content: noteContent,
      });
      setEditingId(null);
    } else {
      await createPrivateNote(ownerUid, noteTitle, noteContent);
    }
    setNoteTitle('');
    setNoteContent('');
    await loadLocalData();
  };

  const handleSummarizeNote = async (note: PrivateNote) => {
    if (!note.id) return;
    setAiBusy(true);
    setAiError(null);

    const otherContext = notes
      .filter((n) => n.id !== note.id)
      .slice(0, 2)
      .map((n) => `${n.title}: ${n.content}`);

    const { metadata, structured } = await summarizePrivateNoteOnDevice(
      note.content,
      otherContext
    );

    if (!metadata.success || !structured) {
      setAiError(metadata.errorMessage ?? 'Private on-device summarization failed.');
      setAiBusy(false);
      return;
    }

    await updatePrivateNote(note.id, ownerUid, {
      aiSummary: structured.summary,
      extractedPreferences: structured.preferences,
      extractedPriorities: structured.priorities,
      extractedConstraints: structured.constraints,
    });
    await loadLocalData();
    setAiBusy(false);
  };

  const handleConfirmShare = async () => {
    if (!shareCandidate || !shareCandidate.id) return;
    setShareBusy(true);
    try {
      const summaryText =
        shareCandidate.aiSummary || shareCandidate.content.slice(0, 240);
      if (workspace) {
        await addSharedDecision({
          id: `dec-${Date.now()}`,
          workspaceId: workspace.id,
          title: `Shared Preference: ${shareCandidate.title}`,
          summary: summaryText,
          approvedByUid: ownerUid,
          approvedByName: user?.displayName || 'Partner',
          source: 'private_share',
          createdAt: new Date().toISOString(),
        });
        await logWorkspaceActivity(
          workspace.id,
          ownerUid,
          user?.displayName || 'Partner',
          'shared_preference',
          `Shared a preference summary: ${shareCandidate.title}`
        );
      }
      await updatePrivateNote(shareCandidate.id, ownerUid, { sharedToWorkspace: true });
      setShareSuccess(`Approved summary for "${shareCandidate.title}" was shared.`);
      setShareCandidate(null);
      await loadLocalData();
    } catch (err) {
      setAiError(err instanceof Error ? err.message : 'Unable to share summary.');
    } finally {
      setShareBusy(false);
    }
  };

  const handleSavePreference = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prefLabel.trim()) return;
    await savePrivatePreference(ownerUid, {
      label: prefLabel.trim(),
      category: prefCategory,
      priority: prefPriority,
      notes: '',
    });
    setPrefLabel('');
    await loadLocalData();
  };

  const handleSendPrivateChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const prompt = chatInput.trim();
    if (!prompt) return;

    setAiBusy(true);
    setAiError(null);

    const res = await runPrivateOnDevicePrompt(
      prompt,
      messages.map((m) => ({ role: m.role, content: m.content }))
    );

    if (!res.success) {
      // Preserve user's input on error
      setAiError(res.errorMessage ?? 'On-device AI unavailable.');
      setAiBusy(false);
      return;
    }

    await appendPrivateAIMessage({
      uid: ownerUid,
      role: 'user',
      content: prompt,
      timestamp: new Date().toISOString(),
    });
    await appendPrivateAIMessage({
      uid: ownerUid,
      role: 'assistant',
      content: res.answer,
      inferenceSource: res.inferenceSource,
      timestamp: res.timestamp,
    });
    setChatInput('');
    await loadLocalData();
    setAiBusy(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Private Space"
        subtitle="Stored locally in IndexedDB on this device. Never uploaded to Firestore or sent to Cloud AI."
        badge={<InferenceBadge source="ON_DEVICE" requestedMode="ONLY_ON_DEVICE" />}
      />

      <div className="flex items-center gap-2.5 rounded-xl border border-[#66866C]/40 bg-[#FFFDF9] px-4 py-3 text-xs text-[#38332E]">
        <Lock className="h-4 w-4 shrink-0 text-[#46664C]" aria-hidden="true" />
        <span>
          <strong>On-Device Status:</strong> {readinessText}
        </span>
      </div>

      {aiError ? <ErrorState title="Private AI Notice" message={aiError} /> : null}
      {shareSuccess ? (
        <div className="rounded-xl border border-[#66866C]/50 bg-[#66866C]/10 px-4 py-3 text-sm text-[#38332E]">
          {shareSuccess}
        </div>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
              {editingId !== null ? 'Edit Private Note' : 'New Private Note'}
            </h2>
            <form onSubmit={handleSaveNote} className="mt-4 space-y-3">
              <div>
                <label htmlFor="note-title" className="block text-xs font-semibold text-[#6B6257]">
                  Title
                </label>
                <input
                  id="note-title"
                  type="text"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="e.g., Catering vs Decoration Priority"
                  className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
                />
              </div>
              <div>
                <label htmlFor="note-content" className="block text-xs font-semibold text-[#6B6257]">
                  Personal Thoughts
                </label>
                <textarea
                  id="note-content"
                  rows={3}
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder="Write private wedding notes here..."
                  className="mt-1 w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] p-3 text-sm text-[#38332E]"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{editingId !== null ? 'Update Note' : 'Save Locally'}</span>
                </button>
                {editingId !== null ? (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setNoteTitle('');
                      setNoteContent('');
                    }}
                    className="min-h-[44px] rounded-lg border border-[#E9E1D5] px-4 py-2 text-xs font-semibold text-[#38332E]"
                  >
                    Cancel
                  </button>
                ) : null}
              </div>
            </form>
          </section>

          <section className="space-y-3">
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
              Saved Private Notes ({notes.length})
            </h2>
            {notes.length === 0 ? (
              <EmptyState
                title="No private notes yet"
                description="Your personal notes stay strictly on this device until you explicitly approve a summary to share."
                icon={<Lock className="h-5 w-5" />}
              />
            ) : (
              notes.map((note) => (
                <article
                  key={note.id}
                  className="space-y-3 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-serif text-xl font-semibold text-[#38332E]">
                        {note.title}
                      </h3>
                      {note.sharedToWorkspace ? (
                        <span className="text-[11px] font-semibold text-[#46664C]">
                          Summary shared to couple workspace
                        </span>
                      ) : null}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(note.id ?? null);
                          setNoteTitle(note.title);
                          setNoteContent(note.content);
                        }}
                        className="min-h-[36px] rounded-lg border border-[#E9E1D5] px-2.5 py-1 text-xs font-medium text-[#38332E] hover:bg-[#F8F5EF]"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        disabled={aiBusy}
                        onClick={() => handleSummarizeNote(note)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg bg-[#E8DCC8] px-2.5 py-1 text-xs font-semibold text-[#38332E] hover:bg-[#B89A63]/40"
                      >
                        <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Summarize Locally</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setShareCandidate(note)}
                        className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border border-[#B89A63] px-2.5 py-1 text-xs font-semibold text-[#38332E] hover:bg-[#E8DCC8]/40"
                      >
                        <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Share Summary</span>
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${note.title}`}
                        onClick={async () => {
                          if (note.id) {
                            await deletePrivateNote(note.id, ownerUid);
                            await loadLocalData();
                          }
                        }}
                        className="inline-flex min-h-[36px] items-center justify-center rounded-lg border border-[#E9E1D5] px-2.5 text-[#9B433D] hover:bg-[#F8F5EF]"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  <p className="whitespace-pre-wrap text-sm text-[#38332E]">{note.content}</p>

                  {note.aiSummary ? (
                    <div className="rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] p-3 text-xs space-y-1.5">
                      <p className="font-semibold text-[#38332E]">On-Device Summary:</p>
                      <p className="text-[#38332E]">{note.aiSummary}</p>
                      {note.extractedPriorities && note.extractedPriorities.length > 0 ? (
                        <p className="text-[#6B6257]">
                          <strong>Priorities:</strong> {note.extractedPriorities.join(', ')}
                        </p>
                      ) : null}
                      {note.extractedConstraints && note.extractedConstraints.length > 0 ? (
                        <p className="text-[#6B6257]">
                          <strong>Constraints:</strong> {note.extractedConstraints.join(', ')}
                        </p>
                      ) : null}
                    </div>
                  ) : null}
                </article>
              ))
            )}
          </section>
        </div>

        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
              Personal Preferences
            </h2>
            <form onSubmit={handleSavePreference} className="mt-3 space-y-2.5">
              <input
                type="text"
                value={prefLabel}
                onChange={(e) => setPrefLabel(e.target.value)}
                placeholder="e.g., Prioritize catering quality"
                aria-label="Preference"
                className="w-full rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={prefCategory}
                  onChange={(e) => setPrefCategory(e.target.value)}
                  aria-label="Preference category"
                  className="rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-2.5 py-2 text-xs text-[#38332E]"
                >
                  <option>Catering</option>
                  <option>Venue</option>
                  <option>Decoration</option>
                  <option>Photography</option>
                  <option>Style</option>
                </select>
                <select
                  value={prefPriority}
                  onChange={(e) =>
                    setPrefPriority(e.target.value as PrivatePreference['priority'])
                  }
                  aria-label="Preference priority"
                  className="rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-2.5 py-2 text-xs text-[#38332E]"
                >
                  <option value="must_have">Must Have</option>
                  <option value="nice_to_have">Nice to Have</option>
                  <option value="flexible">Flexible</option>
                </select>
              </div>
              <button
                type="submit"
                className="min-h-[44px] w-full rounded-lg bg-[#493E33] px-4 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
              >
                Save Preference Locally
              </button>
            </form>

            {preferences.length > 0 ? (
              <ul className="mt-4 space-y-2">
                {preferences.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] px-3 py-2 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-[#38332E]">{p.label}</p>
                      <p className="text-[#6B6257]">
                        {p.category} · {p.priority.replace('_', ' ')}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-label={`Delete preference ${p.label}`}
                      onClick={async () => {
                        if (p.id) {
                          await deletePrivatePreference(p.id, ownerUid);
                          await loadLocalData();
                        }
                      }}
                      className="p-1.5 text-[#9B433D]"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}
          </section>

          <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">
              Private AI Assistant
            </h2>
            <p className="mt-1 text-xs text-[#6B6257]">
              Single-turn on-device inference with local conversation history.
            </p>

            <div className="mt-4 max-h-72 space-y-2.5 overflow-y-auto rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-3">
              {messages.length === 0 ? (
                <p className="text-xs text-[#6B6257]">
                  Ask a private question about your wedding priorities or ideas.
                </p>
              ) : (
                messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`rounded-lg p-2.5 text-xs ${
                      msg.role === 'user'
                        ? 'ml-6 bg-[#493E33] text-[#FFFDF9]'
                        : 'mr-6 border border-[#E9E1D5] bg-[#FFFDF9] text-[#38332E]'
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{msg.content}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={handleSendPrivateChat} className="mt-3 flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask private on-device AI..."
                aria-label="Private AI prompt"
                className="flex-1 rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3 py-2 text-sm text-[#38332E]"
              />
              <button
                type="submit"
                disabled={aiBusy || !chatInput.trim()}
                aria-label="Send private message"
                className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#493E33] px-4 text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
          </section>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(shareCandidate)}
        title="Share Approved Summary?"
        description={
          shareCandidate
            ? `Only the approved summary for "${shareCandidate.title}" will be copied to the shared couple workspace. Your original private note stays local.`
            : ''
        }
        confirmLabel="Approve & Share"
        busy={shareBusy}
        onConfirm={handleConfirmShare}
        onCancel={() => setShareCandidate(null)}
      />
    </div>
  );
}
