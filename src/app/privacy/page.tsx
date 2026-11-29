import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description: 'Learn how POCKMATE protects your student wallet data with zero external data sharing and private encrypted isolation.',
};

export default function PrivacyPolicyPage() {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <Link href="/settings" className="inline-flex items-center gap-1.5 text-xs font-semibold text-vault-muted hover:text-vault-brown mb-6">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Settings</span>
      </Link>

      <div className="bg-white rounded-3xl p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex items-center gap-3 border-b border-vault-border pb-4">
          <div className="w-10 h-10 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-vault-green-700" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-vault-brown">Privacy Policy</h1>
            <p className="text-xs text-vault-muted">Last updated: 29 November 2026</p>
          </div>
        </div>

        <section className="space-y-3 text-sm text-vault-muted leading-relaxed">
          <h2 className="text-base font-bold text-vault-brown">1. Zero External Data Sharing</h2>
          <p>
            POCKMATE is designed as a private, secure personal finance command center for students. Your banking information, balances, transactions, and repayment obligations remain solely on your isolated database. No third-party ad trackers or data brokers are embedded in the application.
          </p>

          <h2 className="text-base font-bold text-vault-brown">2. No Real Bank Credentials Stored</h2>
          <p>
            In strict compliance with financial security standards, POCKMATE does not ask for, process, or store your real bank login passwords, PINs, CVVs, OTPs, or net-banking credentials. Ledger data is maintained via manual transaction recording and validated statement file imports.
          </p>

          <h2 className="text-base font-bold text-vault-brown">3. Data Ownership & Exportability</h2>
          <p>
            You maintain 100% ownership of your data at all times. You can export complete machine-readable JSON backups, Excel reports, or CSV spreadsheets directly from the Reports section at any time.
          </p>

          <h2 className="text-base font-bold text-vault-brown">4. Local Device Encryption & Multi-Tenant Isolation</h2>
          <p>
            Your account is password-protected with salted SHA-512 hashes. Each student has their own private ledger that cannot be accessed by other users.
          </p>
        </section>
      </div>
    </div>
  );
}
