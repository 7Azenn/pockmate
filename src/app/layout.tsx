import type { Metadata, Viewport } from 'next';
import './globals.css';
import { AppShell } from '@/components/layout/AppShell';
import { AuthProvider } from '@/context/AuthContext';

export const metadata: Metadata = {
  title: {
    default: 'POCKMATE — Your pocket money, in control.',
    template: '%s | POCKMATE',
  },
  description: 'Friendly · Smart · Student-first · Minimal. Centralized multi-bank student wallet manager for pocket money, campus expenses, UPI, and repayments.',
  applicationName: 'POCKMATE',
  authors: [{ name: 'POCKMATE Team' }],
  keywords: ['student wallet', 'pocket money tracker', 'campus expense manager', 'UPI tracker', 'multi-bank manager', 'hostel expenses'],
  creator: 'POCKMATE',
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: 'any' },
      { url: '/brand/pockmate-favicon.svg', type: 'image/svg+xml' },
      { url: '/brand/favicon-32x32.png', type: 'image/png', sizes: '32x32' },
      { url: '/brand/favicon-16x16.png', type: 'image/png', sizes: '16x16' },
    ],
    apple: [
      { url: '/brand/apple-touch-icon.png', sizes: '180x180', type: 'image/png' },
    ],
  },
  manifest: '/site.webmanifest',
};

export const viewport: Viewport = {
  themeColor: '#87A96B',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <AuthProvider>
          <AppShell>{children}</AppShell>
        </AuthProvider>
      </body>
    </html>
  );
}
