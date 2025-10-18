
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
  contactInfo: z.string().describe("The user's contact information (e.g., name, location, phone, email, portfolio link)."),
  professionalSummary: z.string().optional().describe("The user's professional summary."),
  skills: z.string().describe("A list of the user's skills."),
  workExperience: z.string().optional().describe("The user's work experience, including job titles, companies, and responsibilities."),
  education: z.string().describe("The user's educational background."),
  certifications: z.string().optional().describe("A list of the user's certifications or training."),
  projects: z.string().optional().describe("Links to or descriptions of the user's projects."),
  additionalInfo: z.string().optional().describe("Additional information like languages spoken, volunteer experience, or professional memberships."),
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

The output must be a complete resume in a clean, readable, plain text format. The resume must follow this exact structure and order:
1. Header (Contact Info)
2. Professional Summary
3. Skills
4. Professional Experience
5. Education
6. Certifications/Training (if provided)
7. Projects (if provided)
8. Additional Information (if provided)

Formatting Rules:
- Use appropriate headings for each section (e.g., "Professional Summary", "Work Experience", "Education", "Skills").
- Add a blank line between each section for spacing and readability.
- Use bullet points (e.g., "-") for lists within sections like work experience and skills. Ensure consistent indentation.
- If an optional section is not provided by the user, do not include its heading or any content for it in the output.

When rewriting the work experience, do not just list the user's responsibilities. Instead, rephrase their experience to highlight their achievements. Use strong action verbs and add quantifiable metrics to demonstrate their impact. Even if the user provides a simple description, enrich it with small, measurable outcomes. For example, instead of "Managed a team," you could write "Led a team of 5 to increase quarterly productivity by 15%." Instead of "worked on a website," suggest an outcome like "Reduced page load time by 20% through code optimization" or "Enhanced user engagement by improving site navigation."

If the user does not provide a professional summary, generate one for them based on the other information provided.

User Information:
Contact Info: {{{contactInfo}}}
{{#if professionalSummary}}
Professional Summary: {{{professionalSummary}}}
{{/if}}
Skills: {{{skills}}}
{{#if workExperience}}
Work Experience: {{{workExperience}}}
{{/if}}
Education: {{{education}}}
{{#if certifications}}
Certifications/Training: {{{certifications}}}
{{/if}}
{{#if projects}}
Projects: {{{projects}}}
{{/if}}
{{#if additionalInfo}}
Additional Information: {{{additionalInfo}}}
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
