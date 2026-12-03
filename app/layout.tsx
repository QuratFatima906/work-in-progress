import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { Shell } from '@/components/shell';
import './globals.css';

export const metadata: Metadata = {
  title: { default: 'Marketing Learning Dashboard', template: '%s · Marketing Learning Dashboard' },
  robots: { index: false, follow: false },
};

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={inter.variable}><body><Shell>{children}</Shell></body></html>;
}
