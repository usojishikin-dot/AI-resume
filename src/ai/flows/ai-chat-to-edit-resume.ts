'use server';
/**
 * @fileOverview An AI agent that edits a resume based on a user's chat instructions.
 *
 * - aiChatToEditResume - A function that handles the resume editing process via chat.
 * - AIChatToEditResumeInput - The input type for the function.
 * - AIChatToEditResumeOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIChatToEditResumeInputSchema = z.object({
  resumeText: z.string().describe("The current text of the resume to be edited."),
  userInstruction: z.string().describe("The user's instruction for what to change."),
});
export type AIChatToEditResumeInput = z.infer<typeof AIChatToEditResumeInputSchema>;

const AIChatToEditResumeOutputSchema = z.object({
  updatedResume: z.string().describe('The full, updated resume text after applying the instruction.'),
});
export type AIChatToEditResumeOutput = z.infer<typeof AIChatToEditResumeOutputSchema>;

export async function aiChatToEditResume(input: AIChatToEditResumeInput): Promise<AIChatToEditResumeOutput> {
  return aiChatToEditResumeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiChatToEditResumePrompt',
  input: {schema: AIChatToEditResumeInputSchema},
  output: {schema: AIChatToEditResumeOutputSchema},
  prompt: `You are an expert resume editor. Your task is to modify a user's resume based on their instructions.

The user will provide you with the current resume text and an instruction for a change. You must apply the change and return the *entire*, updated resume.

Ensure you maintain the existing formatting (headings, bullet points, spacing) of the resume unless the user specifically asks to change it.

Current Resume Text:
{{{resumeText}}}

User's Instruction:
"{{{userInstruction}}}"

Now, apply the instruction and output the complete, updated resume.
`,
});

const aiChatToEditResumeFlow = ai.defineFlow(
  {
    name: 'aiChatToEditResumeFlow',
    inputSchema: AIChatToEditResumeInputSchema,
    outputSchema: AIChatToEditResumeOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
