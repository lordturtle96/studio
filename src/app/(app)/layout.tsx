
"use client";

import { usePathname } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { MessageSquare, Settings, FileText } from "lucide-react";
import Link from 'next/link';
import { ThothIcon } from '@/components/ui/thoth-icon';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div className="flex min-h-screen w-full flex-col items-center bg-background">
       <header className="flex h-20 w-full max-w-5xl items-center justify-center p-4">
         <Link href="/character" className="flex items-center gap-3">
            <ThothIcon className="size-10 text-primary" />
            <span className="font-headline text-3xl font-bold text-primary">
              Kemet
            </span>
          </Link>
       </header>
        <main className="flex flex-1 w-full justify-center p-4 md:p-6">
          {children}
        </main>
    </div>
  );
}

    