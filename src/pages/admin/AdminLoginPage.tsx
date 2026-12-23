import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Delete, Lock } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export const AdminLoginPage: React.FC = () => {
  const { unlockAdmin } = useStore();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);

  const submitPin = async (value: string) => {
    const clean = value.trim();
    if (!clean) {
      setError('Enter your access PIN.');
      return;
    }
    setChecking(true);
    setError('');
    try {
      const ok = await unlockAdmin(clean);
      if (!ok) {
        setError('Invalid access PIN.');
        setPin('');
      }
    } finally {
      setChecking(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitPin(pin);
  };

  const appendDigit = (digit: string) => {
    if (pin.length >= 10) return;
    const next = pin + digit;
    setPin(next);
    setError('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FDF2F8] via-[#FAFAFA] to-[#F4EEF2] flex items-center justify-center p-4">
      <div className="max-w-sm w-full bg-white rounded-3xl border border-[#EFE9EC] p-7 sm:p-9 shadow-[0_24px_50px_-28px_rgba(31,26,29,0.2)]">
        <div className="text-center mb-6">
          <div
            className="w-14 h-14 mx-auto rounded-2xl flex items-center justify-center mb-4"
            style={{ backgroundColor: 'var(--color-rose-blush)', color: 'var(--color-rose-deep)' }}
          >
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="font-display text-3xl font-bold text-[#1F1A1D]">
            XH <span style={{ color: 'var(--color-rose-brand)' }}>Fashion</span>
          </h1>
          <p className="mt-1.5 text-xs font-medium text-[#7B6D74]">
            Enter security PIN to unlock control panel
          </p>
        </div>

        <form onSubmit={handleFormSubmit} className="space-y-4">
          <input
            type="password"
            inputMode="numeric"
            autoFocus
            autoComplete="off"
            value={pin}
            onChange={(e) => {
              setPin(e.target.value.replace(/\D/g, '').slice(0, 10));
              setError('');
            }}
            placeholder="•••••"
            className="w-full h-14 px-4 rounded-2xl border border-[#E5DCE0] bg-[#FAFAFA] focus:bg-white text-center text-2xl tracking-[0.45em] font-bold text-[#1F1A1D] focus:outline-none focus:border-[var(--color-rose-brand)]"
            aria-label="Security PIN"
          />

          {/* Clean mobile-friendly numeric keypad */}
          <div className="grid grid-cols-3 gap-2.5 pt-1">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
              <button
                key={digit}
                type="button"
                onClick={() => appendDigit(digit)}
                className="h-12 rounded-2xl bg-[#FAFAFA] hover:bg-[#FDF2F8] border border-[#EFE9EC] text-lg font-semibold text-[#1F1A1D] active:scale-95 transition-all cursor-pointer tabular-nums"
              >
                {digit}
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                setPin('');
                setError('');
              }}
              className="h-12 rounded-2xl bg-[#FAFAFA] hover:bg-rose-50 border border-[#EFE9EC] text-xs font-semibold text-[#7B6D74] hover:text-rose-600 cursor-pointer"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={() => appendDigit('0')}
              className="h-12 rounded-2xl bg-[#FAFAFA] hover:bg-[#FDF2F8] border border-[#EFE9EC] text-lg font-semibold text-[#1F1A1D] active:scale-95 transition-all cursor-pointer tabular-nums"
            >
              0
            </button>
            <button
              type="button"
              onClick={() => setPin((p) => p.slice(0, -1))}
              className="h-12 rounded-2xl bg-[#FAFAFA] hover:bg-[#FDF2F8] border border-[#EFE9EC] flex items-center justify-center text-[#5E5258] cursor-pointer"
              aria-label="Backspace"
            >
              <Delete className="w-5 h-5" />
            </button>
          </div>

          {error && (
            <p className="text-center text-xs font-semibold text-rose-600">{error}</p>
          )}

          <button
            type="submit"
            disabled={checking || pin.length === 0}
            className="btn-pink w-full h-12 rounded-full text-sm font-semibold cursor-pointer"
          >
            {checking ? 'Verifying...' : 'Unlock Control Panel'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-[#F2ECEF] text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#7B6D74] hover:text-[var(--color-rose-deep)]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Return to Storefront
          </Link>
        </div>
      </div>
    </div>
  );
};
