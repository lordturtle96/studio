
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { PersonaBadge } from '@/components/PersonaBadge';
import { ProgressRail } from '@/components/ProgressRail';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, Bot, User } from 'lucide-react';
import type { PersonaId, Phase } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';

// The 'uuid' package is required for session ID generation.
// Let's add it to dependencies.

type Message = {
    role: 'user' | 'assistant';
    content: string;
    persona?: PersonaId;
};

export function ChatUI() {
    const [messages, setMessages] = useState<Message[]>([
        { role: 'assistant', content: "I am Hypatia, a product designer and research-first ideator. Let's begin crafting your idea. What problem are we solving?", persona: 'hypatia' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [currentPhase, setCurrentPhase] = useState<Phase>('design');
    const [sessionId, setSessionId] = useState<string | null>(null);
    const scrollAreaRef = useRef<HTMLDivElement>(null);


    useEffect(() => {
        let storedSessionId = localStorage.getItem('foundryflow_session_id');
        if (!storedSessionId) {
            storedSessionId = uuidv4();
            localStorage.setItem('foundryflow_session_id', storedSessionId);
        }
        setSessionId(storedSessionId);
    }, []);

    useEffect(() => {
        // Auto-scroll to bottom
        if (scrollAreaRef.current) {
            scrollAreaRef.current.scrollTo({
                top: scrollAreaRef.current.scrollHeight,
                behavior: 'smooth',
            });
        }
    }, [messages]);


    const handleSend = async () => {
        if (!input.trim() || !sessionId) return;
        
        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ sessionId, userText: currentInput }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'API request failed');
            }

            const data = await response.json();

            const assistantMessage: Message = { role: 'assistant', content: data.assistantText, persona: data.handoff ? data.handoff.to : data.persona };
            
            if (data.handoff) {
                 const handoffMessage: Message = { role: 'assistant', content: `*Handoff from ${data.handoff.from} to ${data.handoff.to}: ${data.handoff.rationale}*`, persona: data.handoff.to };
                 setMessages(prev => [...prev, handoffMessage, assistantMessage]);
            } else {
                 setMessages(prev => [...prev, assistantMessage]);
            }
            setCurrentPhase(data.phase);

        } catch (error) {
            console.error('Failed to send message:', error);
            const errorMessage: Message = { role: 'assistant', content: `An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}` };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setInput(e.target.value);
    };

    const handleKeyPress = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    return (
        <Card className="w-full h-[90vh] flex flex-col shadow-2xl">
            <CardHeader className="border-b p-4">
                <h1 className="text-2xl font-bold text-center">FoundryFlow</h1>
                <ProgressRail currentPhase={currentPhase} />
            </CardHeader>

            <CardContent className="flex-1 p-0" ref={scrollAreaRef}>
                <ScrollArea className="h-full p-4">
                    <div className="space-y-6">
                        {messages.map((msg, index) => (
                            <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                {msg.role === 'assistant' && (
                                    <div className="p-1.5 rounded-full bg-secondary">
                                        <Bot className="w-6 h-6 text-secondary-foreground" />
                                    </div>
                                )}
                                <div className={`flex flex-col gap-1.5 max-w-lg ${msg.role === 'user' ? 'items-end' : ''}`}>
                                    {msg.persona && <PersonaBadge persona={msg.persona} />}
                                    <div className={`rounded-lg p-3 ${msg.role === 'user' ? 'bg-primary text-primary-foreground' : 'bg-secondary'}`}>
                                        <p className="text-sm" style={{whiteSpace: 'pre-wrap'}}>{msg.content}</p>
                                    </div>
                                </div>
                                {msg.role === 'user' && (
                                     <div className="p-1.5 rounded-full bg-primary text-primary-foreground">
                                        <User className="w-6 h-6" />
                                    </div>
                                )}
                            </div>
                        ))}
                         {isLoading && (
                            <div className="flex items-start gap-4">
                                <div className="p-1.5 rounded-full bg-secondary">
                                    <Bot className="w-6 h-6 text-secondary-foreground" />
                                </div>
                                <div className="rounded-lg p-3 bg-secondary">
                                    <Loader2 className="w-6 h-6 animate-spin text-primary" />
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollArea>
            </CardContent>

            <CardFooter className="p-4 border-t">
                <div className="relative w-full">
                    <Textarea
                        placeholder="Message FoundryFlow..."
                        value={input}
                        onChange={handleInputChange}
                        onKeyPress={handleKeyPress}
                        className="pr-16 min-h-0"
                        rows={1}
                        disabled={isLoading}
                    />
                    <Button
                        type="submit"
                        size="icon"
                        className="absolute right-2 top-1/2 -translate-y-1/2"
                        onClick={handleSend}
                        disabled={isLoading || !input.trim()}
                    >
                        {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                    </Button>
                </div>
            </CardFooter>
        </Card>
    );
}

