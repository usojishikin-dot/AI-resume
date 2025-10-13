"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles } from "lucide-react";

import { useToast } from "@/hooks/use-toast";
import type { AnalysisResults } from "@/lib/types";
import { ResumeForm } from "@/components/resume-form";
import { AnalysisResultsDisplay } from "@/components/analysis-results";
import { Logo } from "@/components/logo";
import { generateProfessionalSummary } from "@/ai/flows/ai-generate-professional-summary";
import { analyzeAtsCompatibility } from "@/ai/flows/ai-analyze-ats-compatibility";
import { aiRewriteResumeForJob } from "@/ai/flows/ai-rewrite-resume-for-job";

export default function Home() {
  const [analysis, setAnalysis] = useState<AnalysisResults | null>(null);
  const [originalResume, setOriginalResume] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleAnalyze = async (resumeText: string, jobDescription: string) => {
    setIsLoading(true);
    setOriginalResume(resumeText);
    try {
      const [summaryResult, atsResult, rewriteResult] = await Promise.all([
        generateProfessionalSummary({ resumeText, jobDescription }),
        analyzeAtsCompatibility({ resumeText, jobDescription }),
        aiRewriteResumeForJob({ resumeText, jobDescription }),
      ]);

      setAnalysis({
        ...summaryResult,
        ...atsResult,
        ...rewriteResult,
      });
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
        <div className="flex items-center gap-2 text-sm text-primary font-medium">
          <Sparkles className="w-4 h-4" />
          <span>Powered by Google AI</span>
        </div>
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
            <ResumeForm onAnalyze={handleAnalyze} isLoading={isLoading} />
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
