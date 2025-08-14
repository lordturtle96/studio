
"use client";

import React, { useState } from 'react';
import { PersonaBadge } from '@/components/PersonaBadge';
import { ProgressRail } from '@/components/ProgressRail';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardFooter } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, Bot, User } from 'lucide-react';
import type { PersonaId, Phase } from '@/lib/types';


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

    const handleSend = async () => {
        if (!input.trim()) return;
        
        const userMessage: Message = { role: 'user', content: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        // Simulate API call to the orchestrator
        setTimeout(() => {
            // This is where you would call your API:
            // const response = await processUserMessage({ sessionId: '...', userText: input });
            // For now, we'll simulate a response from the next agent.

            let nextPersona: PersonaId = 'hypatia';
            let nextPhase: Phase = 'design';
            let responseContent = "This is a simulated response from Hypatia, focusing on design specifications."

            if (currentPhase === 'design') {
                nextPersona = 'hectae';
                nextPhase = 'manufacturing';
                responseContent = "Handoff to Hectae. I will now analyze the design for manufacturability, focusing on Bill of Materials and process flow."
            } else if (currentPhase === 'manufacturing') {
                nextPersona = 'hella';
                nextPhase = 'scaling';
                responseContent = "Handoff to Hella. I will outline a go-to-market strategy and key performance indicators for scaling."
            } else {
                 nextPersona = 'hypatia';
                 nextPhase = 'design';
                 responseContent = "Cycle complete. Handoff back to Hypatia for a new design phase."
            }
            
            const assistantMessage: Message = { role: 'assistant', content: responseContent, persona: nextPersona };
            setMessages(prev => [...prev, assistantMessage]);
            setCurrentPhase(nextPhase);
            setIsLoading(false);

        }, 1500);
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

            <CardContent className="flex-1 p-0">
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
                                        <p className="text-sm">{msg.content}</p>
                                    </div>
                                </div>
                                {msg.role === 'user' && (
                                     <div className="p-1.5 rounded-full bg-primary text-primary-foreground">
                                        <User className="w-6 h-6" />
                                    </div>
                                )}
                            </div>
                        ))}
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
