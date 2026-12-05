import React, { useState } from 'react';
import { Lock, LogIn, ShieldCheck, UserPlus, X } from 'lucide-react';
import { useFlowBalance } from '../../context/FlowBalanceContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, login, register, currentUser, logout } =
    useFlowBalance();

  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [identifier, setIdentifier] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    const res =
      tab === 'login'
        ? await login(identifier, password)
        : await register(username, email, password);
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error || 'Authentication failed');
      return;
    }
    setPassword('');
    setAuthModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden rounded-2xl border-4 border-[#7D5128] bg-[#FBF3DF] text-[#2A1D12] shadow-2xl">
        <div className="flex items-center justify-between border-b-2 border-[#7D5128] bg-[#4E331B] px-5 py-3.5 text-[#FBF3DF]">
          <div className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-[#F5C542]" />
            <h3 className="font-display text-sm font-bold text-[#F5C542]">
              Operator Authentication
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setAuthModalOpen(false)}
            className="rounded-lg bg-[#2E1C0D] p-1 text-[#FBF3DF] hover:bg-[#7D5128]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="p-5 text-xs">
          {currentUser ? (
            <div className="space-y-4">
              <div className="kingdom-inset flex items-center gap-3 p-3.5">
                <ShieldCheck className="h-6 w-6 text-[#166534]" />
                <div>
                  <p className="font-bold text-[#2A1D12]">
                    Signed in as {currentUser.username} ({currentUser.role})
                  </p>
                  <p className="text-[11px] text-[#634A32]">{currentUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  logout();
                  setAuthModalOpen(false);
                }}
                className="w-full rounded-xl border-2 border-[#7F1D1D] bg-[#D92D20] py-2 font-display font-bold text-white"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <>
              <div className="mb-4 flex gap-2 rounded-xl border border-[#D9C08C] bg-[#EFE0BC] p-1">
                <button
                  type="button"
                  onClick={() => {
                    setTab('login');
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-1.5 font-display font-bold ${
                    tab === 'login' ? 'bg-[#4E331B] text-[#F5C542]' : 'text-[#634A32]'
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTab('register');
                    setError(null);
                  }}
                  className={`flex-1 rounded-lg py-1.5 font-display font-bold ${
                    tab === 'register' ? 'bg-[#4E331B] text-[#F5C542]' : 'text-[#634A32]'
                  }`}
                >
                  Register Account
                </button>
              </div>

              {error && (
                <div className="mb-3 rounded-xl border border-[#FCA5A5] bg-[#FEE2E2] p-2.5 text-[#7F1D1D]">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3">
                {tab === 'login' ? (
                  <div>
                    <label className="block font-semibold text-[#634A32]">
                      Username or Email
                    </label>
                    <input
                      type="text"
                      required
                      value={identifier}
                      onChange={(e) => setIdentifier(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                    />
                  </div>
                ) : (
                  <>
                    <div>
                      <label className="block font-semibold text-[#634A32]">Username</label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="e.g. commander01"
                        className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-[#634A32]">Email</label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="operator@facility.org"
                        className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                      />
                    </div>
                  </>
                )}

                <div>
                  <label className="block font-semibold text-[#634A32]">
                    Password {tab === 'register' && '(min 8 chars)'}
                  </label>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-[#7D5128] bg-white px-3 py-2 text-[#2A1D12] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border-2 border-[#7D5128] bg-[#F5C542] py-2 font-display font-bold text-[#2A1D12] shadow-game-sm"
                >
                  {tab === 'login' ? (
                    <>
                      <LogIn className="h-4 w-4" />
                      {submitting ? 'Signing In...' : 'Sign In'}
                    </>
                  ) : (
                    <>
                      <UserPlus className="h-4 w-4" />
                      {submitting ? 'Creating...' : 'Create Account'}
                    </>
                  )}
                </button>
              </form>

              <p className="mt-3 text-[11px] text-[#634A32]">
                First registered account becomes Facility Administrator; subsequent accounts start
                with Operator permissions.
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
