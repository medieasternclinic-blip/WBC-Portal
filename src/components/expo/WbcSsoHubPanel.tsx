import { useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { ArrowRight, ArrowUpRight, CheckCircle2, KeyRound, LogOut, ShieldCheck, UserCheck } from 'lucide-react';
import { auth, googleProvider } from '../../firebase';
import { SSO_8_ACCOUNTS } from '../../data/globalLiveData';
import type { PageRoute } from '../../data/programPagesData';
import { portalLink } from '../../data/wbcData';

interface WbcSsoHubPanelProps {
  onNavigate?: (page: PageRoute) => void;
  onJumpExpoTab?: (tab: string) => void;
}

export function WbcSsoHubPanel({ onNavigate, onJumpExpoTab }: WbcSsoHubPanelProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authError, setAuthError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (next) => setUser(next));
    return () => unsub();
  }, []);

  const handleSignIn = async () => {
    setBusy(true);
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Unable to sign in right now.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    try {
      await signOut(auth);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="space-y-6">
      {/* Unified Sign-In Card */}
      <div className="bg-[#0B1F3A] text-white rounded-xl border border-[#C9A44C]/45 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-2 max-w-3xl">
          <p className="inline-flex items-center gap-2 text-xs font-bold text-[#ffcf33] uppercase tracking-wide">
            <KeyRound className="w-4 h-4" />
            <span>WBC Single Sign-On</span>
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
            One Account — Entire Global Ecosystem
          </h3>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            Use your single verified WBC Google/Firebase account across the 3D Virtual Expo, 2D Exhibition, Marketplace, Investment Pavilion, Service Provider Directory, VIP Lounge, and Admin Portal — keeping all existing data and permissions secure.
          </p>
        </div>

        <div className="bg-white/[0.06] border border-white/15 rounded-xl p-4 sm:p-5 min-w-[260px] space-y-3">
          {user ? (
            <>
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Signed In via WBC SSO</span>
              </div>
              <div className="text-xs text-white font-semibold truncate">
                {user.displayName || user.email}
              </div>
              <div className="text-[11px] text-slate-400 truncate">{user.email}</div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSignOut}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md border border-white/25 hover:border-red-400 text-white text-xs font-semibold cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </>
          ) : (
            <>
              <div className="flex items-center gap-2 text-[#ffcf33] text-xs font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Access All 8 Ecosystem Roles</span>
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={handleSignIn}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#C9A44C] hover:bg-[#d9b65c] text-[#050f1e] text-xs font-bold cursor-pointer"
              >
                <UserCheck className="w-4 h-4" />
                <span>{busy ? 'Connecting...' : 'Sign In with Google (SSO)'}</span>
              </button>
              {authError && (
                <p className="text-[11px] text-red-300 leading-snug">{authError}</p>
              )}
            </>
          )}
        </div>
      </div>

      {/* 8 Account Roles Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SSO_8_ACCOUNTS.map((role) => (
          <div
            key={role.id}
            className="bg-white border border-slate-200 hover:border-[#C9A44C] rounded-xl p-5 flex flex-col justify-between gap-4 shadow-sm transition-colors"
          >
            <div className="space-y-1.5">
              <h4 className="text-base font-bold text-[#0B1F3A]">{role.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{role.summary}</p>
            </div>
            {role.portalAction ? (
              <a
                href={portalLink(role.portalAction)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#9f791e] hover:text-[#0B1F3A]"
              >
                <span>{role.destinationLabel}</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            ) : role.lveTab && onJumpExpoTab ? (
              <button
                type="button"
                onClick={() => onJumpExpoTab(role.lveTab!)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A] hover:text-[#9f791e] cursor-pointer self-start"
              >
                <span>{role.destinationLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : role.route && onNavigate ? (
              <button
                type="button"
                onClick={() => onNavigate(role.route!)}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1F3A] hover:text-[#9f791e] cursor-pointer self-start"
              >
                <span>{role.destinationLabel}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
