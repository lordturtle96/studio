
"use client";

import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Loader2, BookCheck, Upload, FileText, X } from 'lucide-react';
import { generateEditorialSuggestions } from '@/ai/flows/generate-editorial-suggestions';
import { useToast } from '@/hooks/use-toast';
import { useDropzone, Accept } from 'react-dropzone';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from '@/lib/utils';
import { SheetClose } from '@/components/ui/sheet';


type EditorialPanelProps = {
    addMessage: (message: { role: 'assistant'; content: string; persona: 'hypatia' | 'hectae' | 'hella' }) => string;
    updateMessage: (id: string, chunk: string) => void;
    finalizeMessage: (id: string) => void;
};

const acceptedFileTypes: Accept = {
    'text/plain': ['.txt'],
    'text/markdown': ['.md'],
    'text/csv': ['.csv'],
};

export function EditorialPanel({ addMessage, updateMessage, finalizeMessage }: EditorialPanelProps) {
    const [files, setFiles] = useState<File[]>([]);
    const [projectType, setProjectType] = useState('Book');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const onDrop = useCallback((acceptedFiles: File[]) => {
        setFiles(prev => [...prev, ...acceptedFiles]);
    }, []);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: acceptedFileTypes,
    });

    const removeFile = (fileToRemove: File) => {
        setFiles(prev => prev.filter(file => file !== fileToRemove));
    };

    const handleAnalyze = async () => {
        if (files.length === 0) {
            toast({
                variant: 'destructive',
                title: 'No Documents Provided',
                description: 'Please upload one or more documents before analyzing.',
            });
            return;
        }

        setIsLoading(true);
        
        // This is a bit of a hack. We find the close button and click it programmatically.
        // A better solution might involve passing a close function from the parent.
        const closeButton = document.querySelector('#editorial-panel-close-button');
        if (closeButton instanceof HTMLElement) {
             closeButton.click();
        }

        const messageId = addMessage({
            role: 'assistant',
            content: '',
            persona: 'hypatia', // Thamun's persona
        });

        try {
            const fileContents = await Promise.all(
                files.map(file => file.text())
            );
            const documentText = fileContents.join('\n\n---\n\n');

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
            setFiles([]);
        }
    };


    return (
        <div className="flex h-full flex-col bg-background p-4 text-foreground">
            <header className="relative mb-4 border-b pb-4 text-center">
                <h2 className="font-headline text-2xl font-bold">Editorial Review</h2>
                <p className="text-sm text-muted-foreground mt-1">
                    Present your writings for analysis and feedback.
                </p>
                <SheetClose asChild>
                    <Button variant="ghost" size="icon" className="absolute top-0 right-0" id="editorial-panel-close-button">
                        <X className="h-5 w-5" />
                        <span className="sr-only">Close</span>
                    </Button>
                </SheetClose>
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
                <label className="font-bold text-sm mb-2">Upload Documents:</label>
                <div {...getRootProps()} className={cn("flex-1 flex flex-col items-center justify-center rounded-md border-2 border-dashed bg-muted/30 p-4 text-center cursor-pointer transition-colors", isDragActive && "border-primary bg-primary/10")}>
                    <input {...getInputProps()} />
                    <Upload className="w-10 h-10 text-muted-foreground mb-2"/>
                    {isDragActive ? (
                        <p>Drop the files here ...</p>
                    ) : (
                        <p>Drag 'n' drop files here, or click to select files</p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">Supports .txt, .md, and .csv files</p>
                </div>

                {files.length > 0 && (
                     <div className="mt-4">
                        <h3 className="font-bold text-sm mb-2">Selected Files:</h3>
                        <ScrollArea className="h-32 rounded-md border bg-muted/30 p-2">
                           <ul className="space-y-2">
                                {files.map((file, i) => (
                                    <li key={i} className="flex items-center justify-between text-sm bg-background p-2 rounded-md">
                                        <div className="flex items-center gap-2 truncate">
                                            <FileText className="w-4 h-4" />
                                            <span className="truncate">{file.name}</span>
                                        </div>
                                        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => removeFile(file)}>
                                            <X className="w-4 h-4"/>
                                        </Button>
                                    </li>
                                ))}
                            </ul>
                        </ScrollArea>
                    </div>
                )}
            </div>

            <footer className="mt-4">
                 <Button
                    onClick={handleAnalyze}
                    disabled={isLoading || files.length === 0}
                    className="w-full text-lg py-6"
                >
                    {isLoading ? (
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    ) : (
                        <BookCheck className="mr-2 h-5 w-5" />
                    )}
                    {isLoading ? 'Analyzing...' : `Analyze ${files.length} File(s)`}
                </Button>
            </footer>
        </div>
    );
}
