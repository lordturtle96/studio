"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import { generateWorldBuildingDetails } from '@/ai/flows/generate-world-building-details';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Wand, Loader2, Download, Copy, Sparkles } from 'lucide-react';

const worldFormSchema = z.object({
  genre: z.string().min(1, 'Genre is required.'),
  theme: z.string().min(1, 'Theme is required.'),
  details: z.string().min(1, 'Details to focus on are required.'),
  existingWorldInfo: z.string().optional(),
});

export default function WorldGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof worldFormSchema>>({
    resolver: zodResolver(worldFormSchema),
    defaultValues: { genre: '', theme: '', details: '', existingWorldInfo: '' },
  });

  async function onSubmit(values: z.infer<typeof worldFormSchema>) {
    setIsLoading(true);
    setGeneratedText('');
    try {
      await generateWorldBuildingDetails(values, (chunk) => {
        setGeneratedText(prev => prev + chunk);
      });
    } catch (error) {
      console.error('Generation failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate world details. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const downloadText = () => {
    if (!generatedText) return;
    const blob = new Blob([generatedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'world_details.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const copyText = () => {
    if (!generatedText) return;
    navigator.clipboard.writeText(generatedText).then(() => {
      toast({ title: 'Copied to clipboard!' });
    });
  };

  const sendToAligner = () => {
    if (!generatedText) return;
    localStorage.setItem('canon-forge-aligner-text', generatedText);
    router.push('/align');
  };

  const ResultEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
      <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
      <p className="font-medium">World Details</p>
      <p className="text-sm">Your generated world details will appear here.</p>
    </div>
  );

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">World Details</CardTitle>
          <CardDescription>Flesh out your universe by generating details about its core aspects.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="genre" render={({ field }) => (
                <FormItem>
                  <FormLabel>Genre</FormLabel>
                  <FormControl><Input placeholder="e.g., Grimdark Fantasy, Solarpunk" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="theme" render={({ field }) => (
                <FormItem>
                  <FormLabel>Theme</FormLabel>
                  <FormControl><Input placeholder="e.g., Post-apocalyptic, Magocratic" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="details" render={({ field }) => (
                <FormItem>
                  <FormLabel>Details to Focus On</FormLabel>
                  <FormControl><Input placeholder="e.g., Factions, magic systems, cities" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="existingWorldInfo" render={({ field }) => (
                <FormItem>
                  <FormLabel>Existing World Info (Optional)</FormLabel>
                  <FormControl><Textarea placeholder="Provide any existing lore to build upon..." {...field} rows={4} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand className="mr-2 h-4 w-4" />}
                Generate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">World Details</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 rounded-md border p-4 bg-muted/20 whitespace-pre-wrap font-mono text-sm min-h-[300px] has-[[data-state=empty]]:flex has-[[data-state=empty]]:items-center has-[[data-state=empty]]:justify-center">
            {isLoading && !generatedText ? (
              <div className="flex items-center justify-center h-full text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : generatedText ? (
              <p data-state="filled" className="animate-in fade-in">{generatedText}</p>
            ) : (
              <div data-state="empty"><ResultEmptyState /></div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="justify-end gap-2">
            <Button variant="outline" size="sm" onClick={copyText} disabled={!generatedText}><Copy className="mr-2 h-4 w-4" /> Copy</Button>
            <Button variant="outline" size="sm" onClick={downloadText} disabled={!generatedText}><Download className="mr-2 h-4 w-4" /> Download</Button>
            <Button size="sm" onClick={sendToAligner} disabled={!generatedText}><Wand className="mr-2 h-4 w-4" /> Align</Button>
        </CardFooter>
      </Card>
    </div>
  );
}
