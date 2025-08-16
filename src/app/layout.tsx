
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
         <header className="flex h-20 w-full items-center justify-center p-4 border-b border-border/50">
           <Link href="/" className="flex items-center gap-3">
              <ThothIcon className="size-10 text-primary" />
              <span className="font-headline text-4xl font-bold text-primary tracking-wider">
                FoundryFlow
              </span>
            </Link>
         </header>
        {children}
        <Toaster />
      </body>
    </html>
  );
}
