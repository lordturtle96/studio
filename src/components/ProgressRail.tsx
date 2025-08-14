
import React from 'react';
import type { Phase } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CheckCircle2, Circle, Loader2 } from 'lucide-react';

const phases: { id: Phase; name: string }[] = [
    { id: 'design', name: 'Design' },
    { id: 'manufacturing', name: 'Manufacturing' },
    { id: 'scaling', name: 'Scaling' },
];

export function ProgressRail({ currentPhase }: { currentPhase: Phase }) {
    const currentIndex = phases.findIndex(p => p.id === currentPhase);

    return (
        <div className="w-full pt-4">
            <div className="relative flex items-center justify-between w-full max-w-md mx-auto">
                <div className="absolute top-1/2 -translate-y-1/2 w-full h-1 bg-secondary rounded-full" />
                <div 
                    className="absolute top-1/2 -translate-y-1/2 h-1 bg-primary rounded-full transition-all duration-500" 
                    style={{ width: `${(currentIndex / (phases.length -1)) * 100}%` }}
                />

                {phases.map((phase, index) => {
                    const isCompleted = index < currentIndex;
                    const isActive = index === currentIndex;

                    return (
                        <div key={phase.id} className="z-10 flex flex-col items-center gap-2">
                             <div className={cn(
                                "flex items-center justify-center w-8 h-8 rounded-full transition-colors duration-500",
                                isCompleted ? 'bg-primary text-primary-foreground' : 'bg-secondary text-secondary-foreground',
                                isActive && 'bg-primary ring-4 ring-primary/30'
                            )}>
                                {isCompleted ? <CheckCircle2 className="w-5 h-5" /> : isActive ? <Loader2 className="w-5 h-5 animate-spin"/> : <Circle className="w-5 h-5"/>}
                            </div>
                            <p className={cn(
                                "text-xs font-semibold transition-colors duration-500",
                                isActive || isCompleted ? 'text-primary' : 'text-muted-foreground'
                            )}>
                                {phase.name}
                            </p>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
