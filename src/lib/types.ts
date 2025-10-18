import type { AnalyzeAtsCompatibilityOutput } from '@/ai/flows/ai-analyze-ats-compatibility';
import type { GenerateProfessionalSummaryOutput } from '@/ai/flows/ai-generate-professional-summary';
import type { AIRewriteResumeForJobOutput } from '@/ai/flows/ai-rewrite-resume-for-job';
import type { AIRewriteResumeOutput } from '@/ai/flows/ai-rewrite-resume';

export type AnalysisResults = AnalyzeAtsCompatibilityOutput & GenerateProfessionalSummaryOutput & AIRewriteResumeForJobOutput & AIRewriteResumeOutput;
