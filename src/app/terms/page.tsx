import React from 'react';
import Link from 'next/link';
import { FileText, ArrowLeft } from 'lucide-react';
import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use',
  description: 'Review the student personal finance usage terms and conditions for POCKMATE.',
};

export default function TermsOfUsePage() {
  return (
    <div className="max-w-3xl mx-auto py-8">
      <Link href="/settings" className="inline-flex items-center gap-1.5 text-xs font-semibold text-vault-muted hover:text-vault-brown mb-6">
        <ArrowLeft className="w-3.5 h-3.5" />
        <span>Back to Settings</span>
      </Link>

      <div className="bg-white rounded-3xl p-8 border border-vault-border shadow-soft space-y-6">
        <div className="flex items-center gap-3 border-b border-vault-border pb-4">
          <div className="w-10 h-10 rounded-xl bg-vault-brown/10 text-vault-brown flex items-center justify-center">
            <FileText className="w-5 h-5 text-vault-brown" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-vault-brown">Terms of Use</h1>
            <p className="text-xs text-vault-muted">Student Personal Finance Manager License</p>
          </div>
        </div>

        <section className="space-y-3 text-sm text-vault-muted leading-relaxed">
          <h2 className="text-base font-bold text-vault-brown">1. Personal Use License</h2>
          <p>
            POCKMATE is built as an individual financial management command center for students. It is provided for personal pocket money budgeting, multi-bank bookkeeping, advance tracking, and reconciliation.
          </p>

          <h2 className="text-base font-bold text-vault-brown">2. Financial Ledger Accuracy</h2>
          <p>
            While POCKMATE implements strict atomic database transactions and ledger accounting principles to prevent calculation drift, the figures stored reflect your input and statement imports. Users are advised to periodically reconcile local records against official bank statements.
          </p>

          <h2 className="text-base font-bold text-vault-brown">3. Backup Responsibility</h2>
          <p>
            POCKMATE operates with private data isolation. Users are encouraged to utilize the automated Backup and JSON Export tool in the Reports module regularly to maintain personal data archives.
          </p>
        </section>
      </div>
    </div>
  );
}
