
"use client";

import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Image from 'next/image';
import Markdown from 'react-markdown';

import { generateResponse } from '@/ai/flows/generate-response';
import { generateEditorialSuggestions } from '@/ai/flows/generate-editorial-suggestions';
import { generateCharacter } from '@/ai/flows/generate-character';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardFooter, CardTitle, CardDescription } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormMessage, FormLabel } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Send, Settings, FileText, Wand2, PlusSquare } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


const chatSchema = z.object({
  prompt: z.string().min(1, 'Please enter a message.'),
});

const editorialSchema = z.object({
    projectType: z.string(),
    documentText: z.string().min(1, 'Please enter some content to analyze.'),
});

const characterSchema = z.object({
    prompt: z.string().min(1, 'Please describe the character.'),
});

type Message = {
  role: 'user' | 'model';
  text: string;
};

export default function ChatPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'model',
      text: 'Hark, seeker of knowledge. I am Thamun, the eternal scribe. How may I assist you on your creative quest? Or, present your writings through the "Files" panel for my editorial review.',
    },
  ]);

  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<z.infer<typeof chatSchema>>({
    resolver: zodResolver(chatSchema),
    defaultValues: {
      prompt: '',
    },
  });
  
  const editorialForm = useForm<z.infer<typeof editorialSchema>>({
    resolver: zodResolver(editorialSchema),
    defaultValues: {
        projectType: 'book',
        documentText: '',
    },
  });

  const characterForm = useForm<z.infer<typeof characterSchema>>({
    resolver: zodResolver(characterSchema),
    defaultValues: {
        prompt: '',
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type.startsWith('text/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          const text = e.target?.result as string;
          editorialForm.setValue('documentText', text);
          toast({
            title: 'File Loaded',
            description: `${file.name} has been loaded into the text area.`,
          });
        };
        reader.readAsText(file);
      } else {
        toast({
            title: 'Unsupported File Type',
            description: 'Please upload a plain text file (.txt, .md). Support for other formats is coming soon.',
            variant: 'destructive',
        });
      }
    }
  };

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

  async function onAnalyzeSubmit(values: z.infer<typeof editorialSchema>) {
    setSheetOpen(false);
    const userMessage: Message = { role: 'user', text: `(Submitted for analysis: ${values.projectType})` };
    setMessages((prev) => [...prev, userMessage]);
    setIsAnalyzing(true);

    try {
      let fullResponse = '';
      const modelMessage: Message = { role: 'model', text: '' };
      setMessages((prev) => [...prev, modelMessage]);

      await generateEditorialSuggestions(values, (chunk) => {
        fullResponse += chunk;
        setMessages((prev) =>
          prev.map((msg, i) =>
            i === prev.length - 1 ? { ...msg, text: fullResponse } : msg
          )
        );
      });
    } catch (error) {
      console.error('Analysis failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to analyze the document. Please try again.',
        variant: 'destructive',
      });
      setMessages((prev) => prev.slice(0, -1));
    } finally {
      setIsAnalyzing(false);
      editorialForm.reset();
    }
  }

  async function onCharacterSubmit(values: z.infer<typeof characterSchema>) {
    const userMessage: Message = { role: 'user', text: `(Summoning character: ${values.prompt})` };
    setMessages((prev) => [...prev, userMessage]);
    setIsCreating(true);

    try {
        const character = await generateCharacter(values);
        const characterText = `
### ${character.name}
**Race:** ${character.race} | **Class:** ${character.characterClass}
***
**Personality:** ${character.personality}
***
**Backstory:** ${character.backstory}
        `;
        const modelMessage: Message = { role: 'model', text: characterText };
        setMessages((prev) => [...prev, modelMessage]);
    } catch (error) {
      console.error('Character creation failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to create the character. Please try again.',
        variant: 'destructive',
      });
      setMessages((prev) => prev.slice(0, -1));
    } finally {
        setIsCreating(false);
        characterForm.reset();
    }
  }


  return (
    <Card className="w-full max-w-3xl flex h-full flex-col border-border/60 bg-card/80 shadow-2xl shadow-primary/10">
      <CardHeader className="flex flex-col items-center gap-4 p-4 border-b-2 border-border/60">
         <Image
            src="https://placehold.co/120x120/2c2520/e4dcd3.png"
            data-ai-hint="pharaoh portrait stone"
            alt="Portrait of the Scribe"
            width={120}
            height={120}
            className="rounded-lg border-2 border-border"
          />
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-4 p-4 pt-4">
        <ScrollArea className="flex-1 rounded-md bg-background/50 p-4 min-h-[400px]">
          <div className="space-y-6">
            {messages.map((message, index) => (
              <div
                key={index}
                className={`flex gap-3 text-lg ${
                  message.role === 'user' ? 'justify-end' : ''
                }`}
              >
                <div
                  className={`max-w-prose rounded-lg p-3 font-body prose prose-invert prose-p:my-0 prose-headings:my-2 prose-ul:my-2 prose-li:my-0 prose-headings:text-foreground prose-strong:text-foreground/90 ${
                    message.role === 'user'
                      ? 'bg-primary/90 text-primary-foreground'
                      : 'bg-secondary'
                  }`}
                >
                  <Markdown>{message.text}</Markdown>
                </div>
              </div>
            ))}
            {(isLoading || isAnalyzing || isCreating) && (
              <div className="flex gap-3 text-lg">
                <div className="bg-secondary rounded-lg p-3 flex items-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin text-primary" />
                  <p>{isAnalyzing ? 'Analyzing your text...' : isCreating ? 'Summoning...' : 'Thinking...'}</p>
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(onSubmit)}
            className="flex items-center gap-2"
          >
            <FormField
              control={form.control}
              name="prompt"
              render={({ field }) => (
                <FormItem className="flex-1">
                  <FormControl>
                    <Textarea
                      placeholder="Message Thamun..."
                      className="min-h-0 resize-none text-base border-border/60 bg-secondary focus-visible:ring-primary"
                      rows={1}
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
              size="icon"
              className="h-10 w-10"
              disabled={isLoading || isAnalyzing || isCreating}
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
       <CardFooter className="flex justify-center items-center p-4 border-t-2 border-border/60 gap-4">
        <TooltipProvider>

            <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <SheetTrigger asChild>
                            <Button variant="outline" size="icon" aria-label="Files">
                                <FileText className="h-5 w-5"/>
                            </Button>
                        </SheetTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Editorial Review</p>
                    </TooltipContent>
                </Tooltip>
                <SheetContent side="left" className="w-full sm:w-3/4 md:w-1/2 lg:w-1/3 bg-background border-border/60">
                    <SheetHeader>
                        <SheetTitle className="font-headline text-primary text-2xl">Editorial Review</SheetTitle>
                        <SheetDescription>
                            Present your writings for analysis. I shall review them and offer my wisdom.
                        </SheetDescription>
                    </SheetHeader>
                    <div className="py-4">
                        <Form {...editorialForm}>
                            <form onSubmit={editorialForm.handleSubmit(onAnalyzeSubmit)} className="space-y-6">
                               <FormField
                                  control={editorialForm.control}
                                  name="projectType"
                                  render={({ field }) => (
                                    <FormItem>
                                       <Select onValueChange={field.onChange} defaultValue={field.value}>
                                           <FormControl>
                                               <SelectTrigger className="bg-secondary border-border/60 focus:ring-primary">
                                                   <SelectValue placeholder="Select a project type..." />
                                               </SelectTrigger>
                                           </FormControl>
                                           <SelectContent className="bg-secondary border-border/60">
                                               <SelectItem value="book">Book</SelectItem>
                                               <SelectItem value="research-paper">Research Paper</SelectItem>
                                               <SelectItem value="blog-post">Blog Post</SelectItem>
                                               <SelectItem value="dnd-campaign">D&D Campaign</SelectItem>
                                               <SelectItem value="screenplay">Screenplay</SelectItem>
                                           </SelectContent>
                                       </Select>
                                       <FormMessage />
                                    </FormItem>
                                  )}
                                />

                                <FormItem>
                                    <FormLabel>Upload Document</FormLabel>
                                    <FormControl>
                                        <Input 
                                            type="file" 
                                            className="bg-secondary border-border/60 focus-visible:ring-primary" 
                                            accept=".txt,.md"
                                            ref={fileInputRef}
                                            onChange={handleFileChange}
                                        />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>

                                <FormField
                                    control={editorialForm.control}
                                    name="documentText"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormControl>
                                                <Textarea 
                                                    placeholder="Paste your document here, or upload a file above..." 
                                                    className="min-h-[300px] bg-secondary border-border/60 focus-visible:ring-primary"
                                                    {...field} 
                                                />
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <Button type="submit" className="w-full" disabled={isAnalyzing || isLoading || isCreating}>
                                    {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                                    Analyze with AI
                                </Button>
                            </form>
                        </Form>
                    </div>
                </SheetContent>
            </Sheet>

            <AlertDialog>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <AlertDialogTrigger asChild>
                            <Button variant="outline" size="icon" aria-label="Create Character">
                                <PlusSquare className="h-5 w-5"/>
                            </Button>
                        </AlertDialogTrigger>
                    </TooltipTrigger>
                    <TooltipContent>
                        <p>Create Character</p>
                    </TooltipContent>
                </Tooltip>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle className="font-headline text-primary text-2xl">Breathe Life into Being</AlertDialogTitle>
                        <AlertDialogDescription>
                            Describe the essence of the character you wish to summon. Provide a concept, a role, or a simple feeling.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <Form {...characterForm}>
                        <form id="character-form" onSubmit={characterForm.handleSubmit(onCharacterSubmit)} className="space-y-6">
                            <FormField
                                control={characterForm.control}
                                name="prompt"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormControl>
                                            <Input 
                                                placeholder="e.g., A stoic dwarven warrior exiled from his mountain home" 
                                                className="bg-secondary border-border/60 focus-visible:ring-primary"
                                                {...field} 
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </form>
                    </Form>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <Button type="submit" form="character-form" disabled={isCreating}>
                            {isCreating ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand2 className="mr-2 h-4 w-4" />}
                            Summon
                        </Button>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Tooltip>
                <TooltipTrigger asChild>
                    <Button variant="outline" size="icon" aria-label="Settings">
                        <Settings className="h-5 w-5"/>
                    </Button>
                </TooltipTrigger>
                <TooltipContent>
                    <p>Settings</p>
                </TooltipContent>
            </Tooltip>
            
        </TooltipProvider>
       </CardFooter>
    </Card>
  );
}

    