'use server';
/**
 * @fileOverview AI-powered professional summary generator for resumes.
 *
 * - generateProfessionalSummary - A function that generates a professional summary for a resume.
 * - GenerateProfessionalSummaryInput - The input type for the generateProfessionalSummary function.
 * - GenerateProfessionalSummaryOutput - The return type for the generateProfessionalSummary function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateProfessionalSummaryInputSchema = z.object({
  resumeText: z
    .string()
    .describe('The text content of the resume for which to generate a professional summary.'),
  jobDescription: z
    .string()
    .optional()
    .describe('Optional job description to tailor the summary towards.'),
});
export type GenerateProfessionalSummaryInput = z.infer<typeof GenerateProfessionalSummaryInputSchema>;

const GenerateProfessionalSummaryOutputSchema = z.object({
  professionalSummary: z
    .string()
    .describe('A professional summary (2-3 lines) generated based on the resume content.'),
});
export type GenerateProfessionalSummaryOutput = z.infer<typeof GenerateProfessionalSummaryOutputSchema>;

export async function generateProfessionalSummary(
  input: GenerateProfessionalSummaryInput
): Promise<GenerateProfessionalSummaryOutput> {
  return generateProfessionalSummaryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateProfessionalSummaryPrompt',
  input: {schema: GenerateProfessionalSummaryInputSchema},
  output: {schema: GenerateProfessionalSummaryOutputSchema},
  prompt: `You are an AI resume expert specializing in crafting impactful professional summaries.

Your task is to generate a concise, achievement-oriented professional summary based on the provided resume text. The summary should be a maximum of 3-4 lines.

Focus on highlighting the candidate's unique value, key accomplishments, and specific tools or technologies they have experience with. Use strong, active language.

If a job description is provided, ensure the summary is tailored to align with the key requirements and keywords of the role.

Resume Text: {{{resumeText}}}
Job Description (optional): {{{jobDescription}}}

Generate a professional summary.
`,
});

const generateProfessionalSummaryFlow = ai.defineFlow(
  {
    name: 'generateProfessionalSummaryFlow',
    inputSchema: GenerateProfessionalSummaryInputSchema,
    outputSchema: GenerateProfessionalSummaryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
