'use client';

import React, { useState, useEffect } from 'react';
import { Lock, Unlock, ShieldCheck, KeyRound } from 'lucide-react';

interface PinLockScreenProps {
  children: React.ReactNode;
}

export function PinLockScreen({ children }: PinLockScreenProps) {
  const [isLocked, setIsLocked] = useState(false);
  const [enteredPin, setEnteredPin] = useState('');
  const [error, setError] = useState(false);
  const [pinHash, setPinHash] = useState<string | null>(null);

  useEffect(() => {
    // Check if PIN lock is enabled in settings
    fetch('/api/settings')
      .then(res => res.json())
      .then(json => {
        if (json.success && json.data?.pinProtection && json.data?.pinHash) {
          setPinHash(json.data.pinHash);
          const unlockedInSession = sessionStorage.getItem('vault_unlocked');
          if (!unlockedInSession) {
            setIsLocked(true);
          }
        }
      })
      .catch(() => {});
  }, []);

  const handleKeyClick = (digit: string) => {
    if (enteredPin.length < 4) {
      const next = enteredPin + digit;
      setEnteredPin(next);
      setError(false);

      if (next.length === 4) {
        verifyPin(next);
      }
    }
  };

  const handleBackspace = () => {
    setEnteredPin(prev => prev.slice(0, -1));
    setError(false);
  };

  const verifyPin = (pin: string) => {
    if (!pinHash || pin === pinHash) {
      sessionStorage.setItem('vault_unlocked', 'true');
      setIsLocked(false);
      setEnteredPin('');
      setError(false);
    } else {
      setError(true);
      setTimeout(() => {
        setEnteredPin('');
      }, 500);
    }
  };

  if (!isLocked) {
    return <>{children}</>;
  }

  return (
    <div className="fixed inset-0 z-50 bg-vault-brown flex items-center justify-center p-4 select-none">
      <div className="w-full max-w-sm bg-white rounded-3xl p-8 shadow-2xl border border-vault-border text-center animate-fade-in">
        <div className="w-16 h-16 mx-auto rounded-3xl bg-vault-cream flex items-center justify-center p-2.5 border border-vault-border shadow-soft mb-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
        </div>

        <h2 className="text-xl font-black text-vault-brown tracking-tight">
          POCK<span className="text-vault-green">MATE</span> <span className="text-sm font-semibold uppercase text-vault-muted">LOCKED</span>
        </h2>
        <p className="text-[11px] font-medium text-vault-muted mt-0.5">Your pocket money, in control.</p>
        <p className="text-xs text-vault-subtle mt-1 mb-6">Enter your 4-digit PIN to access your wallet</p>

        {/* PIN Indicators */}
        <div className="flex items-center justify-center gap-4 mb-8">
          {[0, 1, 2, 3].map(idx => (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-200 ${
                idx < enteredPin.length
                  ? error
                    ? 'bg-red-500 border-red-500 scale-110'
                    : 'bg-vault-brown border-vault-brown scale-110'
                  : 'border-vault-border bg-vault-cream'
              }`}
            />
          ))}
        </div>

        {error && (
          <p className="text-xs font-semibold text-red-600 -mt-4 mb-4 animate-bounce">
            Incorrect PIN. Try again.
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 max-w-[240px] mx-auto">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => (
            <button
              key={d}
              onClick={() => handleKeyClick(d)}
              className="w-16 h-16 rounded-2xl bg-vault-cream hover:bg-vault-brown hover:text-white text-vault-brown font-bold text-lg transition-all active:scale-95 shadow-sm mx-auto"
            >
              {d}
            </button>
          ))}
          <button
            onClick={() => setEnteredPin('')}
            className="w-16 h-16 rounded-2xl text-xs font-semibold text-vault-subtle hover:text-vault-brown transition-colors mx-auto"
          >
            Clear
          </button>
          <button
            onClick={() => handleKeyClick('0')}
            className="w-16 h-16 rounded-2xl bg-vault-cream hover:bg-vault-brown hover:text-white text-vault-brown font-bold text-lg transition-all active:scale-95 shadow-sm mx-auto"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="w-16 h-16 rounded-2xl text-xs font-semibold text-vault-subtle hover:text-vault-brown transition-colors mx-auto flex items-center justify-center"
          >
            Del
          </button>
        </div>

        <div className="mt-8 pt-4 border-t border-vault-border/60 flex items-center justify-center gap-1.5 text-[11px] text-vault-subtle">
          <ShieldCheck className="w-3.5 h-3.5 text-vault-green" />
          <span>Local secure ledger encryption</span>
        </div>
      </div>
    </div>
  );
}
