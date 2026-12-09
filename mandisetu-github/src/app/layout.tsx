import type { Metadata } from 'next';
import './globals.css';
import { MandiProvider } from '@/context/MandiContext';
import { AppShell } from '@/components/AppShell';

export const metadata: Metadata = {
  title: 'MANDISETU — AI Agriculture & Market Intelligence Platform',
  description:
    'Empowering Indian farmers with AI-driven mandi price intelligence, statistical forecasting, weather risk insights, net profit calculation, and collective selling.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased selection:bg-emerald-200 selection:text-emerald-950">
        <MandiProvider>
          <AppShell>{children}</AppShell>
        </MandiProvider>
      </body>
    </html>
  );
}
