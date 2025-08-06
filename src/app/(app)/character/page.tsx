"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

import { generateCharacterConcept, GenerateCharacterConceptOutput } from '@/ai/flows/generate-character-concept';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Wand, Loader2, Download, Copy, Sparkles, Image as ImageIcon } from 'lucide-react';

const characterFormSchema = z.object({
  genre: z.string().min(1, 'Please select a genre.'),
  description: z.string().optional(),
});

export default function CharacterGeneratorPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<GenerateCharacterConceptOutput | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof characterFormSchema>>({
    resolver: zodResolver(characterFormSchema),
    defaultValues: {
      genre: '',
      description: '',
    },
  });

  async function onSubmit(values: z.infer<typeof characterFormSchema>) {
    setIsLoading(true);
    setResult(null);
    try {
      const response = await generateCharacterConcept(values);
      setResult(response);
    } catch (error) {
      console.error('Generation failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate character concept. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const generatedText = result?.characterConcept || '';

  const downloadText = () => {
    if (!generatedText) return;
    const blob = new Blob([generatedText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'character_concept.txt';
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
    localStorage.setItem('kemet-aligner-text', generatedText);
    router.push('/align');
  };
  
  const ResultEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
      <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
      <p className="font-medium">Character Concept</p>
      <p className="text-sm">Your generated character concept will appear here.</p>
    </div>
  );

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Character Details</CardTitle>
          <CardDescription>Design a new character from scratch based on a genre and your ideas.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="genre"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Genre</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a genre" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Fantasy">Fantasy</SelectItem>
                        <SelectItem value="Sci-Fi">Sci-Fi</SelectItem>
                        <SelectItem value="Cyberpunk">Cyberpunk</SelectItem>
                        <SelectItem value="Steampunk">Steampunk</SelectItem>
                        <SelectItem value="Manga">Manga</SelectItem>
                         <SelectItem value="Horror">Horror</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., A grizzled war veteran, a young prodigy with a dark secret..."
                        className="resize-none"
                        {...field}
                        rows={5}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Wand className="mr-2 h-4 w-4" />
                )}
                Generate
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <Card className="lg:col-span-2 flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline">Result</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0 gap-4">
          {result?.characterPortrait && (
            <div className="relative aspect-video rounded-lg overflow-hidden border animate-in fade-in">
              <Image src={result.characterPortrait} alt="Character Portrait" layout="fill" objectFit="cover" />
            </div>
          )}
          {isLoading && !result && (
             <div className="flex flex-col items-center justify-center flex-1 text-center text-muted-foreground p-4 rounded-md border border-dashed">
                <ImageIcon className="h-12 w-12 mb-4 text-primary/50 animate-pulse" />
                <p className="font-medium">Generating Character Portrait...</p>
                <p className="text-sm">This can take a few moments.</p>
              </div>
          )}
          <ScrollArea className="flex-1 rounded-md border p-4 bg-muted/20 whitespace-pre-wrap font-mono text-sm min-h-[200px] has-[[data-state=empty]]:flex has-[[data-state=empty]]:items-center has-[[data-state=empty]]:justify-center">
            {isLoading && !generatedText ? (
              <div className="flex items-center justify-center h-full text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin" /></div>
            ) : generatedText ? (
              <p data-state="filled" className="animate-in fade-in">{generatedText}</p>
            ) : (
              <div data-state="empty"><ResultEmptyState/></div>
            )}
          </ScrollArea>
        </CardContent>
        <CardFooter className="justify-end gap-2">
            <Button variant="outline" size="sm" onClick={copyText} disabled={!generatedText}>
              <Copy className="mr-2 h-4 w-4" /> Copy
            </Button>
            <Button variant="outline" size="sm" onClick={downloadText} disabled={!generatedText}>
              <Download className="mr-2 h-4 w-4" /> Download
            </Button>
            <Button size="sm" onClick={sendToAligner} disabled={!generatedText}>
              <Wand className="mr-2 h-4 w-4" /> Align
            </Button>
        </CardFooter>
      </Card>
    </div>
  );
}
