"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Search, FileUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { useState } from "react";

const formSchema = z.object({
  resumeText: z.string().min(50, { message: "Your information must be at least 50 characters." }),
  jobDescription: z.string().min(50, { message: "Job description must be at least 50 characters." }),
});

type FormValues = z.infer<typeof formSchema>;

interface ResumeFormProps {
  onAnalyze: (resumeText: string, jobDescription: string) => void;
  onGenerate: (resumeText: string, jobDescription: string) => void;
  isLoading: boolean;
}

const resumePlaceholder = `John Doe
Senior Software Engineer
(123) 456-7890 | john.doe@email.com | linkedin.com/in/johndoe

Summary
Experienced software engineer with 8+ years of experience in developing scalable web applications...

Experience
Senior Software Engineer, Tech Corp, 2018-Present
- Led a team to develop a new microservices architecture.
- Improved application performance by 30%.

Skills
JavaScript, React, Node.js, Python, AWS, Docker...
`;

const jobPlaceholder = `Job Title: Frontend Engineer

We are looking for a passionate Frontend Engineer to join our team.

Responsibilities:
- Develop new user-facing features using React.js
- Build reusable components and front-end libraries for future use
- Translate designs and wireframes into high-quality code

Requirements:
- Strong proficiency in JavaScript, including DOM manipulation and the JavaScript object model
- Thorough understanding of React.js and its core principles
- Experience with popular React.js workflows (such as Flux or Redux)
...`;

export function ResumeForm({ onAnalyze, onGenerate, isLoading }: ResumeFormProps) {
  const [activeSubmit, setActiveSubmit] = useState<'analyze' | 'generate' | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      resumeText: "",
      jobDescription: "",
    },
  });

  const onSubmit = (data: FormValues) => {
    if (activeSubmit === 'analyze') {
      onAnalyze(data.resumeText, data.jobDescription);
    } else if (activeSubmit === 'generate') {
      onGenerate(data.resumeText, data.jobDescription);
    }
  };

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold font-headline">Optimize Your Resume with AI</CardTitle>
        <CardDescription>Paste your information and the job description to get started.</CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="resumeText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold">Your Information</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={resumePlaceholder}
                        className="h-96 resize-none font-code text-xs"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="jobDescription"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-lg font-semibold">Job Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder={jobPlaceholder}
                        className="h-96 resize-none font-code text-xs"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex justify-center gap-4">
              <Button type="submit" disabled={isLoading} size="lg" variant="secondary" onClick={() => setActiveSubmit('analyze')}>
                {isLoading && activeSubmit === 'analyze' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Analyze Resume
                  </>
                )}
              </Button>
              <Button type="submit" disabled={isLoading} size="lg" onClick={() => setActiveSubmit('generate')}>
                {isLoading && activeSubmit === 'generate' ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-4 w-4" />
                    Generate Resume
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
