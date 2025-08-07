"use client";

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

import { alignLlmOutput } from '@/ai/flows/llm-alignment-tool';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Wand, Loader2, Download, Copy, Sparkles } from 'lucide-react';

const tunerFormSchema = z.object({
  initialOutput: z.string().min(1, 'Initial output cannot be empty.'),
  feedback: z.string().min(1, 'Feedback is required to refine the output.'),
  guidance: z.string().optional(),
});

export default function TunerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const { toast } = useToast();

  const form = useForm<z.infer<typeof tunerFormSchema>>({
    resolver: zodResolver(tunerFormSchema),
    defaultValues: { initialOutput: '', feedback: '', guidance: '' },
  });

  useEffect(() => {
    const textToAlign = localStorage.getItem('canon-forge-aligner-text');
    if (textToAlign) {
      form.setValue('initialOutput', textToAlign);
      // Optional: clear the item after use
      // localStorage.removeItem('canon-forge-aligner-text');
    }
  }, [form]);

  async function onSubmit(values: z.infer<typeof tunerFormSchema>) {
    setIsLoading(true);
    setGeneratedText('');
    try {
      await alignLlmOutput(values, (chunk) => {
        setGeneratedText(prev => prev + chunk);
      });
    } catch (error) {
      console.error('Tuning failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to tune content. Please try again.',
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
    a.download = 'tuned_output.txt';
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
  
  const ResultEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
      <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
      <p className="font-medium">Tuned Result</p>
      <p className="text-sm">Your tuned and refined content will appear here.</p>
    </div>
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl">AI Tuner</CardTitle>
              <CardDescription>Provide feedback to tune the AI's output with your vision.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="initialOutput" render={({ field }) => (
                <FormItem>
                  <FormLabel>Initial Output</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Paste content from another generator here..." className="resize-none h-32 bg-muted/20" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="feedback" render={({ field }) => (
                <FormItem>
                  <FormLabel>Feedback</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., 'Make the tone more somber', 'The character should be less trusting.'" className="resize-none" {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="guidance" render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Guidance (Optional)</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., 'Focus on their childhood trauma', 'Incorporate elements of cosmic horror.'" className="resize-none" {...field} rows={3} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand className="mr-2 h-4 w-4" />}
                Tune
              </Button>
            </CardFooter>
          </Card>
        </div>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">Tuned Result</CardTitle>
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
          </CardFooter>
        </Card>
      </form>
    </Form>
  );
}
