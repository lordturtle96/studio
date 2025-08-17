
"use client";

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Send, Loader2, User, FileText, Settings } from 'lucide-react';
import type { Persona as PersonaId } from '@/lib/types';
import { v4 as uuidv4 } from 'uuid';
import { PersonaAvatar } from './PersonaAvatar';
import { EditorialPanel } from './EditorialPanel';

type Message = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    persona?: PersonaId;
    isStreaming?: boolean;
};

export function ChatUI() {
    const [messages, setMessages] = useState<Message[]>([
        { id: uuidv4(), role: 'assistant', content: "Greetings, seeker. I am Hypatia, your guide on the path of creation. Within this sanctum, your ideas will take form. Share your vision, your questions, or your scrolls, and together, we shall explore the wonders you wish to bring into being.", persona: 'hypatia' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [activePersona, setActivePersona] = useState<PersonaId>('hypatia');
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
        if (scrollAreaRef.current) {
            scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')!.scrollTop = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]')!.scrollHeight;
        }
    }, [messages]);


    const handleSend = async () => {
        if (!input.trim() || !sessionId) return;
        
        const userMessage: Message = { id: uuidv4(), role: 'user', content: input };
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
            const newPersona = data.handoff ? data.handoff.to : data.persona;
            setActivePersona(newPersona);

            const assistantMessage: Message = { id: uuidv4(), role: 'assistant', content: data.assistantText, persona: newPersona };
            
            setMessages(prev => [...prev, assistantMessage]);

        } catch (error) {
            console.error('Failed to send message:', error);
            const errorMessage: Message = { id: uuidv4(), role: 'assistant', content: `An error occurred: ${error instanceof Error ? error.message : 'Unknown error'}` };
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

    return (
        <div className="w-full max-w-7xl h-[95vh] flex shadow-2xl bg-stone-base/80 rounded-lg hieroglyph-border text-stone-text">
            {/* Left Sidebar */}
            <div className="w-20 bg-stone-base p-2 flex flex-col items-center gap-4 border-r border-stone-dark">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-stone-text hover:bg-stone-dark/50 hover:text-white">
                            <FileText className="h-7 w-7"/>
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="bg-stone-base w-[500px] sm:w-[540px] p-0 hieroglyph-border-inner border-r-4 border-stone-dark">
                         <EditorialPanel 
                             addMessage={addStreamingMessage}
                             updateMessage={updateStreamingMessage}
                             finalizeMessage={finalizeStreamingMessage}
                         />
                    </SheetContent>
                </Sheet>
                <Button variant="ghost" size="icon" className="text-stone-text hover:bg-stone-dark/50 hover:text-white">
                    <Settings className="h-7 w-7"/>
                </Button>
            </div>

            {/* Main Chat Panel */}
            <div className="flex-1 flex flex-col bg-papyrus-bg hieroglyph-border-inner">
                <header className="p-4 border-b border-stone-dark/30">
                    <h1 className="text-2xl font-bold text-center engraved-text">KHEPEROS</h1>
                </header>

                <div className="flex-1 p-0">
                    <ScrollArea className="h-full p-4" ref={scrollAreaRef}>
                        <div className="space-y-6">
                            {messages.map((msg, index) => (
                                <div key={index} className={`flex items-start gap-4 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                                    {msg.role === 'assistant' && (
                                        <div className={`flex flex-col gap-1.5 max-w-lg`}>
                                            <div className={`rounded-lg p-3 bg-stone-base/50 text-stone-text`}>
                                                <p className="text-sm font-body" style={{whiteSpace: 'pre-wrap'}}>{msg.content}</p>
                                            </div>
                                        </div>
                                    )}
                                    {msg.role === 'user' && (
                                      <>
                                        <div className={`flex flex-col gap-1.5 max-w-lg items-end`}>
                                            <div className={`rounded-lg p-3 bg-primary text-primary-foreground`}>
                                                <p className="text-sm font-body" style={{whiteSpace: 'pre-wrap'}}>{msg.content}</p>
                                            </div>
                                        </div>
                                        <div className="p-1.5 rounded-full bg-primary text-primary-foreground flex-shrink-0">
                                            <User className="w-6 h-6" />
                                        </div>
                                      </>
                                    )}
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex items-start gap-4">
                                     <div className="w-9 h-9 rounded-full bg-stone-dark flex items-center justify-center flex-shrink-0">
                                        <Loader2 className="w-5 h-5 animate-spin text-papyrus-bg" />
                                    </div>
                                    <div className="rounded-lg p-3 bg-stone-base/50 text-stone-text">
                                      <p className="text-sm font-body">{activePersona} is thinking...</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </ScrollArea>
                </div>

                <div className="p-4 border-t border-stone-dark/30">
                    <div className="relative w-full">
                        <Textarea
                            placeholder="Type a message..."
                            value={input}
                            onChange={handleInputChange}
                            onKeyPress={handleKeyPress}
                            className="pr-16 bg-stone-base/50 border-stone-dark focus:ring-primary text-stone-text"
                            rows={1}
                            disabled={isLoading}
                        />
                        <Button
                            type="submit"
                            size="icon"
                            className="absolute right-2 top-1/2 -translate-y-1/2 bg-transparent hover:bg-primary/80 text-stone-text hover:text-white"
                            onClick={handleSend}
                            disabled={isLoading || !input.trim()}
                        >
                            {isLoading ? <Loader2 className="animate-spin" /> : <Send />}
                        </Button>
                    </div>
                </div>
            </div>

             {/* Right Sidebar */}
             <div className="w-64 bg-stone-base p-4 flex flex-col items-center justify-center border-l border-stone-dark">
                <PersonaAvatar persona={activePersona} />
                <div className="mt-4 text-center">
                    <h2 className="text-xl engraved-text capitalize">{activePersona}</h2>
                    <p className="text-xs text-stone-text/70">The Face of Learning</p>
                </div>
            </div>
        </div>
    );
}
