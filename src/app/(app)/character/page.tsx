"use client";

import { useState, useMemo, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

import { generateEditorialSuggestions } from '@/ai/flows/generate-editorial-suggestions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { Wand, Loader2, Download, Copy, Sparkles, BookOpen, BrainCircuit } from 'lucide-react';

const editorFormSchema = z.object({
  projectType: z.string().min(1, 'Please select a project type.'),
  projectTitle: z.string().optional(),
  documentText: z.string(),
});

type Suggestion = {
  type: string;
  priority: 'important' | 'enhancement';
  text: string;
}

export default function EditorialAssistantPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [wordCount, setWordCount] = useState(0);

  const { toast } = useToast();

  const form = useForm<z.infer<typeof editorFormSchema>>({
    resolver: zodResolver(editorFormSchema),
    defaultValues: {
      projectType: 'Book',
      projectTitle: '',
      documentText: '',
    },
  });

  const readingTime = useMemo(() => Math.ceil(wordCount / 200), [wordCount]);

  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      if (name === 'documentText') {
        const text = value.documentText || '';
        const words = text.trim() ? text.trim().split(/\s+/).length : 0;
        setWordCount(words);
      }
    });
    return () => subscription.unsubscribe();
  }, [form]);

  async function onSubmit(values: z.infer<typeof editorFormSchema>) {
    if (!values.documentText.trim()) {
      toast({
        title: 'Empty Document',
        description: 'Please add some content to analyze.',
        variant: 'destructive',
      });
      return;
    }
    
    setIsLoading(true);
    setSuggestions([]);
    
    try {
      let fullResponse = '';
      await generateEditorialSuggestions(values, (chunk) => {
        fullResponse += chunk;
        const suggestionLines = fullResponse.split('\n').filter(line => line.trim() && (line.match(/^\d+\./) || line.length > 20) );
        const parsedSuggestions = suggestionLines.map((line, index) => ({ 
            type: `Editorial Suggestion ${index + 1}`,
            priority: index < 2 ? "important" as const : "enhancement" as const, 
            text: line.replace(/^\d+\.\s*/, '') 
        }));
        setSuggestions(parsedSuggestions);
      });
    } catch (error) {
      console.error('Generation failed:', error);
      toast({
        title: 'Error',
        description: 'Failed to generate suggestions. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }

  const downloadText = () => {
    const { documentText, projectTitle } = form.getValues();
    if (!documentText) return;

    const title = projectTitle || 'Untitled Project';
    const blob = new Blob([`${title}\n${'='.repeat(title.length)}\n\n${documentText}`], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.replace(/[^a-z0-9]/gi, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const StatCard = ({ title, value, unit }: { title: string, value: number, unit?: string}) => (
    <div className="bg-muted/30 p-3 rounded-lg text-center">
        <div className="text-2xl font-bold text-primary">{value}</div>
        <div className="text-xs text-muted-foreground">{unit ? `${title} (${unit})` : title}</div>
    </div>
  );

  return (
    <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
            <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
            <CardHeader>
                <CardTitle className="font-headline text-2xl flex items-center gap-2"><BookOpen/> Your Project</CardTitle>
                 <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
                    <FormField
                      control={form.control}
                      name="projectType"
                      render={({ field }) => (
                          <FormItem className="md:col-span-2">
                              <FormLabel>Project Type</FormLabel>
                               <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a type" />
                                    </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                    <SelectItem value="Book">📚 Book</SelectItem>
                                    <SelectItem value="Research Paper">📄 Research Paper</SelectItem>
                                    <SelectItem value="Newsletter">📰 Newsletter</SelectItem>
                                    <SelectItem value="Blog Post">✏️ Blog Post</SelectItem>
                                    <SelectItem value="D&D Campaign">🎲 D&D Campaign</SelectItem>
                                </SelectContent>
                               </Select>
                          </FormItem>
                      )}
                    />
                    <StatCard title="Words" value={wordCount}/>
                    <StatCard title="Reading Time" value={readingTime} unit="min"/>
                 </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <FormField
                control={form.control}
                name="projectTitle"
                render={({ field }) => (
                    <FormItem>
                        <FormLabel>Project Title</FormLabel>
                        <FormControl>
                            <Input placeholder="Enter your project title..." {...field} />
                        </FormControl>
                    </FormItem>
                )}
                />
              <FormField
                control={form.control}
                name="documentText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Content</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Start writing or paste your content here..."
                        className="resize-y min-h-[400px] font-serif"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
            <CardFooter className="gap-2">
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <BrainCircuit className="mr-2 h-4 w-4" />}
                    Analyze with AI
                </Button>
                <Button variant="outline" onClick={downloadText} type="button">
                    <Download className="mr-2 h-4 w-4" /> Download
                </Button>
            </CardFooter>
            </form>
            </Form>
        </Card>

      <Card className="lg:col-span-1 flex flex-col">
        <CardHeader>
          <CardTitle className="font-headline flex items-center gap-2"><Sparkles className="text-primary"/> AI Suggestions</CardTitle>
          <CardDescription>Found {suggestions.length} suggestion{suggestions.length === 1 ? '' : 's'}.</CardDescription>
        </CardHeader>
        <CardContent className="flex-1 flex flex-col min-h-0">
          <ScrollArea className="flex-1 rounded-md -mx-6 -my-4">
            <div className="p-6 h-full">
            {isLoading && suggestions.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground"><Loader2 className="h-8 w-8 animate-spin mb-4" /> <p>Analyzing...</p></div>
            ) : suggestions.length > 0 ? (
              <div className="space-y-4">
                {suggestions.map((suggestion, index) => (
                   <div key={index} className={`p-4 rounded-lg border-l-4 ${suggestion.priority === 'important' ? 'border-destructive/70 bg-destructive/10' : 'border-primary/70 bg-primary/10'}`}>
                       <p className="font-bold text-sm mb-1">{suggestion.type}</p>
                       <p className="text-sm text-foreground/80">{suggestion.text}</p>
                   </div>
                ))}
              </div>
            ) : (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-4">
                    <Wand className="h-12 w-12 mb-4 text-primary/50" />
                    <p className="font-medium">AI Assistant</p>
                    <p className="text-sm">Your generated suggestions will appear here.</p>
                </div>
            )}
            </div>
          </ScrollArea>
        </CardContent>
        {suggestions.length > 0 && 
            <CardFooter>
                <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(suggestions.map(s => s.text).join('\n\n'))} className="w-full">
                    <Copy className="mr-2 h-4 w-4" /> Copy All Suggestions
                </Button>
            </CardFooter>
        }
      </Card>
    </div>
  );
}
