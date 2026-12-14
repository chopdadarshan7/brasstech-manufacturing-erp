import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AlertBanner } from '../components/Ui';

const DEMO_ROLES = [
  { label: 'Super Admin', username: 'admin' },
  { label: 'Managing Director', username: 'md' },
  { label: 'Sales Manager', username: 'sales.mgr' },
  { label: 'Production Manager', username: 'prod.mgr' },
  { label: 'Quality Manager', username: 'qa.mgr' },
  { label: 'CNC Operator', username: 'operator1' },
];

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('Brasstech@2026');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(username, password);
      navigate('/');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      {/* Left Industrial Showcase */}
      <div className="relative hidden w-1/2 flex-col justify-between overflow-hidden bg-[#111827] p-10 text-white lg:flex">
        <img
          src="/images/facility-wide.webp"
          alt="Brasstech Engineering Facility - Dared GIDC, Jamnagar"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="relative z-10 inline-flex w-fit rounded-xl bg-white px-5 py-3 shadow-lg">
          <img
            src="/brand/brasstech-logo.png"
            alt="Brasstech Engineering Pvt. Ltd."
            className="h-12 w-auto object-contain"
          />
        </div>

        <div className="relative z-10 max-w-lg">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#0099d8]/20 px-3 py-1 text-xs font-semibold text-[#38bdf8] ring-1 ring-[#0099d8]/40">
            <ShieldCheck className="h-3.5 w-3.5" />
            IATF 16949:2016 • ISO 9001:2015 • PED Certified
          </span>
          <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight">
            Manufacturing ERP for Precision Brass &amp; CNC Operations
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-300">
            Integrated end-to-end traceability from brass billet heat number, hot forging, extrusion,
            CNC turning &amp; sliding-head machining to CMM quality release and global export dispatch.
          </p>
          <div className="mt-6 grid grid-cols-3 gap-3 border-t border-slate-700/80 pt-5 text-xs">
            <div>
              <p className="font-bold text-[#38bdf8]">24/7 Operations</p>
              <p className="text-slate-400">3-Shift Shop Floor</p>
            </div>
            <div>
              <p className="font-bold text-[#38bdf8]">40+ Countries</p>
              <p className="text-slate-400">Global OEM Exports</p>
            </div>
            <div>
              <p className="font-bold text-[#38bdf8]">Dared GIDC</p>
              <p className="text-slate-400">Jamnagar, Gujarat</p>
            </div>
          </div>
        </div>
      </div>

      {/* Right Login Form */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 p-6">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
          <div className="mb-6 flex flex-col items-center text-center">
            <img
              src="/brand/brasstech-logo.png"
              alt="Brasstech Engineering Pvt. Ltd."
              className="mb-3 h-12 w-auto object-contain"
            />
            <h2 className="text-xl font-bold text-slate-900">Brasstech Manufacturing ERP</h2>
            <p className="mt-1 text-xs text-slate-500">
              Plot No. 3080–3081, Phase-3, Dared GIDC, Jamnagar
            </p>
          </div>

          <AlertBanner type="error" message={error} />

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Username or Email
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#0099d8] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm focus:border-[#0099d8] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-lg bg-[#0099d8] py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-[#0284c7] disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In to ERP'}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-200 pt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Demo Role Quick-Select (Password: Brasstech@2026)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {DEMO_ROLES.map((r) => (
                <button
                  key={r.username}
                  type="button"
                  onClick={() => {
                    setUsername(r.username);
                    setPassword('Brasstech@2026');
                  }}
                  className={`rounded-md border px-2.5 py-1 text-xs font-medium transition-colors ${
                    username === r.username
                      ? 'border-[#0099d8] bg-sky-50 text-[#0099d8]'
                      : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
