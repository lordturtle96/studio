"use client";

import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { Sparkles, Wand, ScrollText, Globe, Users } from 'lucide-react';
import { useState, useEffect } from 'react';

export default function Home() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="container mx-auto px-4 py-6 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <Wand className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline">CanonForge</h1>
        </div>
        <Button asChild>
          <Link href="/character">Enter The Forge</Link>
        </Button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center text-center px-4 py-16">
        <div className="relative mb-8">
          <Sparkles className="absolute -top-10 -left-10 h-16 w-16 text-accent opacity-30 animate-pulse" />
          <Sparkles className="absolute -bottom-10 -right-10 h-16 w-16 text-primary opacity-30 animate-pulse delay-500" />
          <h2 className="text-5xl md:text-7xl font-bold font-headline bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary">
            Craft Worlds with AI
          </h2>
        </div>
        <p className="max-w-2xl text-lg md:text-xl text-muted-foreground mb-12">
          Your ultimate companion for creating rich, detailed worlds. From character concepts to sprawling plotlines, CanonForge brings your imagination to life.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl w-full">
          <FeatureCard icon={<Users className="h-8 w-8" />} title="Characters" description="Generate unique characters with rich backstories and motivations." />
          <FeatureCard icon={<ScrollText className="h-8 w-8" />} title="Plots" description="Weave intricate plot outlines with compelling arcs and twists." />
          <FeatureCard icon={<Globe className="h-8 w-8" />} title="Worlds" description="Build entire universes with distinct cultures, geography, and history." />
          <FeatureCard icon={<Wand className="h-8 w-8" />} title="Refine" description="Align AI generations to your unique creative vision with precision." />
        </div>
      </main>

      <footer className="container mx-auto px-4 py-6 text-center text-muted-foreground">
        <p>&copy; {year ? year : new Date().getFullYear()} CanonForge. All rights reserved.</p>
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
