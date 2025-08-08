
"use client";

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Wand2, ScrollText, BookOpen, BrainCircuit } from 'lucide-react';
import { useState, useEffect } from 'react';
import { ThothIcon } from '@/components/ui/thoth-icon';

export default function Home() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <ThothIcon className="size-8 text-primary" />
          <h1 className="text-3xl font-bold font-headline">Kemet</h1>
        </div>
        <Button asChild>
          <Link href="/character">Enter The Thoth Interface</Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16">
        <div className="relative mb-8">
           <h2 className="text-5xl md:text-7xl font-bold font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
            Converse with the Scribe
          </h2>
        </div>
        <p className="max-w-2xl text-lg md:text-xl text-muted-foreground mb-12">
         Your ultimate AI companion for creative and academic writing. From brainstorming to final revisions, Kemet's Thoth interface brings your imagination to life.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl w-full">
          <FeatureCard icon={<BrainCircuit className="h-8 w-8" />} title="Generate Ideas" description="Converse with Thamun to brainstorm new concepts and outlines." />
          <FeatureCard icon={<ScrollText className="h-8 w-8" />} title="Editorial Review" description="Submit your drafts for detailed, AI-powered editorial suggestions." />
          <FeatureCard icon={<BookOpen className="h-8 w-8" />} title="Explore History" description="Ask about ancient Egypt, Sumer, and the deep lore of history." />
          <FeatureCard icon={<Wand2 className="h-8 w-8" />} title="Refine Your Work" description="Align AI generations to your unique creative vision with precision." />
        </div>
      </main>

      <footer className="container mx-auto px-4 py-6 text-center text-muted-foreground">
        <p>&copy; {year ? year : ''} Kemet. All rights reserved.</p>
      </footer>
    </div>
  );
}

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode; title: string; description: string; }) => (
  <div className="flex flex-col items-center p-6 bg-card rounded-lg shadow-lg border border-border/50 h-full">
    <div className="p-3 mb-4 rounded-full bg-primary/10 text-primary">
      {icon}
    </div>
    <h3 className="text-xl font-bold font-headline mb-2">{title}</h3>
    <p className="text-muted-foreground text-sm">{description}</p>
  </div>
);

    