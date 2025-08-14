
import type { Metadata } from 'next';
import { Uncial_Antiqua, EB_Garamond } from 'next/font/google';
import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import { cn } from '@/lib/utils';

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
  title: 'FoundryFlow',
  description: 'Tri-Agent AI Orchestrator',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="h-full dark">
      <body className={cn("h-full antialiased", uncial.variable, garamond.variable)}>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
