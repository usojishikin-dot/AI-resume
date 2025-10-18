
"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, Lightbulb, RefreshCw, XCircle, Download, HelpCircle } from "lucide-react";
import type { AnalysisResults } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "./ui/scroll-area";
import { ScoreOrb } from "./score-orb";
import jsPDF from 'jspdf';
import { ResumeChat } from "./resume-chat";
import { aiChatToEditResume } from "@/ai/flows/ai-chat-to-edit-resume";
import { useToast } from "@/hooks/use-toast";

interface AnalysisResultsDisplayProps {
  analysis: Partial<AnalysisResults>;
  originalResume: string;
  onReset: () => void;
  mode: 'analyze' | 'generate';
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export function AnalysisResultsDisplay({ analysis, originalResume, onReset, mode }: AnalysisResultsDisplayProps) {
  const isAnalyzeMode = mode === 'analyze';
  const [rewrittenResume, setRewrittenResume] = useState(analysis.rewrittenResume || "");
  const { toast } = useToast();

  const handleDownloadPdf = () => {
    if (!rewrittenResume) return;

    const doc = new jsPDF();
    const resumeText = rewrittenResume;
    
    // Set properties
    doc.setFont('Helvetica');
    doc.setFontSize(10);
    
    // Split text into lines to handle wrapping
    const margin = 15;
    const pageWidth = doc.internal.pageSize.getWidth();
    const textLines = doc.splitTextToSize(resumeText, pageWidth - margin * 2);
    
    doc.text(textLines, margin, 20);
    doc.save('resume.pdf');
  };

  const handleChatSubmit = async (instruction: string): Promise<string | null> => {
    try {
      const result = await aiChatToEditResume({
        resumeText: rewrittenResume,
        userInstruction: instruction,
      });
      setRewrittenResume(result.updatedResume);
      return "Updated!";
    } catch (error) {
      console.error("Chat edit failed:", error);
      toast({
        variant: "destructive",
        title: "Edit Failed",
        description: "There was an error applying your changes. Please try again.",
      });
      return null;
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold font-headline">
            {isAnalyzeMode ? 'Analysis Complete' : 'Generation Complete'}
          </h1>
          <p className="text-muted-foreground text-lg">
            {isAnalyzeMode
              ? "Here's your AI-powered resume breakdown."
              : "Your new, tailored resume is ready."}
          </p>
        </div>
        <div className="flex gap-2">
            <Button onClick={onReset} variant="outline" size="lg">
                <ArrowLeft className="mr-2" /> Start Over
            </Button>
            {rewrittenResume && (
                <Button onClick={handleDownloadPdf} size="lg">
                    <Download className="mr-2" /> Download PDF
                </Button>
            )}
        </div>
      </div>

      {isAnalyzeMode ? (
        <div className="space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <motion.div 
                className="lg:col-span-1 flex items-center justify-center"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              >
                {analysis.resumeMatchScore !== undefined ? (
                  <ScoreOrb score={analysis.resumeMatchScore} />
                ) : (
                  <div className="flex items-center justify-center w-48 h-48 md:w-64 md:h-64 rounded-full bg-secondary">
                    <Lightbulb className="w-16 h-16 text-primary"/>
                  </div>
                )}
              </motion.div>
              <motion.div 
                className="lg:col-span-2 grid md:grid-cols-2 gap-6"
                initial="hidden"
                animate="visible"
                transition={{ staggerChildren: 0.1 }}
              >
                {analysis.atsCompatibilityReport !== undefined && (
                  <motion.div variants={cardVariants} className="md:col-span-2">
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle className="font-headline text-xl">ATS Report</CardTitle>
                        <CardDescription>Compatibility analysis</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Accordion type="single" collapsible className="w-full">
                            <AccordionItem value="report">
                              <AccordionTrigger>View Full Report</AccordionTrigger>
                              <AccordionContent>
                                <ScrollArea className="h-32">
                                  <p className="text-sm whitespace-pre-wrap p-1">{analysis.atsCompatibilityReport}</p>
                                </ScrollArea>
                              </AccordionContent>
                            </AccordionItem>
                            <AccordionItem value="issues">
                              <AccordionTrigger>Structural Issues</AccordionTrigger>
                              <AccordionContent>
                                {analysis.structureIssues && analysis.structureIssues.length > 0 ? (
                                  <ul className="list-disc pl-5 space-y-1 text-sm">
                                    {analysis.structureIssues.map((issue, index) => (
                                      <li key={index} className="flex items-start gap-2">
                                        <XCircle className="w-4 h-4 text-destructive mt-1 shrink-0" />
                                        <span>{issue}</span>
                                      </li>
                                    ))}
                                  </ul>
                                ) : (
                                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                                    <CheckCircle className="w-4 h-4 text-green-500" />
                                    No major structural issues detected.
                                  </p>
                                )}
                              </AccordionContent>
                            </AccordionItem>
                          </Accordion>
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
                {analysis.missingKeywords !== undefined && (
                  <motion.div variants={cardVariants} className="md:col-span-2">
                    <Card className="h-full">
                      <CardHeader>
                        <CardTitle className="font-headline text-xl">Missing Keywords</CardTitle>
                        <CardDescription>From the job description</CardDescription>
                      </CardHeader>
                      <CardContent>
                        {analysis.missingKeywords && analysis.missingKeywords.length > 0 ? (
                          <div className="flex flex-wrap gap-2">
                            {analysis.missingKeywords.map((keyword) => (
                              <Badge key={keyword} variant="secondary">{keyword}</Badge>
                            ))}
                          </div>
                        ) : (
                          <p className="text-sm text-muted-foreground flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            No missing keywords found. Great job!
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                )}
              </motion.div>
            </div>

            <motion.div 
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.3 }}
            >
              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="criteria">
                  <AccordionTrigger>
                    <div className="flex items-center gap-2">
                      <HelpCircle className="w-5 h-5" />
                      <span className="font-semibold text-lg">How is the score calculated?</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="prose prose-sm max-w-none text-muted-foreground p-2">
                      <p>The AI analyzes your resume based on three main criteria:</p>
                      <ul className="list-disc pl-5 space-y-2 mt-2">
                        <li>
                          <strong>Keyword Matching:</strong> The score is heavily influenced by how well the skills and experience on your resume match the keywords in the job description. The "Missing Keywords" section shows you what to add.
                        </li>
                        <li>
                          <strong>ATS Compatibility:</strong> The analysis checks for formatting issues (like tables, columns, or images) that can confuse Applicant Tracking Systems (ATS), which many companies use to filter applications. These are listed under "Structural Issues".
                        </li>
                        <li>
                          <strong>Professional Formatting:</strong> The AI also looks for general readability, consistent formatting, and clear headings, which are important for making a good impression on human recruiters.
                        </li>
                      </ul>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>
            </motion.div>
        </div>
      ) : null}

      {/* Common layout for both modes */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <motion.div 
            className="grid md:grid-cols-2 gap-6"
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.1, delay: 0.2 }}
          >
            <motion.div variants={cardVariants}>
              <h3 className="font-semibold mb-2 text-lg">Original Information</h3>
              <Textarea value={originalResume} readOnly className="h-96 font-code text-xs" />
            </motion.div>
            <motion.div variants={cardVariants}>
              <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary text-lg">
                <RefreshCw className="w-5 h-5" /> {isAnalyzeMode ? 'Corrected Resume' : 'Generated Resume'}
              </h3>
              <Textarea value={rewrittenResume} readOnly className="h-96 font-code text-xs bg-secondary border-primary" />
            </motion.div>
          </motion.div>

          {!isAnalyzeMode && analysis.professionalSummary !== undefined && (
            <motion.div 
              variants={cardVariants}
              initial="hidden"
              animate="visible"
              transition={{ delay: 0.2 }}
              className="mt-6"
            >
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="font-headline text-xl">AI Summary</CardTitle>
                  <CardDescription>A summary for your new resume</CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-base italic bg-secondary p-4 rounded-md">{analysis.professionalSummary}</p>
                </CardContent>
              </Card>
            </motion.div>
          )}
        </div>
        <motion.div 
          className="lg:col-span-1"
          variants={cardVariants}
          initial="hidden"
          animate="visible"
          transition={{ delay: 0.4 }}
        >
          <ResumeChat onSubmit={handleChatSubmit} />
        </motion.div>
      </div>
    </div>
  );
}
