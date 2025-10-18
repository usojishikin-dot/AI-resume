
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft } from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import type { AnalysisResults } from "@/lib/types";
import { ResumeForm } from "@/components/resume-form";
import { AnalysisResultsDisplay } from "@/components/analysis-results";
import { Logo } from "@/components/logo";
import { analyzeAtsCompatibility } from "@/ai/flows/ai-analyze-ats-compatibility";
import { aiRewriteResume } from "@/ai/flows/ai-rewrite-resume";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function AnalyzePage() {
  const [analysis, setAnalysis] = useState<Partial<AnalysisResults> | null>(null);
  const [originalResume, setOriginalResume] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async (resumeText: string, jobDescription: string) => {
    setIsLoading(true);
    setOriginalResume(resumeText);
    try {
      const [atsResult, rewriteResult] = await Promise.all([
        analyzeAtsCompatibility({ resumeText, jobDescription }),
        aiRewriteResume({ resumeText, jobDescription }),
      ]);
      setAnalysis({ ...atsResult, ...rewriteResult });
    } catch (error) {
      console.error("Analysis failed:", error);
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description:
          "There was an error processing your request. Please try again.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setAnalysis(null);
    setOriginalResume("");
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
            <ResumeForm onAnalyze={handleAnalyze} isLoading={isLoading} setIsLoading={setIsLoading} mode="analyze" />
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
              mode='analyze'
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
