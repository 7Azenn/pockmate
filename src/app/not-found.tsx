import React from 'react';
import Link from 'next/link';
import { ShieldAlert, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-3xl bg-vault-cream flex items-center justify-center text-vault-orange mb-4 border border-vault-border">
        <ShieldAlert className="w-8 h-8" />
      </div>
      <h1 className="text-2xl font-bold text-vault-brown">Page Not Found</h1>
      <p className="text-sm text-vault-muted max-w-md mt-2 mb-6">
        The financial page or account ledger record you are looking for does not exist or has been archived.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vault-brown hover:bg-vault-brown-600 text-white font-medium text-sm transition-all"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
}
