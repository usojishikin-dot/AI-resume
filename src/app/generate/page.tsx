
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles } from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import type { AnalysisResults } from "@/lib/types";
import { AnalysisResultsDisplay } from "@/components/analysis-results";
import { Logo } from "@/components/logo";
import { generateProfessionalSummary } from "@/ai/flows/ai-generate-professional-summary";
import { aiRewriteResumeForJob } from "@/ai/flows/ai-rewrite-resume-for-job";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const generateFormSchema = z.object({
  personalDetails: z.string().min(10, { message: "Please enter your name and contact information." }),
  workExperience: z.string().optional(),
  education: z.string().min(10, { message: "Please enter your educational background." }),
  skills: z.string().min(10, { message: "Please list some of your skills." }),
  projectsAndCertifications: z.string().optional(),
  jobDescription: z.string().min(50, { message: "Job description must be at least 50 characters." }),
});

type GenerateFormValues = z.infer<typeof generateFormSchema>;

export default function GeneratePage() {
  const [analysis, setAnalysis] = useState<Partial<AnalysisResults> | null>(null);
  const [originalResume, setOriginalResume] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const form = useForm<GenerateFormValues>({
    resolver: zodResolver(generateFormSchema),
    defaultValues: {
      personalDetails: "",
      workExperience: "",
      education: "",
      skills: "",
      projectsAndCertifications: "",
      jobDescription: "",
    },
  });

  const handleGenerate = async (data: GenerateFormValues) => {
    setIsLoading(true);
    const combinedInfo = `
      Personal Details: ${data.personalDetails}\n
      Work Experience: ${data.workExperience}\n
      Education: ${data.education}\n
      Skills: ${data.skills}\n
      Projects & Certifications: ${data.projectsAndCertifications}
    `;
    setOriginalResume(combinedInfo);

    try {
      const [summaryResult, rewriteResult] = await Promise.all([
        generateProfessionalSummary({ resumeText: combinedInfo, jobDescription: data.jobDescription }),
        aiRewriteResumeForJob(data),
      ]);

      setAnalysis({
        ...summaryResult,
        ...rewriteResult,
      });
    } catch (error) {
      console.error("Generation failed:", error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description:
          "There was an error processing your request. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  }

  const handleReset = () => {
    setAnalysis(null);
    setOriginalResume("");
    form.reset();
  };

  return (
    <main className="container mx-auto px-4 py-8 md:py-12">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 md:mb-12">
        <Logo />
         <Link href="/" passHref>
           <Button variant="outline">
              <ArrowLeft className="mr-2" /> Back to Home
            </Button>
        </Link>
      </header>

      <AnimatePresence mode="wait">
        {!analysis ? (
          <motion.div
            key="form"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <Card className="max-w-4xl mx-auto">
              <CardHeader className="text-center">
                <CardTitle className="text-3xl font-bold font-headline">
                  Generate a New Resume
                </CardTitle>
                <CardDescription>
                  Provide your details and a job description to create a tailored resume.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(handleGenerate)} className="space-y-6">
                    <div className="grid md:grid-cols-2 gap-6">
                      <div className="space-y-6">
                        <FormField
                          control={form.control}
                          name="personalDetails"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-lg font-semibold">Personal Details</FormLabel>
                              <FormControl>
                                <Input placeholder="John Doe, john.doe@email.com, (123) 456-7890" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="skills"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-lg font-semibold">Skills</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="JavaScript, React, Node.js, Python, AWS, Docker..."
                                  className="h-32 resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                         <FormField
                          control={form.control}
                          name="education"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-lg font-semibold">Education</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="B.S. in Computer Science, University of Technology, 2014-2018"
                                  className="h-32 resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className="space-y-6">
                         <FormField
                          control={form.control}
                          name="workExperience"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-lg font-semibold">Work Experience (Optional)</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder={`Senior Software Engineer, Tech Corp, 2018-Present\n- Led a team to develop a new microservices architecture.\n- Improved application performance by 30%.\n\nSoftware Engineer, Web Solutions, 2016-2018\n- Developed and maintained client websites.`}
                                  className="h-32 resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="projectsAndCertifications"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-lg font-semibold">Projects & Certifications (Optional)</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Project: Personal Portfolio - https://yourportfolio.com\nCertification: AWS Certified Developer"
                                  className="h-32 resize-none"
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
                              <FormLabel className="text-lg font-semibold">Target Job Description</FormLabel>
                              <FormControl>
                                <Textarea
                                  placeholder="Paste the job description here..."
                                  className="h-32 resize-none"
                                  {...field}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                     <div className="flex justify-center gap-4 pt-4">
                        <Button type="submit" disabled={isLoading} size="lg">
                          {isLoading ? (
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
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.5 }}
          >
            <AnalysisResultsDisplay
              analysis={analysis}
              originalResume={originalResume}
              onReset={handleReset}
              mode={'generate'}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <footer className="text-center mt-12 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} ResumeFlow AI. All rights reserved.</p>
      </footer>
    </main>
  );
}

