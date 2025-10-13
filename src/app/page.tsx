"use client";

import { motion } from "framer-motion";
import { Sparkles, Search, FileText } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/logo";

const featureCardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8 md:py-12">
      <header className="flex flex-col sm:flex-row items-center justify-between gap-4 mb-8 md:mb-12">
        <Logo />
        <div className="flex items-center gap-2 text-sm text-primary font-medium">
          <Sparkles className="w-4 h-4" />
          <span>Powered by Google AI</span>
        </div>
      </header>

      <motion.div 
        className="text-center mb-12"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold font-headline mb-4">
          Upgrade Your Career with AI
        </h1>
        <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto">
          Choose a tool below to optimize your resume for your next big opportunity. Get an in-depth analysis or generate a brand-new resume tailored to your dream job.
        </p>
      </motion.div>

      <motion.div 
        className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
        initial="hidden"
        animate="visible"
        transition={{ staggerChildren: 0.2 }}
      >
        <motion.div variants={featureCardVariants}>
          <Card className="h-full flex flex-col justify-between hover:shadow-lg hover:border-primary transition-all">
            <CardHeader>
              <div className="flex items-center gap-4 mb-2">
                <Search className="w-10 h-10 text-primary" />
                <CardTitle className="text-2xl font-headline">Analyze Resume</CardTitle>
              </div>
              <CardDescription>
                Get a detailed analysis of your existing resume. See how it scores against a job description, find missing keywords, and check its ATS compatibility.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/analyze" legacyBehavior passHref>
                <Button asChild className="w-full" size="lg">
                  <a>Start Analysis</a>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
        
        <motion.div variants={featureCardVariants}>
          <Card className="h-full flex flex-col justify-between hover:shadow-lg hover:border-primary transition-all">
            <CardHeader>
              <div className="flex items-center gap-4 mb-2">
                <FileText className="w-10 h-10 text-primary" />
                <CardTitle className="text-2xl font-headline">Generate Resume</CardTitle>
              </div>
              <CardDescription>
                Provide your professional details and a job description to generate a brand-new, well-structured resume, perfectly tailored for the role.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/generate" legacyBehavior passHref>
                <Button asChild className="w-full" size="lg">
                  <a>Generate New Resume</a>
                </Button>
              </Link>
            </CardContent>
          </Card>
        </motion.div>
      </motion.div>

      <footer className="text-center mt-12 text-sm text-muted-foreground">
        <p>&copy; {new Date().getFullYear()} ResumeFlow AI. All rights reserved.</p>
      </footer>
    </main>
  );
}
