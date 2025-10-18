
'use server';
/**
 * @fileOverview An AI agent that rewrites a resume based on a job description.
 *
 * - aiRewriteResumeForJob - A function that handles the resume rewriting process.
 * - AIRewriteResumeForJobInput - The input type for the aiRewriteResumeFor-Job function.
 * - AIRewriteResumeForJobOutput - The return type for the aiRewriteResumeFor-Job function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIRewriteResumeForJobInputSchema = z.object({
  personalDetails: z.string().describe("The user's personal details (e.g., name, contact info)."),
  workExperience: z.string().optional().describe("The user's work experience, including job titles, companies, and responsibilities."),
  education: z.string().describe("The user's educational background."),
  skills: z.string().describe("A list of the user's skills."),
  projectsAndCertifications: z.string().optional().describe("Links to projects and a list of certifications."),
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
  prompt: `You are an expert resume writer and career coach. Your task is to generate a new, well-structured resume for a user based on the structured information they provide and a specific job description.

The output must be a complete resume in a clean, readable, plain text format.
- Use appropriate headings for each section (e.g., "Professional Summary", "Work Experience", "Education", "Skills").
- Add a blank line between each section for spacing and readability.
- Use bullet points (e.g., "-") for lists within sections like work experience and skills. Ensure consistent indentation.

When rewriting the work experience, do not just list the user's responsibilities. Instead, rephrase their experience to highlight their achievements. Use strong action verbs and add quantifiable metrics to demonstrate their impact. Even if the user provides a simple description, enrich it with small, measurable outcomes. For example, instead of "Managed a team," you could write "Led a team of 5 to increase quarterly productivity by 15%." Instead of "worked on a website," suggest an outcome like "Reduced page load time by 20% through code optimization" or "Enhanced user engagement by improving site navigation."

You will use the provided user information to create a comprehensive, achievement-oriented resume. Pay close attention to the skills, experience, and keywords in the job description to ensure the generated resume is highly tailored and optimized for Applicant Tracking Systems (ATS).

User Information:
Personal Details: {{{personalDetails}}}
{{#if workExperience}}
Work Experience: {{{workExperience}}}
{{/if}}
Education: {{{education}}}
Skills: {{{skills}}}
{{#if projectsAndCertifications}}
Projects & Certifications: {{{projectsAndCertifications}}}
{{/if}}

Job Description:
{{{jobDescription}}}

Generate a new, well-structured resume and a professional summary.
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

