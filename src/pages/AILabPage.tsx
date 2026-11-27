import { useEffect, useState } from 'react';
import { Cpu, Cloud, GitMerge, RefreshCw, Download } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { InferenceBadge } from '@/components/ai/InferenceBadge';
import { ErrorState } from '@/components/common/ErrorState';
import {
  checkLocalModelReadiness,
  type LocalModelReadiness,
} from '@/services/ai/ai.service';
import {
  initializePrivateDeviceModel,
  runPrivateOnDevicePrompt,
} from '@/services/ai/private-ai.service';
import { runSharedCloudPrompt } from '@/services/ai/shared-ai.service';
import { runHybridPreferOnDevicePrompt } from '@/services/ai/hybrid-ai.service';
import { isFirebaseConfigured } from '@/services/firebase/firebase';
import type { InferenceMetadata, RequestedInferenceMode } from '@/types';

export function AILabPage() {
  const [readiness, setReadiness] = useState<{
    status: LocalModelReadiness;
    detail: string;
  }>({ status: 'unavailable', detail: 'Checking Chrome on-device model...' });
  const [downloadProgress, setDownloadProgress] = useState<number | null>(null);
  const [mode, setMode] = useState<RequestedInferenceMode>('PREFER_ON_DEVICE');
  const [prompt, setPrompt] = useState(
    'Help me organize a non-sensitive 6-month wedding planning checklist.'
  );
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<InferenceMetadata | null>(null);

  const refreshReadiness = async () => {
    const info = await checkLocalModelReadiness();
    setReadiness(info);
  };

  useEffect(() => {
    void refreshReadiness();
  }, []);

  const handleInitLocalModel = async () => {
    setDownloadProgress(0);
    try {
      await initializePrivateDeviceModel((progress) => {
        setDownloadProgress(Math.round(progress * 100));
      });
      await refreshReadiness();
    } catch (err) {
      setReadiness({
        status: 'unavailable',
        detail: err instanceof Error ? err.message : 'Failed to initialize local model.',
      });
    } finally {
      setDownloadProgress(null);
    }
  };

  const handleRunTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;
    setRunning(true);
    setResult(null);

    let output: InferenceMetadata;
    if (mode === 'ONLY_ON_DEVICE') {
      output = await runPrivateOnDevicePrompt(prompt);
    } else if (mode === 'ONLY_IN_CLOUD') {
      output = await runSharedCloudPrompt(prompt);
    } else {
      output = await runHybridPreferOnDevicePrompt(prompt);
    }

    setResult(output);
    setRunning(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hybrid AI Verification Lab"
        subtitle="Test real Firebase AI Logic inference across ONLY_ON_DEVICE, ONLY_IN_CLOUD, and PREFER_ON_DEVICE modes and inspect the actual execution source."
      />

      {!isFirebaseConfigured ? (
        <ErrorState
          title="Firebase environment variables missing"
          message="Set VITE_FIREBASE_* in your .env file and provision Firebase AI Logic (npx firebase-tools init ailogic) to run live inference."
        />
      ) : null}

      <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-serif text-xl font-semibold text-[#38332E]">
              Chrome On-Device Model Readiness
            </h2>
            <p className="text-sm text-[#6B6257]">{readiness.detail}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] px-3 py-1.5 font-mono text-xs font-semibold text-[#38332E]">
              {readiness.status}
            </span>
            <button
              type="button"
              onClick={refreshReadiness}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#E9E1D5] bg-[#FFFDF9] px-3.5 py-2 text-xs font-semibold text-[#38332E] hover:bg-[#F8F5EF]"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Re-check</span>
            </button>
            {readiness.status === 'downloadable' ? (
              <button
                type="button"
                onClick={handleInitLocalModel}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-[#493E33] px-3.5 py-2 text-xs font-semibold text-[#FFFDF9] hover:bg-[#38332E]"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {downloadProgress !== null
                    ? `Downloading ${downloadProgress}%`
                    : 'Initialize Local Model'}
                </span>
              </button>
            ) : null}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
        <form onSubmit={handleRunTest} className="space-y-5">
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold text-[#38332E]">Inference Mode</legend>
            <div className="grid gap-3 md:grid-cols-3">
              {[
                {
                  id: 'ONLY_ON_DEVICE' as const,
                  title: 'ONLY_ON_DEVICE',
                  desc: 'Private Space. Never falls back to cloud.',
                  icon: Cpu,
                },
                {
                  id: 'ONLY_IN_CLOUD' as const,
                  title: 'ONLY_IN_CLOUD',
                  desc: 'Shared Workspace. Uses Gemini in cloud.',
                  icon: Cloud,
                },
                {
                  id: 'PREFER_ON_DEVICE' as const,
                  title: 'PREFER_ON_DEVICE',
                  desc: 'General non-sensitive. Reports actual route.',
                  icon: GitMerge,
                },
              ].map((item) => {
                const Icon = item.icon;
                const selected = mode === item.id;
                return (
                  <label
                    key={item.id}
                    className={`flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors ${
                      selected
                        ? 'border-[#493E33] bg-[#E8DCC8]/40'
                        : 'border-[#E9E1D5] bg-[#FFFDF9] hover:bg-[#F8F5EF]'
                    }`}
                  >
                    <input
                      type="radio"
                      name="inference-mode"
                      value={item.id}
                      checked={selected}
                      onChange={() => setMode(item.id)}
                      className="mt-1"
                    />
                    <div>
                      <div className="flex items-center gap-1.5 text-sm font-semibold text-[#38332E]">
                        <Icon className="h-4 w-4 text-[#493E33]" aria-hidden="true" />
                        <span>{item.title}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#6B6257]">{item.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="ai-lab-prompt" className="block text-sm font-semibold text-[#38332E]">
              Test Prompt
            </label>
            <textarea
              id="ai-lab-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-3.5 text-sm text-[#38332E]"
              placeholder="Enter a prompt to test actual Firebase AI Logic execution..."
            />
          </div>

          <button
            type="submit"
            disabled={running || !prompt.trim()}
            className="min-h-[44px] rounded-lg bg-[#493E33] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] hover:bg-[#38332E] disabled:opacity-60"
          >
            {running ? 'Running Inference...' : 'Run Live Inference'}
          </button>
        </form>
      </section>

      {result ? (
        <section className="space-y-4 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-semibold text-[#38332E]">Execution Result</h2>
            <InferenceBadge
              source={result.inferenceSource}
              requestedMode={result.requestedMode}
              durationMs={result.durationMs}
            />
          </div>

          {result.success ? (
            <div className="whitespace-pre-wrap rounded-xl border border-[#E9E1D5] bg-[#F8F5EF] p-4 text-sm leading-relaxed text-[#38332E]">
              {result.answer}
            </div>
          ) : (
            <ErrorState
              title="Inference did not complete"
              message={result.errorMessage ?? 'Unknown error.'}
            />
          )}

          <p className="font-mono text-xs text-[#6B6257]">
            timestamp={result.timestamp} | requestedMode={result.requestedMode} | inferenceSource=
            {result.inferenceSource} | success={String(result.success)}
          </p>
        </section>
      ) : null}
    </div>
  );
}
