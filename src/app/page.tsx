
"use client";

import { ChatUI } from '@/components/ChatUI';

export default function FoundryPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-background text-foreground">
      <div className="w-full max-w-4xl">
        <ChatUI />
      </div>
    </main>
  );
}
