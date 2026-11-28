'use client';

import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';
import { QuickActionsModal } from './QuickActionsModal';
import { PinLockScreen } from './PinLockScreen';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [quickActionTab, setQuickActionTab] = useState<'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account'>('expense');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleOpenQuickActions = (tab: 'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account' = 'expense') => {
    setQuickActionTab(tab);
    setQuickActionsOpen(true);
  };

  const handleLockApp = () => {
    sessionStorage.removeItem('vault_unlocked');
    window.location.reload();
  };

  return (
    <PinLockScreen>
      <div className="min-h-screen flex bg-vault-bg text-vault-text">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Mobile Navigation Drawer */}
        <MobileNav
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onOpenQuickActions={handleOpenQuickActions}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0">
          <Header
            onOpenQuickActions={handleOpenQuickActions}
            onToggleMobileMenu={() => setMobileMenuOpen(true)}
            onLockApp={handleLockApp}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto animate-fade-in">
            {children}
          </main>

          <Footer />
        </div>

        {/* Global Quick Actions Modal */}
        <QuickActionsModal
          isOpen={quickActionsOpen}
          onClose={() => setQuickActionsOpen(false)}
          defaultTab={quickActionTab}
          onSuccess={() => {
            // Trigger custom event or page refresh to reload ledger data
            window.dispatchEvent(new Event('vault-data-updated'));
          }}
        />
      </div>
    </PinLockScreen>
  );
}
