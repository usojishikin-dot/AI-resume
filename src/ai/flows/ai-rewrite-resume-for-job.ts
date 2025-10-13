'use server';
/**
 * @fileOverview An AI agent that rewrites a resume based on a job description.
 *
 * - aiRewriteResumeForJob - A function that handles the resume rewriting process.
 * - AIRewriteResumeForJobInput - The input type for the aiRewriteResumeForJob function.
 * - AIRewriteResumeForJobOutput - The return type for the aiRewriteResumeForJob function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIRewriteResumeForJobInputSchema = z.object({
  resumeText: z
    .string()
    .describe('The text content of the resume to be rewritten.'),
  jobDescription: z.string().describe('The job description to tailor the resume to.'),
});
export type AIRewriteResumeForJobInput = z.infer<typeof AIRewriteResumeForJobInputSchema>;

const AIRewriteResumeForJobOutputSchema = z.object({
  rewrittenResume: z.string().describe('The rewritten resume tailored for the job description.'),
  summary: z.string().describe('A professional summary (2-3 lines) of the rewritten resume.'),
});
export type AIRewriteResumeForJobOutput = z.infer<typeof AIRewriteResumeForJobOutputSchema>;

export async function aiRewriteResumeForJob(input: AIRewriteResumeForJobInput): Promise<AIRewriteResumeForJobOutput> {
  return aiRewriteResumeForJobFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiRewriteResumeForJobPrompt',
  input: {schema: AIRewriteResumeForJobInputSchema},
  output: {schema: AIRewriteResumeForJobOutputSchema},
  prompt: `You are an expert resume writer specializing in tailoring resumes to specific job descriptions.

You will rewrite the provided resume to be a perfect fit for the provided job description. Pay close attention to keywords, skills, and experience mentioned in the job description and ensure they are well-represented in the rewritten resume.

You will also generate a professional summary (2-3 lines, no clichés) that highlights the candidate's key qualifications and experience.

Resume:
{{{resumeText}}}

Job Description:
{{{jobDescription}}}

Rewrite the resume and generate a professional summary.
`,
});

const aiRewriteResumeForJobFlow = ai.defineFlow(
  {
    name: 'aiRewriteResumeForJobFlow',
    inputSchema: AIRewriteResumeForJobInputSchema,
    outputSchema: AIRewriteResumeForJobOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
