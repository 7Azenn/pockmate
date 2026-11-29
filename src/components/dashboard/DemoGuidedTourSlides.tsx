'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  Landmark,
  ArrowLeftRight,
  Zap,
  HandCoins,
  Target,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  X,
  Play,
  RotateCcw,
  Smartphone,
  Wallet,
  Building,
  Building2,
  PiggyBank,
  Check
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AnimatedProgressBar } from '@/components/common/AnimatedProgressBar';

interface DemoGuidedTourSlidesProps {
  userName?: string;
  onDismiss?: () => void;
}

export function DemoGuidedTourSlides({ userName = 'Ankit Kumar', onDismiss }: DemoGuidedTourSlidesProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);
  const [isMinimized, setIsMinimized] = useState(false);

  const slides = [
    // Slide 1: 6 Bank Accounts
    {
      id: 'accounts',
      badge: 'Step 1 of 5 • Multi-Bank Isolation',
      icon: Landmark,
      color: 'from-emerald-600 to-teal-700',
      iconBg: 'bg-emerald-500/20 text-emerald-300',
      title: '6 Isolated Student Accounts & Physical Cash',
      subtitle: 'Kotak Pocket Money • SBI College • Canara Reserve • PNB Fund • Jio UPI • Cash in Hand',
      content:
        'Mixing college fee money with daily canteen UPI is how students run out of cash by the 15th. POCKMATE keeps all 6 accounts completely isolated in real-time, giving you separate passbooks while calculating your true combined student net worth (₹19,300).',
      callout: [
        { label: 'Kotak (₹6,800)', desc: 'Pocket allowance' },
        { label: 'SBI (₹4,500)', desc: 'Fees & scholarship' },
        { label: 'Canara (₹3,000)', desc: 'Emergency backup' },
        { label: 'PNB (₹2,200)', desc: 'Exam & project fund' },
        { label: 'Jio (₹1,650)', desc: 'Daily campus UPI' },
        { label: 'Cash (₹1,150)', desc: 'Notes in pocket' },
      ],
      linkText: 'Inspect 6 Accounts',
      linkHref: '/accounts',
    },
    // Slide 2: Real Spending vs Transfers
    {
      id: 'transfers',
      badge: 'Step 2 of 5 • The Golden Ledger Rule',
      icon: ArrowLeftRight,
      color: 'from-blue-600 to-indigo-700',
      iconBg: 'bg-blue-500/20 text-blue-300',
      title: 'Real Spending vs. Internal Transfers',
      subtitle: 'Moving money from Kotak to Jio UPI is NEVER counted as an expense',
      content:
        'When you move ₹1,500 from Kotak into your Jio UPI account, you have not spent a single rupee — you just moved money between your own pockets. POCKMATE classifies this as an Internal Transfer so your monthly spending reports stay 100% accurate without fake expense spikes.',
      visual: {
        type: 'transfer',
        from: 'Kotak Mahindra (Allowance)',
        to: 'Jio Payments Bank (UPI)',
        amount: '₹1,500',
        note: 'Zero expense recorded • Net worth remains unchanged',
      },
      linkText: 'View Transfers Ledger',
      linkHref: '/transfers',
    },
    // Slide 3: Monthly Auto-Pay Mandates
    {
      id: 'autopay',
      badge: 'Step 3 of 5 • Fixed Commitments',
      icon: Zap,
      color: 'from-amber-600 to-orange-700',
      iconBg: 'bg-amber-500/20 text-amber-300',
      title: 'Automated Monthly Commitments (Auto-Pay)',
      subtitle: 'Hostel Mess Fee (₹3,300) + Dual SIM Recharges (₹349 + ₹349)',
      content:
        'Fixed student costs eat up over half of your monthly pocket money right away. POCKMATE puts these recurring commitments on autopilot. In Ankit’s account, your mess fee (₹3,300) and dual SIMs (₹349+₹349) are pre-scheduled with 1-tap execution so you never forget payment deadlines.',
      visual: {
        type: 'autopay',
        items: [
          { name: 'Hostel Mess Fee', amount: '₹3,300/mo', date: '5th of month' },
          { name: 'Jio SIM 1 (2GB/day)', amount: '₹349/mo', date: '7th of month' },
          { name: 'Airtel SIM 2 (Backup)', amount: '₹349/mo', date: '7th of month' },
        ],
      },
      linkText: 'Manage Auto-Pay Mandates',
      linkHref: '/recurring',
    },
    // Slide 4: Repayments & Advances
    {
      id: 'repayments',
      badge: 'Step 4 of 5 • Advances & Borrowing',
      icon: HandCoins,
      color: 'from-purple-600 to-vault-brown',
      iconBg: 'bg-purple-500/20 text-purple-300',
      title: 'Repayment Manager: Inter-Account Advances',
      subtitle: '₹600 repaid of ₹1,200 fest advance • 50% settled with animated progress bar',
      content:
        'Need to borrow ₹1,200 from your Canara emergency reserve for college fest expenses, or lend cash to a classmate? Record it as a Repayable Advance. When returned in installments, POCKMATE replenishes the lending account without falsely counting it as new income.',
      visual: {
        type: 'repayment',
        progress: 50,
        lent: 'Canara Emergency Reserve',
        borrowed: 'Jio UPI Fest Advance',
        detail: '₹600 repaid • ₹600 remaining',
      },
      linkText: 'Open Repayment Manager',
      linkHref: '/repayments',
    },
    // Slide 5: Budgets & Warning Caps
    {
      id: 'budgets',
      badge: 'Step 5 of 5 • Smart Spending Caps',
      icon: Target,
      color: 'from-rose-600 to-amber-700',
      iconBg: 'bg-rose-500/20 text-rose-300',
      title: 'Smart Budgets & Real-Time Alert Thresholds',
      subtitle: '75% Warning • 90% Alert • 100% Exceeded Cap Notifications',
      content:
        'Never go broke before the month ends. POCKMATE continuously tracks your category spending against monthly caps. Notice how Ankit’s Food & Canteen budget is currently at 97% alert while Books and Snacks remain safe and green.',
      visual: {
        type: 'budget',
        items: [
          { name: 'Food & Canteen', pct: 97, color: 'bg-vault-orange', alert: '90% Alert' },
          { name: 'Books & Study', pct: 68, color: 'bg-vault-green', alert: 'Normal' },
          { name: 'Mobile Recharge', pct: 87, color: 'bg-amber-500', alert: '75% Warning' },
          { name: 'Snacks & Chai', pct: 28, color: 'bg-vault-green', alert: 'Safe' },
        ],
      },
      linkText: 'Check Monthly Budgets',
      linkHref: '/budgets',
      isFinal: true,
    },
  ];

  const handleNext = () => {
    if (currentSlide < slides.length - 1) {
      setDirection(1);
      setCurrentSlide(prev => prev + 1);
    } else {
      triggerFinish();
    }
  };

  const handlePrev = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(prev => prev - 1);
    }
  };

  const triggerFinish = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#87A96B', '#D5851F', '#5A3E2B', '#FAF8F5'],
      });
    } catch (e) {
      // ignore
    }
    if (onDismiss) onDismiss();
    else setIsMinimized(true);
  };

  const active = slides[currentSlide];
  const Icon = active.icon;

  if (isMinimized) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="p-3.5 rounded-2xl bg-gradient-to-r from-vault-brown to-[#3E2A1E] text-white flex items-center justify-between shadow-soft border border-vault-border"
      >
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-vault-green shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-xs font-bold leading-tight">Student Tour for {userName}</p>
            <p className="text-[10px] text-vault-cream/70 leading-tight">Interactive 5-slide guide to student wallet management</p>
          </div>
        </div>
        <button
          onClick={() => setIsMinimized(false)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-bold transition-all shadow-xs active:scale-95"
        >
          <Play className="w-3.5 h-3.5 fill-current" />
          <span>Resume Tour</span>
        </button>
      </motion.div>
    );
  }

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 30 : -30,
      opacity: 0,
    }),
    center: {
      x: 0,
      opacity: 1,
      transition: {
        x: { type: 'spring', stiffness: 350, damping: 30 },
        opacity: { duration: 0.25 },
      },
    },
    exit: (direction: number) => ({
      x: direction < 0 ? 30 : -30,
      opacity: 0,
      transition: {
        x: { type: 'spring', stiffness: 350, damping: 30 },
        opacity: { duration: 0.2 },
      },
    }),
  };

  return (
    <div className="relative rounded-3xl bg-gradient-to-br from-vault-brown via-[#463122] to-[#2D1F16] text-white shadow-card border border-vault-border overflow-hidden">
      {/* Top Banner Ribbon */}
      <div className="px-5 sm:px-7 py-3.5 bg-black/20 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-vault-green animate-pulse" />
          <span className="text-[11px] font-bold uppercase tracking-wider text-vault-cream/80">
            Interactive Walkthrough • Demo Mode for {userName}
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Step Dots */}
          <div className="hidden sm:flex items-center gap-1.5 mr-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                onClick={() => {
                  setDirection(idx > currentSlide ? 1 : -1);
                  setCurrentSlide(idx);
                }}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === currentSlide
                    ? 'w-6 bg-vault-green'
                    : 'w-2 bg-white/30 hover:bg-white/60'
                }`}
                title={`Jump to ${s.title}`}
              />
            ))}
          </div>

          <button
            onClick={() => setIsMinimized(true)}
            className="p-1.5 rounded-lg text-vault-cream/60 hover:text-white hover:bg-white/10 transition-colors"
            title="Minimize Tour"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Carousel Area */}
      <div className="p-5 sm:p-7 min-h-[310px] flex flex-col justify-between">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={active.id}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            className="space-y-4"
          >
            {/* Header info */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-11 h-11 rounded-2xl ${active.iconBg} flex items-center justify-center shrink-0 shadow-inner`}>
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/10 text-vault-cream inline-block mb-1">
                    {active.badge}
                  </span>
                  <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white leading-tight">
                    {active.title}
                  </h3>
                  <p className="text-xs text-vault-green font-medium mt-0.5">
                    {active.subtitle}
                  </p>
                </div>
              </div>

              <span className="text-xs font-mono font-bold text-vault-cream/50 shrink-0">
                {currentSlide + 1} / {slides.length}
              </span>
            </div>

            {/* Description Paragraph */}
            <p className="text-xs sm:text-sm text-vault-cream/90 leading-relaxed max-w-3xl">
              {active.content}
            </p>

            {/* Visual Interactive Panels for Each Slide */}
            {active.callout && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 pt-1">
                {active.callout.map((c, i) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white/5 border border-white/10 text-center">
                    <p className="text-xs font-bold text-vault-cream leading-tight">{c.label}</p>
                    <p className="text-[10px] text-vault-cream/60 leading-tight mt-0.5">{c.desc}</p>
                  </div>
                ))}
              </div>
            )}

            {active.visual?.type === 'transfer' && (
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 font-bold text-xs">
                    {active.visual.from}
                  </div>
                  <ArrowRight className="w-4 h-4 text-vault-green shrink-0 animate-pulse" />
                  <div className="px-3 py-1.5 rounded-xl bg-blue-500/20 text-blue-300 font-bold text-xs">
                    {active.visual.to}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-bold text-sm text-vault-green">{active.visual.amount}</span>
                  <span className="text-[11px] text-vault-cream/70 font-medium">({active.visual.note})</span>
                </div>
              </div>
            )}

            {active.visual?.type === 'autopay' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                {(active.visual.items as any[])?.map((it: any, i: number) => (
                  <div key={i} className="p-3 rounded-xl bg-white/5 border border-white/10 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-white">{it.name}</p>
                      <p className="text-[10px] text-vault-cream/60">Scheduled: {it.date}</p>
                    </div>
                    <span className="font-mono font-bold text-xs text-vault-orange">{it.amount}</span>
                  </div>
                ))}
              </div>
            )}

            {active.visual?.type === 'repayment' && (
              <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-vault-cream">{active.visual.detail}</span>
                  <span className="font-mono font-bold text-vault-green">{active.visual.progress}% Repaid</span>
                </div>
                <AnimatedProgressBar
                  value={active.visual.progress || 50}
                  barClassName="bg-vault-green"
                  heightClass="h-2.5"
                  bgClass="bg-white/10"
                  delay={0.1}
                />
                <p className="text-[10px] text-vault-cream/60">
                  {active.visual.lent} lent to {active.visual.borrowed}
                </p>
              </div>
            )}

            {active.visual?.type === 'budget' && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                {(active.visual.items as any[])?.map((b: any, i: number) => (
                  <div key={i} className="p-2.5 rounded-xl bg-white/5 border border-white/10 space-y-1.5">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="font-bold text-white truncate">{b.name}</span>
                      <span className="font-mono text-vault-cream/80">{b.pct}%</span>
                    </div>
                    <AnimatedProgressBar
                      value={b.pct}
                      barClassName={b.color}
                      heightClass="h-1.5"
                      bgClass="bg-white/10"
                      delay={0.05 * (i + 1)}
                    />
                    <span className="text-[9px] font-bold uppercase tracking-wider block text-vault-cream/60">
                      {b.alert}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Footer Navigation Buttons */}
        <div className="pt-4 mt-2 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Link
            href={active.linkHref}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-vault-green hover:underline"
          >
            <span>{active.linkText}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            <button
              onClick={handlePrev}
              disabled={currentSlide === 0}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 disabled:opacity-30 disabled:hover:bg-white/10 text-xs font-semibold text-white transition-all active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Back</span>
            </button>

            {currentSlide < slides.length - 1 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-bold transition-all shadow-soft active:scale-95"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={triggerFinish}
                className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-vault-green hover:bg-vault-green-600 text-white text-xs font-bold transition-all shadow-soft active:scale-95 animate-pulse"
              >
                <Check className="w-4 h-4" />
                <span>Start Using POCKMATE</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
