import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, LogOut } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { useAppStore } from '@/store/app.store';
import { signOutUser } from '@/services/firebase/auth.service';
import { checkLocalModelReadiness } from '@/services/ai/ai.service';

export function SettingsPage() {
  const navigate = useNavigate();
  const user = useAppStore((s) => s.user);
  const workspace = useAppStore((s) => s.workspace);
  const language = useAppStore((s) => s.language);
  const setLanguage = useAppStore((s) => s.setLanguage);
  const remoteFlags = useAppStore((s) => s.remoteFlags);

  const [readiness, setReadiness] = useState('Checking...');

  useEffect(() => {
    void checkLocalModelReadiness().then((r) => setReadiness(`${r.status}: ${r.detail}`));
  }, []);

  const handleLogout = async () => {
    await signOutUser();
    navigate('/login');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings & Privacy"
        subtitle="Manage your profile, language preference, local AI readiness, and privacy boundaries."
      />

      <div className="grid gap-6 md:grid-cols-2">
        <section className="space-y-3 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
          <h2 className="font-serif text-xl font-semibold text-[#38332E]">Profile & Workspace</h2>
          <dl className="space-y-2 text-sm">
            <div>
              <dt className="text-xs text-[#6B6257]">Account</dt>
              <dd className="font-medium text-[#38332E]">
                {user ? `${user.displayName || 'Partner'} (${user.email})` : 'Not signed in (Demo Mode)'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B6257]">Active Workspace</dt>
              <dd className="font-medium text-[#38332E]">
                {workspace ? `${workspace.title} (${workspace.id})` : 'Sample Demo Workspace'}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B6257]">Language</dt>
              <dd className="mt-1 flex gap-2">
                <button
                  type="button"
                  onClick={() => setLanguage('en')}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold ${
                    language === 'en'
                      ? 'border-[#493E33] bg-[#493E33] text-[#FFFDF9]'
                      : 'border-[#E9E1D5] bg-[#F8F5EF] text-[#38332E]'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLanguage('id')}
                  className={`min-h-[36px] rounded-lg border px-3 text-xs font-semibold ${
                    language === 'id'
                      ? 'border-[#493E33] bg-[#493E33] text-[#FFFDF9]'
                      : 'border-[#E9E1D5] bg-[#F8F5EF] text-[#38332E]'
                  }`}
                >
                  Bahasa Indonesia
                </button>
              </dd>
            </div>
          </dl>
        </section>

        <section className="space-y-3 rounded-xl border border-[#E9E1D5] bg-[#FFFDF9] p-5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-[#46664C]" aria-hidden="true" />
            <h2 className="font-serif text-xl font-semibold text-[#38332E]">
              AI & Privacy Guarantees
            </h2>
          </div>
          <p className="text-xs leading-relaxed text-[#6B6257]">
            Private notes and personal preferences are stored exclusively in local IndexedDB and
            processed with ONLY_ON_DEVICE. Remote Config cannot override privacy boundaries.
          </p>
          <div className="rounded-lg border border-[#E9E1D5] bg-[#F8F5EF] p-3 text-xs text-[#38332E]">
            <p>
              <strong>Local Model Readiness:</strong> {readiness}
            </p>
            <p className="mt-1">
              <strong>Remote Config Default Mode:</strong> {remoteFlags.defaultAiMode}
            </p>
          </div>
          <p className="text-xs text-[#6B6257]">Application Version: 1.0.0</p>
        </section>
      </div>

      {user ? (
        <div>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-[#9B433D] bg-[#FFFDF9] px-4 py-2 text-sm font-semibold text-[#9B433D] hover:bg-[#9B433D]/10"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      ) : null}
    </div>
  );
}
