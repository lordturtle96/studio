
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, Loader2, User, FileText, Settings, Bot } from 'lucide-react';
import type { Persona as PersonaId } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { PersonaAvatar } from './PersonaAvatar';
import { EditorialPanel } from './EditorialPanel';
import { CharacterPanel } from './CharacterPanel';
import { Sheet, SheetContent, SheetTrigger, SheetClose } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';

type Message = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    persona?: PersonaId;
    isStreaming?: boolean;
};

export function ChatUI() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [activePersona, setActivePersona] = useState<PersonaId>('hypatia');
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const [showWelcome, setShowWelcome] = useState(false);
    const [customInstructions, setCustomInstructions] = useState('');
    const { toast } = useToast();


    useEffect(() => {
        let storedSessionId = localStorage.getItem('foundryflow_session_id');
        if (!storedSessionId) {
            storedSessionId = uuidv4();
            localStorage.setItem('foundryflow_session_id', storedSessionId);
        }
        setSessionId(storedSessionId);

        const storedInstructions = localStorage.getItem('foundryflow_custom_instructions');
        if (storedInstructions) {
            setCustomInstructions(storedInstructions);
        }


        // Delayed initial message for animation
        setTimeout(() => {
            setMessages([
                 { id: uuidv4(), role: 'assistant', content: "Greetings, seeker. I am Hypatia, your guide on the path of creation. Within this sanctum, your ideas will take form. Share your vision, your questions, or your scrolls, and together, we shall explore the wonders you wish to bring into being.", persona: 'hypatia' }
            ]);
            setShowWelcome(true);
        }, 500);

    }, []);

    const handleSaveInstructions = (newInstructions: string) => {
        setCustomInstructions(newInstructions);
        localStorage.setItem('foundryflow_custom_instructions', newInstructions);
        toast({
            title: "Wisdom Received",
            description: "Your custom instructions have been saved and will guide the scribe.",
        });
    };

    useEffect(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
            if (viewport) {
                viewport.scrollTop = viewport.scrollHeight;
            }
        }
    }, [messages]);


    const handleSend = async () => {
        if (!input.trim() || !sessionId) return;
        
        const userMessage: Message = { id: uuidv4(), role: 'user', content: input };
        const newMessages = [...messages, userMessage];
        setMessages(newMessages);
        const currentInput = input;
        setInput('');
        setIsLoading(true);

        const assistantMsgId = addStreamingMessage({
            role: 'assistant',
            content: '',
            persona: activePersona,
        });

        try {
            const response = await fetch('/api/chat', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    messages: newMessages.map(m => ({role: m.role, content: m.content})),
                    customInstructions: customInstructions
                }),
            });

            if (!response.ok || !response.body) {
                const errorData = await response.json();
                throw new Error(errorData.error || 'API request failed');
            }
            
            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                const chunk = decoder.decode(value, { stream: true });
                updateStreamingMessage(assistantMsgId, chunk);
            }

        } catch (error) {
            console.error('Failed to send message:', error);
            updateStreamingMessage(assistantMsgId, `An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}`);
        } finally {
            finalizeStreamingMessage(assistantMsgId);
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
    
    const addStreamingMessage = (message: Omit<Message, 'id' | 'isStreaming'>) => {
        const messageId = uuidv4();
        const newMessage: Message = {
            ...message,
            id: messageId,
            isStreaming: true,
        };
        setMessages(prev => [...prev, newMessage]);
        return messageId;
    };
    
    const updateStreamingMessage = (id: string, chunk: string) => {
        setMessages(prev =>
            prev.map(m => (m.id === id ? { ...m, content: m.content + chunk } : m))
        );
    };
    
    const finalizeStreamingMessage = (id: string) => {
        setMessages(prev =>
            prev.map(m => (m.id === id ? { ...m, isStreaming: false } : m))
        );
    };
    
    const addBotMessage = (content: string) => {
        const newMessage: Message = {
            id: uuidv4(),
            role: 'assistant',
            content: content,
            persona: 'hypatia',
            isStreaming: false,
        };
        setMessages(prev => [...prev, newMessage]);
    };

    return (
        <div className="flex h-full w-full flex-col items-center justify-center p-4 sm:p-6 md:p-8">
            <div className="flex h-full w-full max-w-4xl flex-1 flex-col rounded-lg border bg-card shadow-lg">
                <div className="flex-1 p-0">
                    <ScrollArea className="h-full p-4 sm:p-6" ref={scrollAreaRef}>
                        <div className={cn("mx-auto max-w-3xl space-y-8", showWelcome ? 'fade-in-up' : 'opacity-0')}>
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex items-start gap-4`}>
                                    <div className="flex-shrink-0">
                                      {msg.role === 'assistant' ? (
                                          <PersonaAvatar persona={msg.persona || 'hypatia'} isSmall={true} />
                                      ) : (
                                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                              <User className="h-5 w-5" />
                                          </div>
                                      )}
                                    </div>
                                    
                                    <div className="flex-1 rounded-lg border bg-background p-3.5 shadow-sm">
                                        <p className="text-base leading-relaxed" style={{whiteSpace: 'pre-wrap'}}>{msg.content}</p>

                                    </div>
                                </div>
                            ))}
                            {isLoading && messages[messages.length - 1]?.isStreaming && (
                                <div className="flex items-start gap-4">
                                     <div className="flex-shrink-0">
                                        <PersonaAvatar persona={activePersona} isSmall={true} />
                                     </div>
                                    <div className="flex-1 rounded-lg border bg-background p-3.5 shadow-sm">
                                      <p className="text-base text-muted-foreground">
                                          <Loader2 className="w-4 h-4 mr-2 inline-block animate-spin text-primary" />
                                          {messages[messages.length - 1].content}
                                      </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                <div className="border-t bg-card p-4 sm:p-6">
                    <div className="relative mx-auto max-w-3xl">
                         <div className="absolute left-2 top-1/2 -translate-y-1/2 flex items-center">
                           <Sheet>
                                <SheetTrigger asChild>
                                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                                        <FileText className="h-5 w-5"/>
                                        <span className="sr-only">Editorial Review</span>
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-[500px] sm:w-[540px] border-r bg-card p-0">
                                     <EditorialPanel 
                                         addMessage={addStreamingMessage}
                                         updateMessage={updateStreamingMessage}
                                         finalizeMessage={finalizeStreamingMessage}
                                     />
                                </SheetContent>
                            </Sheet>
                            <Sheet>
                                <SheetTrigger asChild>
                                     <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
                                        <Settings className="h-5 w-5"/>
                                        <span className="sr-only">Settings & Tools</span>
                                    </Button>
                                </SheetTrigger>
                                <SheetContent side="left" className="w-[500px] sm:w-[540px] border-r bg-card p-0">
                                    <CharacterPanel
                                        addBotMessage={addBotMessage}
                                        customInstructions={customInstructions}
                                        onSaveInstructions={handleSaveInstructions}
                                    />
                                </SheetContent>
                            </Sheet>
                        </div>
                        <Textarea
                            placeholder="Message Hypatia..."
                            value={input}
                            onChange={handleInputChange}
                            onKeyPress={handleKeyPress}
                            className="resize-none rounded-full border-2 bg-background py-3 pl-24 pr-20 shadow-sm focus:border-primary focus:ring-primary"
                            rows={1}
                            disabled={isLoading}
                        />
                        <Button
                            type="submit"
                            size="icon"
                            className="absolute right-3 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                        >
                            <Send className="h-5 w-5"/>
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
