"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';

import { generateResponse } from '@/ai/flows/generate-response';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send } from 'lucide-react';

const chatSchema = z.object({
  prompt: z.string().min(1, 'Please enter a message.'),
});

type Message = {
  role: 'user' | 'model';
  text: string;
};

export default function ChatPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'Hark, seeker of knowledge. I am Thamun, the eternal scribe. How may I assist you on your creative quest?',
    },
  ]);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: {
      prompt: '',
    },
  });

  async function onSubmit(values: z.infer<typeof chatSchema>) {
    const userMessage: Message = { role: 'user', text: values.prompt };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);
    form.reset();

    try {
      let fullResponse = '';
      const modelMessage: Message = { role: 'model', text: '' };
      setMessages((prev) => [...prev, modelMessage]);

      await generateResponse({ prompt: values.prompt }, (chunk) => {
        fullResponse += chunk;
        setMessages((prev) =>
          prev.map((msg, i) =>
            i === prev.length - 1 ? { ...msg, text: fullResponse } : msg
          )
        );
      });
    } catch (error) {
      console.error('Generation failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to get a response. Please try again.',
        variant: 'destructive',
      });
       setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Card className="flex h-[calc(100vh-5rem)] w-full flex-col border-border/60 bg-card/80 shadow-2xl">
      <CardHeader className="flex flex-row items-center gap-4 p-4">
         <Image
            src="https://placehold.co/100x100.png"
            data-ai-hint="ancient goddess"
            alt="Portrait of Kheperos"
            width={80}
            height={80}
            className="rounded-full border-2 border-border"
          />
        <div>
            <h1 className="font-headline text-3xl text-primary">KHEPEROS</h1>
            <p className="text-sm text-muted-foreground">Conversing with Thamun, the Eternal Scribe</p>
        </div>
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 p-4 pt-0">
        <ScrollArea className="flex-1 rounded-md border border-border/60 bg-background/50 p-4">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 ${
                  message.role === 'user' ? 'justify-end' : ''
                }`}
              >
                {message.role === 'model' && (
                  <div className="h-8 w-8 shrink-0 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold font-headline text-lg">
                    T
                  </div>
                )}
                <div
                  className={`max-w-prose rounded-lg p-3 ${
                    message.role === 'user'
                      ? 'bg-primary/90 text-primary-foreground'
                      : 'bg-secondary'
                  }`}
                >
                  <p className="font-body text-base whitespace-pre-wrap">{message.text}</p>
                </div>
              </div>
            ))}
            {isLoading && messages[messages.length-1]?.role !== 'model' && (
              <div className="flex gap-3">
                 <div className="h-8 w-8 shrink-0 rounded-full bg-primary/20 text-primary flex items-center justify-center font-bold font-headline text-lg">
                    T
                  </div>
                <div className="bg-secondary rounded-lg p-3 flex items-center">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex items-start gap-4"
          >
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Textarea
                      placeholder="Type a message..."
                      className="min-h-0 resize-none border-border/60 bg-secondary focus-visible:ring-primary"
                      rows={2}
                      {...field}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                          e.preventDefault();
                          form.handleSubmit(onSubmit)();
                        }
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              size="lg"
              className="h-full"
              disabled={isLoading}
            >
              {isLoading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Send className="h-5 w-5" />
              )}
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
