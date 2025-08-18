
"use client";

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, Wand2, Save, X } from 'lucide-react';
import { generateCharacter } from '@/ai/flows/generate-character';
import type { CharacterGenerationResult } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { SheetClose } from '@/components/ui/sheet';
import { Separator } from '@/components/ui/separator';

type CharacterPanelProps = {
    addBotMessage: (content: string) => void;
    customInstructions: string;
    onSaveInstructions: (instructions: string) => void;
};

export function CharacterPanel({ addBotMessage, customInstructions, onSaveInstructions }: CharacterPanelProps) {
    const [prompt, setPrompt] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();
    const [instructions, setInstructions] = useState(customInstructions);

    useEffect(() => {
        setInstructions(customInstructions);
    }, [customInstructions]);

    const handleGenerate = async () => {
        if (!prompt.trim()) {
            toast({
                variant: 'destructive',
                title: 'Missing Prompt',
                description: 'Please provide a prompt for the character.',
            });
            return;
        }

        setIsLoading(true);
        const closeButton = document.querySelector('#character-panel-close-button');
        if (closeButton instanceof HTMLElement) {
            closeButton.click();
        }

        try {
            const result: CharacterGenerationResult = await generateCharacter({ 
                prompt,
                customInstructions: instructions,
            });

            const characterMarkdown = `
### Character Generated: ${result.name}

**Race:** ${result.race}
**Class:** ${result.characterClass}

**Personality:**
${result.personality}

**Backstory:**
${result.backstory}
            `;
            addBotMessage(characterMarkdown);

        } catch (error) {
            console.error('Error generating character:', error);
            const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
            toast({
                variant: 'destructive',
                title: 'Character Generation Failed',
                description: errorMessage,
            });
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSave = () => {
        onSaveInstructions(instructions);
    };

    return (
        <div className="flex h-full flex-col bg-background p-4 text-foreground">
            <header className="relative mb-4 border-b pb-4 text-center">
                <h2 className="font-headline text-2xl font-bold">Scribe's Tools</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Provide instructions and generate concepts.
                </p>
                <SheetClose asChild>
                    <Button variant="ghost" size="icon" className="absolute top-0 right-0" id="character-panel-close-button">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </Button>
                </SheetClose>
            </header>

            <ScrollArea className="flex-1 pr-2">
                <div className="space-y-6">
                    {/* Custom Instructions Section */}
                    <div>
                        <h3 className="font-headline text-lg font-semibold mb-2">Custom Instructions</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                            Guide the scribe's tone, style, and memory. This context will be remembered across all conversations.
                        </p>
                        <Textarea
                            placeholder="e.g., 'My project is a sci-fi novel.' or 'Always respond in a cheerful and optimistic tone.'"
                            value={instructions}
                            onChange={(e) => setInstructions(e.target.value)}
                            className="h-32 text-base"
                        />
                        <Button onClick={handleSave} className="mt-3 w-full">
                            <Save className="mr-2 h-4 w-4" />
                            Save Instructions
                        </Button>
                    </div>

                    <Separator />

                    {/* Character/PTO Generator Section */}
                    <div>
                        <h3 className="font-headline text-lg font-semibold mb-2">Concept Generator</h3>
                        <p className="text-sm text-muted-foreground mb-3">
                            Use this tool to generate ideas for characters, items, or Print-on-Demand products based on a prompt and your custom instructions.
                        </p>
                        <Textarea
                            placeholder="Enter a prompt, e.g., 'A grizzled dwarf blacksmith with a secret sorrow' or 'A t-shirt design for cat lovers who also like space.'"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            className="h-24 text-base"
                        />
                    </div>
                </div>
            </ScrollArea>
            
            <footer className="mt-4 pt-4 border-t">
                 <Button
                    onClick={handleGenerate}
                    disabled={isLoading || !prompt.trim()}
                    className="w-full text-lg py-6"
                >
                    {isLoading ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                        <Wand2 className="mr-2 h-5 w-5" />
                    )}
                    {isLoading ? 'Generating...' : 'Generate Concept'}
                </Button>
            </footer>
        </div>
    );
}
