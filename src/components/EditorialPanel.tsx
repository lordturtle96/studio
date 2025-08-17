
"use client";

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, BookCheck } from 'lucide-react';
import { generateEditorialSuggestions } from '@/ai/flows/generate-editorial-suggestions';
import { useToast } from '@/hooks/use-toast';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"


type EditorialPanelProps = {
    addMessage: (message: { role: 'assistant'; content: string; persona: 'hypatia' | 'hectae' | 'hella' }) => string;
    updateMessage: (id: string, chunk: string) => void;
    finalizeMessage: (id: string) => void;
};


export function EditorialPanel({ addMessage, updateMessage, finalizeMessage }: EditorialPanelProps) {
    const [documentText, setDocumentText] = useState('');
    const [projectType, setProjectType] = useState('Book');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();


    const handleAnalyze = async () => {
        if (!documentText.trim()) {
            toast({
                variant: 'destructive',
                title: 'No Text Provided',
                description: 'Please paste or type the document text before analyzing.',
            });
            return;
        }

        setIsLoading(true);
        const messageId = addMessage({
            role: 'assistant',
            content: '',
            persona: 'hypatia', // Thamun's persona
        });

        try {
            await generateEditorialSuggestions(
                { projectType, documentText },
                (chunk) => {
                    updateMessage(messageId, chunk);
                }
            );
        } catch (error) {
            console.error('Error analyzing document:', error);
            updateMessage(messageId, `An error occurred while analyzing the document: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            finalizeMessage(messageId);
            setIsLoading(false);
        }
    };


    return (
        <div className="flex h-full flex-col bg-background p-4 text-foreground">
            <header className="mb-4 border-b pb-4">
                <h2 className="font-headline text-2xl font-bold text-center">Editorial Review</h2>
                <p className="text-center text-sm text-muted-foreground mt-1">
                    Present your writings for analysis and feedback.
                </p>
            </header>
            
            <div className="flex items-center gap-4 mb-4">
                <label htmlFor="project-type" className="font-bold text-sm">Project Type:</label>
                <Select value={projectType} onValueChange={setProjectType}>
                    <SelectTrigger id="project-type" className="w-[180px]">
                        <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Book">Book</SelectItem>
                        <SelectItem value="Short Story">Short Story</SelectItem>
                        <SelectItem value="Blog Post">Blog Post</SelectItem>
                        <SelectItem value="Research Paper">Research Paper</SelectItem>
                        <SelectItem value="Script">Script</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            <div className="flex-1 flex flex-col border-t-2 border-b-2 border-border/50 py-4">
                <label htmlFor="document-text" className="font-bold text-sm mb-2">Document Text:</label>
                <ScrollArea className="flex-1 rounded-md border bg-muted/30 p-2">
                    <Textarea
                        id="document-text"
                        placeholder="Paste your document text here..."
                        value={documentText}
                        onChange={(e) => setDocumentText(e.target.value)}
                        className="h-full w-full resize-none bg-transparent border-none focus-visible:ring-0"
                        rows={20}
                        disabled={isLoading}
                    />
                </ScrollArea>
            </div>

            <footer className="mt-4">
                <Button
                    onClick={handleAnalyze}
                    disabled={isLoading || !documentText.trim()}
                    className="w-full text-lg py-6"
                >
                    {isLoading ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                        <BookCheck className="mr-2 h-5 w-5" />
                    )}
                    {isLoading ? 'Analyzing...' : 'Analyze with Scribe'}
                </Button>
            </footer>
        </div>
    );
}
