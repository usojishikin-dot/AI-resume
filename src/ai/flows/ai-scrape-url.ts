'use server';

/**
 * @fileOverview Scrapes a URL to extract job description text.
 *
 * - aiScrapeUrl - A function that scrapes a URL and returns the text content.
 * - AIScrapeUrlInput - The input type for the aiScrapeUrl function.
 * - AIScrapeUrlOutput - The return type for the aiScrapeUrl function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AIScrapeUrlInputSchema = z.object({
  url: z.string().url().describe('The URL to scrape.'),
});
export type AIScrapeUrlInput = z.infer<typeof AIScrapeUrlInputSchema>;

const AIScrapeUrlOutputSchema = z.object({
  jobDescription: z.string().describe('The extracted job description from the URL.'),
});
export type AIScrapeUrlOutput = z.infer<typeof AIScrapeUrlOutputSchema>;

export async function aiScrapeUrl(input: AIScrapeUrlInput): Promise<AIScrapeUrlOutput> {
  return aiScrapeUrlFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiScrapeUrlPrompt',
  input: { schema: AIScrapeUrlInputSchema },
  output: { schema: AIScrapeUrlOutputSchema },
  prompt: `You are an expert at extracting job descriptions from web pages. Your task is to analyze the content of the provided URL and extract the full job description.

URL: {{{url}}}

Extract the job description text from the page content. Make sure to include all relevant details, such as responsibilities, qualifications, and any other information related to the job.
`,
});

const aiScrapeUrlFlow = ai.defineFlow(
  {
    name: 'aiScrapeUrlFlow',
    inputSchema: AIScrapeUrlInputSchema,
    outputSchema: AIScrapeUrlOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
