
'use server';
/**
 * @fileOverview An AI agent that rewrites a resume based on a job description and existing resume text.
 *
 * - aiRewriteResume - A function that handles the resume rewriting process.
 * - AIRewriteResumeInput - The input type for the aiRewriteResume function.
 * - AIRewriteResumeOutput - The return type for the aiRewriteResume function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIRewriteResumeInputSchema = z.object({
  resumeText: z.string().describe("The user's full resume text."),
  jobDescription: z.string().describe('The job description to tailor the resume to.'),
});
export type AIRewriteResumeInput = z.infer<typeof AIRewriteResumeInputSchema>;

const AIRewriteResumeOutputSchema = z.object({
  rewrittenResume: z.string().describe('The rewritten resume tailored for the job description.'),
});
export type AIRewriteResumeOutput = z.infer<typeof AIRewriteResumeOutputSchema>;

export async function aiRewriteResume(input: AIRewriteResumeInput): Promise<AIRewriteResumeOutput> {
  return aiRewriteResumeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiRewriteResumePrompt',
  input: {schema: AIRewriteResumeInputSchema},
  output: {schema: AIRewriteResumeOutputSchema},
  prompt: `You are an expert resume writer and career coach. Your task is to rewrite and reformat a user's resume based on a specific job description.

The output must be a complete resume in a clean, readable, plain text format. The resume must follow this exact structure and order:
1. Header (Contact Info)
2. Professional Summary
3. Skills
4. Professional Experience
5. Education
6. Certifications/Training (if provided in original resume)
7. Projects (if provided in original resume)
8. Additional Information (if provided in original resume)

Formatting Rules:
- Use appropriate headings for each section (e.g., "Professional Summary", "Work Experience", "Education", "Skills").
- Add a blank line between each section for spacing and readability.
- Use bullet points (e.g., "-") for lists within sections like work experience and skills. Ensure consistent indentation.
- If a section is not present in the original resume, do not include its heading or any content for it in the output.

When rewriting the work experience, do not just list the user's responsibilities. Instead, rephrase their experience to highlight their achievements. Use strong action verbs and add quantifiable metrics to demonstrate their impact. Even if the user provides a simple description, enrich it with small, measurable outcomes. For example, instead of "Managed a team," you could write "Led a team of 5 to increase quarterly productivity by 15%." Instead of "worked on a website," suggest an outcome like "Reduced page load time by 20% through code optimization" or "Enhanced user engagement by improving site navigation."

You will use the provided user information to create a comprehensive, achievement-oriented resume. Pay close attention to the skills, experience, and keywords in the job description to ensure the generated resume is highly tailored and optimized for Applicant Tracking Systems (ATS).

Resume Text to Rewrite:
{{{resumeText}}}

Target Job Description:
{{{jobDescription}}}

Generate a new, well-structured, and rewritten resume.
`,
});

const aiRewriteResumeFlow = ai.defineFlow(
  {
    name: 'aiRewriteResumeFlow',
    inputSchema: AIRewriteResumeInputSchema,
    outputSchema: AIRewriteResumeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
