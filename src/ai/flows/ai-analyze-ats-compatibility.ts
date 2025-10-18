'use server';

/**
 * @fileOverview Analyzes a resume for Applicant Tracking System (ATS) compatibility.
 *
 * - analyzeAtsCompatibility - A function that handles the ATS compatibility analysis.
 * - AnalyzeAtsCompatibilityInput - The input type for the analyzeAtsCompatibility function.
 * - AnalyzeAtsCompatibilityOutput - The return type for the analyzeAtsCompatibility function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeAtsCompatibilityInputSchema = z.object({
  resumeText: z.string().describe('The text content of the resume to be analyzed.'),
  jobDescription: z.string().describe('The job description to compare the resume against.'),
});
export type AnalyzeAtsCompatibilityInput = z.infer<typeof AnalyzeAtsCompatibilityInputSchema>;

const AnalyzeAtsCompatibilityOutputSchema = z.object({
  atsCompatibilityReport: z
    .string()
    .describe('A detailed report on the resume ATS compatibility, including potential issues and suggestions.'),
  resumeMatchScore: z
    .number()
    .describe('A score between 0 and 100 indicating how well the resume matches the job description.'),
  missingKeywords: z.array(z.string()).describe('A list of keywords missing from the resume compared to the job description.'),
  structureIssues: z.array(z.string()).describe('A list of structural issues that may hinder ATS parsing.'),
});
export type AnalyzeAtsCompatibilityOutput = z.infer<typeof AnalyzeAtsCompatibilityOutputSchema>;

export async function analyzeAtsCompatibility(
  input: AnalyzeAtsCompatibilityInput
): Promise<AnalyzeAtsCompatibilityOutput> {
  return analyzeAtsCompatibilityFlow(input);
}

const analyzeAtsCompatibilityPrompt = ai.definePrompt({
  name: 'analyzeAtsCompatibilityPrompt',
  input: {schema: AnalyzeAtsCompatibilityInputSchema},
  output: {schema: AnalyzeAtsCompatibilityOutputSchema},
  prompt: `You are an AI expert in Applicant Tracking Systems (ATS). Your goal is to analyze a resume against a job description and provide feedback on its ATS compatibility.

  Analyze the provided resume text and compare it to the job description. Identify any structural or formatting issues that may prevent the resume from being properly parsed by an ATS. Also, determine a resume match score between 0 and 100 and list missing keywords.

  Resume Text: {{{resumeText}}}
  Job Description: {{{jobDescription}}}

  Consider the following factors for ATS compatibility and report on them in the 'structureIssues' output field:
  - Formatting and Spacing: Check for inconsistent spacing, indentation, or use of special characters that might confuse an ATS.
  - Use of tables, images, or columns: These can be difficult for an ATS to parse correctly.
  - Header and footer information: Information in headers/footers may be ignored by some systems.
  - Keyword density and placement.
  - File format (though you only have text, you can comment on standard practices).
  - Font styles and sizes: Unconventional fonts can cause parsing errors.

  Output a detailed report, the resume match score, a list of missing keywords, and a list of potential structural and formatting issues.
  Ensure that the output is well formatted and easy to understand.
  
  ATS Compatibility Report:
  Resume Match Score:
  Missing Keywords:
  Structure Issues:`,
});

const analyzeAtsCompatibilityFlow = ai.defineFlow(
  {
    name: 'analyzeAtsCompatibilityFlow',
    inputSchema: AnalyzeAtsCompatibilityInputSchema,
    outputSchema: AnalyzeAtsCompatibilityOutputSchema,
  },
  async input => {
    const {output} = await analyzeAtsCompatibilityPrompt(input);
    return output!;
  }
);
