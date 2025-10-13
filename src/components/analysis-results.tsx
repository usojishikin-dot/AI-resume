"use client";

import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle, FileText, Lightbulb, ListChecks, RefreshCw, Search, Sparkles, Star, XCircle } from "lucide-react";
import type { AnalysisResults } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ScrollArea } from "./ui/scroll-area";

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

const ScoreCircle = ({ score }: { score: number }) => {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;

  let colorClass = "text-destructive";
  if (score >= 80) {
    colorClass = "text-green-500";
  } else if (score >= 60) {
    colorClass = "text-yellow-500";
  }

  return (
    <div className="relative flex items-center justify-center w-40 h-40">
      <svg className="w-full h-full transform -rotate-90">
        <circle
          className="text-secondary"
          strokeWidth="10"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="50%"
          cy="50%"
        />
        <circle
          className={colorClass}
          strokeWidth="10"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          stroke="currentColor"
          fill="transparent"
          r={radius}
          cx="50%"
          cy="50%"
          style={{ transition: 'stroke-dashoffset 0.8s ease-out' }}
        />
      </svg>
      <span className={`absolute text-4xl font-bold font-headline ${colorClass}`}>
        {score}
      </span>
    </div>
  );
};

export function AnalysisResultsDisplay({ analysis, originalResume, onReset, mode }: AnalysisResultsDisplayProps) {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold font-headline">
            {mode === 'analyze' ? 'Analysis Complete' : 'Generation Complete'}
          </h1>
          <p className="text-muted-foreground">
            {mode === 'analyze' 
              ? "Here's your AI-powered resume breakdown."
              : "Here's your newly generated resume."}
          </p>
        </div>
        <Button onClick={onReset} variant="outline">
          <ArrowLeft className="mr-2" /> Start Over
        </Button>
      </div>

      {mode === 'generate' && (
        <>
          <motion.div
            className="grid grid-cols-1 gap-6"
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.1 }}
          >
            <motion.div variants={cardVariants}>
              <Card className="h-full">
                <CardHeader className="flex-row items-center gap-4">
                  <Lightbulb className="w-8 h-8 text-primary" />
                  <div>
                    <CardTitle className="font-headline">AI Professional Summary</CardTitle>
                    <CardDescription>A concise, impactful summary for your new resume.</CardDescription>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-base italic bg-secondary p-4 rounded-md">{analysis.professionalSummary}</p>
                </CardContent>
              </Card>
            </motion.div>
          </motion.div>

          <motion.div initial="hidden" animate="visible" transition={{ delay: 0.3 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 font-headline">
                  <RefreshCw className="w-6 h-6 text-primary" />
                  AI-Generated Resume for Job
                </CardTitle>
                <CardDescription>A new version of your resume, tailored for the job description.</CardDescription>
              </CardHeader>
              <CardContent className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-semibold mb-2">Original Information</h3>
                  <Textarea value={originalResume} readOnly className="h-96 font-code text-xs" />
                </div>
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2 text-primary">
                    <Sparkles className="w-4 h-4" /> Generated Resume (Optimized)
                  </h3>
                  <Textarea value={analysis.rewrittenResume} readOnly className="h-96 font-code text-xs bg-secondary border-primary" />
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </>
      )}

      {mode === 'analyze' && (
        <>
           <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            initial="hidden"
            animate="visible"
            transition={{ staggerChildren: 0.1 }}
          >
            <motion.div variants={cardVariants} className="lg:col-span-1">
              <Card className="h-full flex flex-col">
                <CardHeader className="flex-row items-center gap-4">
                  <Star className="w-8 h-8 text-primary" />
                  <div>
                    <CardTitle className="font-headline">Resume Match Score</CardTitle>
                    <CardDescription>How well you match the job.</CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="flex-grow flex items-center justify-center">
                  {analysis.resumeMatchScore !== undefined && <ScoreCircle score={analysis.resumeMatchScore} />}
                </CardContent>
              </Card>
            </motion.div>

            <motion.div variants={cardVariants} className="lg:col-span-2">
              <Card className="h-full">
                <CardHeader className="flex-row items-center gap-4">
                    <FileText className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle className="font-headline">ATS Compatibility</CardTitle>
                      <CardDescription>How an Applicant Tracking System sees your resume.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent>
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="report">
                      <AccordionTrigger>View Full ATS Report</AccordionTrigger>
                      <AccordionContent>
                        <ScrollArea className="h-48">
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
          </motion.div>
          <motion.div
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.2 }}
            >
              <Card className="h-full">
                <CardHeader className="flex-row items-center gap-4">
                    <ListChecks className="w-8 h-8 text-primary" />
                    <div>
                      <CardTitle className="font-headline">Missing Keywords</CardTitle>
                      <CardDescription>Keywords from the job description.</CardDescription>
                    </div>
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
        </>
      )}
    </div>
  );
}
