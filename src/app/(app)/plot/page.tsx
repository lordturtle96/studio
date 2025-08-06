"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';

import { generatePlotOutline } from '@/ai/flows/generate-plot-outline';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Wand, Loader2, Download, Copy, Sparkles } from 'lucide-react';

const plotFormSchema = z.object({
  genre: z.string().min(1, 'Genre is required.'),
  theme: z.string().min(1, 'Theme is required.'),
  characters: z.string().min(1, 'Characters description is required.'),
  setting: z.string().min(1, 'Setting is required.'),
  additionalDetails: z.string().optional(),
});

export default function PlotGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof plotFormSchema>>({
    resolver: zodResolver(plotFormSchema),
    defaultValues: { genre: '', theme: '', characters: '', setting: '', additionalDetails: '' },
  });

  async function onSubmit(values: z.infer<typeof plotFormSchema>) {
    setIsLoading(true);
    setGeneratedText('');
    try {
      await generatePlotOutline(values, (chunk) => {
        setGeneratedText(prev => prev + chunk);
      });
    } catch (error) {
      console.error('Generation failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate plot outline. Please try again.',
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
    a.download = 'plot_outline.txt';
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
      <p className="font-medium">Plot Outline</p>
      <p className="text-sm">Your generated plot outline will appear here.</p>
    </div>
  );

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Story Details</CardTitle>
          <CardDescription>Provide the core elements of your story to generate a plot outline.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField control={form.control} name="genre" render={({ field }) => (
                <FormItem>
                  <FormLabel>Genre</FormLabel>
                  <FormControl><Input placeholder="e.g., High Fantasy, Dystopian Sci-Fi" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="theme" render={({ field }) => (
                <FormItem>
                  <FormLabel>Theme</FormLabel>
                  <FormControl><Input placeholder="e.g., The cost of power, found family" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="characters" render={({ field }) => (
                <FormItem>
                  <FormLabel>Characters</FormLabel>
                  <FormControl><Textarea placeholder="Describe your main characters..." {...field} rows={3} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="setting" render={({ field }) => (
                <FormItem>
                  <FormLabel>Setting</FormLabel>
                  <FormControl><Textarea placeholder="Describe the story's setting..." {...field} rows={3} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="additionalDetails" render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Details (Optional)</FormLabel>
                  <FormControl><Textarea placeholder="Any specific plot points or twists?" {...field} rows={2} /></FormControl>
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
          <CardTitle className="font-headline">Plot Outline</CardTitle>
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
