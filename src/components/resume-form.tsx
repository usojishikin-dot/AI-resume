
"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Loader2, Sparkles, Search, Upload, FileText as FileTextIcon, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Input } from "./ui/input";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Label } from "./ui/label";
import { aiScrapeUrl } from "@/ai/flows/ai-scrape-url";


const formSchema = z.object({
  resumeText: z.string().min(50, { message: "Your information must be at least 50 characters." }),
  jobDescription: z.string().min(50, { message: "Job description must be at least 50 characters." }),
  resumeFile: z.instanceof(File).optional(),
  jobDescriptionUrl: z.string().optional(),
});

type FormValues = z.infer<typeof formSchema>;

interface ResumeFormProps {
  onAnalyze?: (resumeText: string, jobDescription: string) => void;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  mode: 'analyze';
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

export function ResumeForm({ onAnalyze, isLoading, setIsLoading, mode }: ResumeFormProps) {
  const [resumeTab, setResumeTab] = useState("text");
  const [jobDescTab, setJobDescTab] = useState("text");
  const { toast } = useToast();
  
  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      resumeText: "",
      jobDescription: "",
      jobDescriptionUrl: "",
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>, field: "resume" | "jobDescription") => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type === "application/pdf") {
        if(field === "resume") form.setValue("resumeFile", file);
        const arrayBuffer = await file.arrayBuffer();
        
        try {
          // Dynamically import pdfjs-dist only on the client side
          const pdfjsLib = await import('pdfjs-dist');
          pdfjsLib.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjsLib.version}/pdf.worker.mjs`;

          const loadingTask = pdfjsLib.getDocument(arrayBuffer);
          const pdf = await loadingTask.promise;
          let fullText = '';
          for (let i = 1; i <= pdf.numPages; i++) {
            const page = await pdf.getPage(i);
            const textContent = await page.getTextContent();
            const pageText = textContent.items.map(item => (item as any).str).join(' ');
            fullText += pageText + '\n';
          }
          if (field === "resume") {
            form.setValue("resumeText", fullText, { shouldValidate: true });
            setResumeTab("text");
          } else {
            form.setValue("jobDescription", fullText, { shouldValidate: true });
            setJobDescTab("text");
          }
        } catch (error) {
          console.error("Failed to parse PDF", error);
          toast({
            variant: "destructive",
            title: "PDF Parsing Error",
            description: "Could not extract text from the PDF. Please check the file or paste the text manually.",
          });
          if (field === "resume") form.setValue("resumeText", "");
        }
      } else {
        toast({
          variant: "destructive",
          title: "Invalid File Type",
          description: "Please upload a PDF file.",
        });
        if(field === "resume") form.setValue("resumeFile", undefined);
        if (field === "resume") form.setValue("resumeText", "");
      }
    }
  };

  const handleFetchFromUrl = async () => {
    const url = form.getValues("jobDescriptionUrl");
    if (!url || !url.startsWith("http")) {
      toast({
        variant: "destructive",
        title: "Invalid URL",
        description: "Please enter a valid URL.",
      });
      return;
    }
    setIsLoading(true);
    try {
      const result = await aiScrapeUrl({ url });
      form.setValue("jobDescription", result.jobDescription, { shouldValidate: true });
      setJobDescTab("text");
    } catch (error) {
      console.error("URL Scraping failed:", error);
      toast({
        variant: "destructive",
        title: "Scraping Failed",
        description:
          "Could not fetch the job description from the URL. Please paste it manually.",
      });
    } finally {
      setIsLoading(false);
    }
  };


  const onSubmit = (data: FormValues) => {
    if (mode === 'analyze' && onAnalyze) {
      onAnalyze(data.resumeText, data.jobDescription);
    }
  };

  const isAnalyzeMode = mode === 'analyze';

  return (
    <Card className="max-w-4xl mx-auto">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl font-bold font-headline">
          {isAnalyzeMode ? 'Analyze Your Resume' : 'Generate a New Resume'}
        </CardTitle>
        <CardDescription>
          {isAnalyzeMode
            ? 'Paste your resume and the job description to get an in-depth analysis.'
            : 'Provide your details and a job description to create a tailored resume.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <FormLabel className="text-lg font-semibold">Your Information / Resume</FormLabel>
                 <Tabs value={resumeTab} onValueChange={setResumeTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="text">
                      <FileTextIcon className="mr-2" />
                      Paste Text
                    </TabsTrigger>
                    <TabsTrigger value="pdf">
                      <Upload className="mr-2" />
                      Upload PDF
                    </TabsTrigger>
                  </TabsList>
                  <TabsContent value="text">
                     <FormField
                      control={form.control}
                      name="resumeText"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder={resumePlaceholder}
                              className="h-80 resize-none font-code text-xs"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  <TabsContent value="pdf">
                    <div className="h-80 flex flex-col items-center justify-center gap-4 rounded-md border border-dashed">
                       <FormField
                        control={form.control}
                        name="resumeFile"
                        render={() => (
                          <FormItem>
                            <FormControl>
                              <div className="flex flex-col items-center justify-center gap-2">
                                <Upload className="h-10 w-10 text-muted-foreground" />
                                <Label htmlFor="resume-file-upload" className="text-primary hover:underline cursor-pointer">
                                  {form.getValues("resumeFile") ? "Change file" : "Choose a PDF file"}
                                </Label>
                                <Input 
                                  id="resume-file-upload"
                                  type="file" 
                                  accept=".pdf"
                                  className="hidden"
                                  onChange={(e) => handleFileChange(e, "resume")}
                                />
                                {form.watch("resumeFile") && (
                                  <p className="text-sm text-muted-foreground">{form.getValues("resumeFile")?.name}</p>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
              <div className="space-y-2">
                <FormLabel className="text-lg font-semibold">Job Description</FormLabel>
                <Tabs value={jobDescTab} onValueChange={setJobDescTab} className="w-full">
                  <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="text"><FileTextIcon className="mr-2" />Paste Text</TabsTrigger>
                    <TabsTrigger value="pdf"><Upload className="mr-2" />Upload PDF</TabsTrigger>
                    <TabsTrigger value="url"><Link2 className="mr-2" />From Link</TabsTrigger>
                  </TabsList>
                  <TabsContent value="text">
                    <FormField
                      control={form.control}
                      name="jobDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormControl>
                            <Textarea
                              placeholder={jobPlaceholder}
                              className="h-80 resize-none font-code text-xs"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </TabsContent>
                  <TabsContent value="pdf">
                    <div className="h-80 flex flex-col items-center justify-center gap-4 rounded-md border border-dashed">
                      <Upload className="h-10 w-10 text-muted-foreground" />
                      <Label htmlFor="jd-file-upload" className="text-primary hover:underline cursor-pointer">
                        Choose a PDF file
                      </Label>
                      <Input
                        id="jd-file-upload"
                        type="file"
                        accept=".pdf"
                        className="hidden"
                        onChange={(e) => handleFileChange(e, "jobDescription")}
                      />
                    </div>
                  </TabsContent>
                  <TabsContent value="url">
                    <div className="h-80 flex flex-col items-center justify-center gap-4 rounded-md border border-dashed">
                       <FormField
                        control={form.control}
                        name="jobDescriptionUrl"
                        render={({ field }) => (
                          <FormItem className="w-full max-w-sm">
                            <FormControl>
                               <div className="flex w-full items-center space-x-2">
                                <Input type="url" placeholder="https://example.com/job-posting" {...field} />
                                <Button type="button" onClick={handleFetchFromUrl} disabled={isLoading}>
                                  {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Fetch"}
                                </Button>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </TabsContent>
                </Tabs>
              </div>
            </div>
            <div className="flex justify-center gap-4">
              {isAnalyzeMode ? (
                <Button type="submit" disabled={isLoading} size="lg">
                  {isLoading ? (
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
              ) : (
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
              )}
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
