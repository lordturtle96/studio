
"use client";

import Link from 'next/link';
import { ThothIcon } from '@/components/ui/thoth-icon';
import { Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-background">
       <header className="flex h-20 w-full max-w-5xl items-center justify-between p-4 border-b border-border/50">
         <Link href="/" className="flex items-center gap-3">
            <ThothIcon className="size-10 text-primary" />
            <span className="font-headline text-4xl font-bold text-primary tracking-wider">
              Kheperos
            </span>
          </Link>
          <Button variant="ghost" asChild>
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Home
            </Link>
          </Button>
       </header>
        <main className="flex flex-1 w-full justify-center p-4 md:p-6">
          {children}
        </main>
    </div>
  );
}
