'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { Footer } from './Footer';
import { MobileNav } from './MobileNav';
import { QuickActionsModal } from './QuickActionsModal';
import { PinLockScreen } from './PinLockScreen';
import { ContactModal } from './ContactModal';
import { motion, AnimatePresence } from 'framer-motion';
import { gentleEase } from '@/lib/animations';

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [quickActionTab, setQuickActionTab] = useState<'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account'>('expense');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  const isAuthPage = pathname === '/login' || pathname === '/register';

  useEffect(() => {
    const handleOpenContact = () => setContactModalOpen(true);
    window.addEventListener('open-contact-modal', handleOpenContact);
    return () => window.removeEventListener('open-contact-modal', handleOpenContact);
  }, []);

  useEffect(() => {
    if (!loading && !user && !isAuthPage) {
      router.push('/login');
    }
  }, [loading, user, isAuthPage, router]);

  const handleOpenQuickActions = (tab: 'income' | 'expense' | 'transfer' | 'advance' | 'repayment' | 'account' = 'expense') => {
    setQuickActionTab(tab);
    setQuickActionsOpen(true);
  };

  const handleLockApp = () => {
    sessionStorage.removeItem('vault_unlocked');
    window.location.reload();
  };

  if (isAuthPage) {
    return <>{children}</>;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-vault-bg flex flex-col items-center justify-center p-4">
        <div className="w-12 h-12 rounded-2xl bg-vault-cream flex items-center justify-center p-2 border border-vault-border shadow-soft animate-pulse">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/pockmate-icon.svg" alt="POCKMATE" className="w-full h-full object-contain" />
        </div>
        <p className="mt-4 text-xs font-semibold text-vault-brown animate-pulse">Loading student wallet...</p>
      </div>
    );
  }

  return (
    <PinLockScreen>
      <div className="min-h-screen flex bg-vault-bg text-vault-text overflow-x-hidden">
        {/* Desktop Sidebar */}
        <Sidebar />

        {/* Mobile Navigation Drawer */}
        <MobileNav
          isOpen={mobileMenuOpen}
          onClose={() => setMobileMenuOpen(false)}
          onOpenQuickActions={handleOpenQuickActions}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0 pb-16 lg:pb-0 overflow-x-hidden">
          <Header
            onOpenQuickActions={handleOpenQuickActions}
            onToggleMobileMenu={() => setMobileMenuOpen(true)}
            onLockApp={handleLockApp}
          />

          <motion.main
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, ease: gentleEase }}
            className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto"
          >
            {children}
          </motion.main>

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

        {/* Global Contact & Support Modal */}
        <ContactModal
          isOpen={contactModalOpen}
          onClose={() => setContactModalOpen(false)}
        />
      </div>
    </PinLockScreen>
  );
}
