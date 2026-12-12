import type { Metadata, Viewport } from 'next';
import { Inter } from 'next/font/google';
import type { ReactNode } from 'react';
import { Shell } from '@/components/shell';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  interactiveWidget: 'resizes-content',
  themeColor: '#fdfdfc',
};

export const metadata: Metadata = {
  title: { default: 'Work in progress', template: '%s · Work in progress' },
  robots: { index: false, follow: false },
};

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export default function RootLayout({ children }: { children: ReactNode }) {
  return <html lang="en" className={inter.variable}><body><Shell>{children}</Shell></body></html>;
}
