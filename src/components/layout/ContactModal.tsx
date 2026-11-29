'use client';

import React, { useState } from 'react';
import { 
  X, 
  Mail, 
  Phone, 
  MessageSquare, 
  Send, 
  CheckCircle2, 
  AlertCircle, 
  HelpCircle,
  Clock,
  ShieldCheck
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ContactModal({ isOpen, onClose }: ContactModalProps) {
  const { user } = useAuth();
  const [name, setName] = useState(user?.fullName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, subject, message }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        setErrorMsg(data.error || 'Failed to submit inquiry.');
      } else {
        setSuccessMsg(data.message || 'Thank you! Your message has been received.');
        setMessage('');
        setSubject('');
        window.dispatchEvent(new Event('vault-data-updated'));
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An error occurred while sending your message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-vault-brown/50 backdrop-blur-xs animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-dropdown border border-vault-border overflow-hidden max-h-[90vh] flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-labelledby="contact-modal-title"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-5 border-b border-vault-border flex items-center justify-between bg-vault-creamLight/60">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-vault-green/20 text-vault-green flex items-center justify-center">
              <HelpCircle className="w-5 h-5 text-vault-green-700" />
            </div>
            <div>
              <h2 id="contact-modal-title" className="text-base font-bold text-vault-brown">Student Support & Help</h2>
              <p className="text-xs text-vault-muted">Contact the POCKMATE team or report an issue</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-vault-subtle hover:text-vault-brown hover:bg-vault-cream transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Direct One-Click Channels */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* WhatsApp */}
            <a
              href="https://wa.me/919876543210?text=Hi%20POCKMATE%20Team%2C%20I%20need%20help%20with%20my%20wallet"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2.5 p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 transition-all text-left group"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-emerald-900 group-hover:underline">WhatsApp</p>
                <p className="text-[10px] text-emerald-700">Instant Chat</p>
              </div>
            </a>

            {/* Helpline Phone */}
            <a
              href="tel:+919876543210"
              className="flex items-center gap-2.5 p-3 rounded-2xl bg-vault-cream hover:bg-vault-cream/80 border border-vault-border transition-all text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-vault-brown text-white flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-vault-brown">Call Helpline</p>
                <p className="text-[10px] text-vault-muted truncate">+91 98765 43210</p>
              </div>
            </a>

            {/* Email Support */}
            <a
              href="mailto:support@pockmate.app"
              className="flex items-center gap-2.5 p-3 rounded-2xl bg-vault-cream hover:bg-vault-cream/80 border border-vault-border transition-all text-left"
            >
              <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-vault-brown">Domain Email</p>
                <p className="text-[10px] text-vault-muted truncate" title="support@pockmate.app">support@pockmate.app</p>
              </div>
            </a>
          </div>

          {/* Form */}
          <div className="pt-2 border-t border-vault-border/80">
            <h3 className="text-xs font-bold uppercase tracking-wider text-vault-subtle mb-3">
              Send us a direct message
            </h3>

            {successMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-start gap-2.5 animate-fade-in">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                <span>{successMsg}</span>
              </div>
            )}

            {errorMsg && (
              <div className="mb-4 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-start gap-2.5 animate-fade-in">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={e => setName(e.target.value)}
                    placeholder="e.g. Azenn"
                    className="w-full bg-vault-cream/50 focus:bg-white text-xs text-vault-text placeholder:text-vault-subtle px-3 py-2 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-vault-brown mb-1">
                    Reply Email
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="you@college.edu"
                    className="w-full bg-vault-cream/50 focus:bg-white text-xs text-vault-text placeholder:text-vault-subtle px-3 py-2 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">
                  Subject
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="e.g. Question about student auto-pay or bank statement"
                  className="w-full bg-vault-cream/50 focus:bg-white text-xs text-vault-text placeholder:text-vault-subtle px-3 py-2 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-vault-brown mb-1">
                  Message
                </label>
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Describe what you need help with..."
                  className="w-full bg-vault-cream/50 focus:bg-white text-xs text-vault-text placeholder:text-vault-subtle px-3 py-2 rounded-xl border border-vault-border focus:border-vault-brown focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5 text-[11px] text-vault-subtle">
                  <Clock className="w-3.5 h-3.5" />
                  <span>Avg reply: &lt; 24h</span>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-vault-green hover:bg-vault-green-600 active:scale-95 text-white font-semibold text-xs shadow-soft transition-all disabled:opacity-60"
                >
                  {submitting ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>Send Inquiry</span>
                      <Send className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
