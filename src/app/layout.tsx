
import type { Metadata } from 'next';
import { Uncial_Antiqua, EB_Garamond } from 'next/font/google';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';
import { ThothIcon } from '@/components/ui/thoth-icon';
import Link from 'next/link';

const uncial = Uncial_Antiqua({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-headline',
  weight: '400'
});

const garamond = EB_Garamond({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-body',
});

export const metadata: Metadata = {
  title: 'Kheperos',
  description: 'AI Creative Partner',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full">
      <body className={cn("h-full antialiased", uncial.variable, garamond.variable)}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
