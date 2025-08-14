
"use client";

import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';
import { ThothIcon } from '@/components/ui/thoth-icon';

export default function LandingPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8 bg-background text-foreground">
       <div className="flex items-center gap-3 mb-8">
          <ThothIcon className="size-12 text-primary" />
          <span className="font-headline text-5xl font-bold text-primary tracking-wider">
            Kheperos
          </span>
        </div>
        <p className="text-center text-lg text-foreground/80 max-w-2xl mb-12 font-body">
            Choose your path. Engage with a powerful tri-agent AI orchestrator to bring your product ideas to life, or enter the creative sandbox to collaborate directly with a single, specialized scribe.
        </p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full max-w-4xl">
        <Card className="bg-card/80 border-border/60 hover:border-primary/50 transition-all transform hover:scale-[1.02]">
           <CardHeader>
            <CardTitle className="font-headline text-primary text-3xl">FoundryFlow</CardTitle>
            <CardDescription className="font-body text-base">
                A multi-agent system (Hypatia, Hectae, Hella) that guides your product from design and manufacturing to scaling. Ideal for complex, end-to-end projects.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/foundry">
                <Button className="w-full font-body">
                    Launch Orchestrator <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>
          </CardContent>
        </Card>
        <Card className="bg-card/80 border-border/60 hover:border-primary/50 transition-all transform hover:scale-[1.02]">
           <CardHeader>
            <CardTitle className="font-headline text-primary text-3xl">Creative Sandbox</CardTitle>
            <CardDescription className="font-body text-base">
                Engage directly with Thamun, the eternal scribe. Perfect for brainstorming, content generation, character creation, and editorial review.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <Link href="/character">
                <Button className="w-full font-body">
                    Enter Sandbox <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
