"use client";

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useToast } from '@/hooks/use-toast';

import { refineDocument } from '@/ai/flows/document-refiner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Wand, Loader2, Download, Copy, Sparkles, BookCheck, Plus, Replace } from 'lucide-react';

const refinerFormSchema = z.object({
  document: z.string().min(1, 'Document cannot be empty.'),
  instructions: z.string().min(1, 'Instructions are required to refine the document.'),
});

export default function RefinerPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedText, setGeneratedText] = useState('');
  const [pastedContent, setPastedContent] = useState('');
  const { toast } = useToast();

  const form = useForm<z.infer<typeof refinerFormSchema>>({
    resolver: zodResolver(refinerFormSchema),
    defaultValues: { document: '', instructions: '' },
  });

  async function onSubmit(values: z.infer<typeof refinerFormSchema>) {
    setIsLoading(true);
    setGeneratedText('');
    try {
      await refineDocument(values, (chunk) => {
        setGeneratedText(prev => prev + chunk);
      });
    } catch (error) {
      console.error('Refinement failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to refine document. Please try again.',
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
    a.download = 'refined_document.txt';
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

  const addToPrimaryDocument = () => {
    if (!pastedContent.trim()) {
      toast({ title: 'Paste-bin is empty.', description: 'There is no content to add.', variant: 'destructive' });
      return;
    }
    const currentDocument = form.getValues('document');
    const newDocument = currentDocument ? `${currentDocument}\n\n${pastedContent}` : pastedContent;
    form.setValue('document', newDocument, { shouldValidate: true });
    toast({ title: 'Content Added', description: 'Pasted content has been added to the main document.' });
  };

  const replaceMainDocument = () => {
    if (!pastedContent.trim()) {
      toast({ title: 'Paste-bin is empty.', description: 'There is no content to replace the main document with.', variant: 'destructive' });
      return;
    }
    form.setValue('document', pastedContent, { shouldValidate: true });
    toast({ title: 'Content Replaced', description: 'Main document has been replaced with the pasted content.' });
  };
  
  const ResultEmptyState = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
      <Sparkles className="h-12 w-12 mb-4 text-primary/50" />
      <p className="font-medium">Refined Document</p>
      <p className="text-sm">Your refined document will appear here.</p>
    </div>
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-6 md:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline text-2xl flex items-center gap-2"><BookCheck className="size-6"/> Document Refiner</CardTitle>
              <CardDescription>Provide a document and instructions to have the AI rewrite it.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField control={form.control} name="document" render={({ field }) => (
                <FormItem>
                  <FormLabel>Original Document</FormLabel>
                  <FormControl>
                    <Textarea placeholder="Paste or write your document here..." className="resize-y h-48" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
               <div className="space-y-2">
                <Label htmlFor="documentPaster">📋 Paste Multiple Documents</Label>
                <Textarea
                  id="documentPaster"
                  placeholder="Paste content from Word docs, PDFs, emails, web pages, etc.
You can paste multiple documents here - just add a line like '=== Document Name ===' between each one."
                  className="min-h-[150px] font-mono text-xs bg-muted/20"
                  value={pastedContent}
                  onChange={(e) => setPastedContent(e.target.value)}
                />
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="secondary" className="flex-1" onClick={addToPrimaryDocument}><Plus /> Add to Document</Button>
                <Button type="button" variant="secondary" className="flex-1" onClick={replaceMainDocument}><Replace /> Replace Document</Button>
              </div>
              <FormField control={form.control} name="instructions" render={({ field }) => (
                <FormItem>
                  <FormLabel>Refinement Instructions</FormLabel>
                  <FormControl>
                    <Textarea placeholder="e.g., 'Make the tone more professional', 'Shorten the text by half but keep the key points.'" className="resize-y" {...field} rows={4} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Wand className="mr-2 h-4 w-4" />}
                Refine
              </Button>
            </CardFooter>
          </Card>
        </div>

        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="font-headline">Refined Document</CardTitle>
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

    