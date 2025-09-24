'use server';

/**
 * @fileOverview Generates event details using AI based on a simple prompt.
 *
 * - generateEventDetails - A function that takes a prompt and returns a structured event object.
 * - GenerateEventDetailsInput - The input type for the generateEventDetails function.
 * - GenerateEventDetailsOutput - The return type for the generateEventDetails function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const eventTypes = [
    "Conferences and workshops attended",
    "Certifications earned",
    "Club activities and volunteering efforts",
    "Competitions and academic contests",
    "Leadership roles and internships",
    "Community services done",
];

const GenerateEventDetailsInputSchema = z.object({
  prompt: z.string().describe('A simple prompt or idea for the event.'),
});
export type GenerateEventDetailsInput = z.infer<
  typeof GenerateEventDetailsInputSchema
>;

const GenerateEventDetailsOutputSchema = z.object({
  title: z.string().describe('A creative and engaging title for the event.'),
  description: z.string().describe('A detailed and appealing description of the event, suitable for students.'),
  keywords: z.array(z.string()).describe('A list of 3-5 relevant keywords for the event.'),
  type: z.enum(eventTypes as [string, ...string[]]).describe('The most appropriate category for the event.'),
});
export type GenerateEventDetailsOutput = z.infer<
  typeof GenerateEventDetailsOutputSchema
>;

export async function generateEventDetails(
  input: GenerateEventDetailsInput
): Promise<GenerateEventDetailsOutput> {
  return generateEventDetailsFlow(input);
}

const generateEventDetailsPrompt = ai.definePrompt({
  name: 'generateEventDetailsPrompt',
  input: { schema: GenerateEventDetailsInputSchema },
  output: { schema: GenerateEventDetailsOutputSchema },
  prompt: `You are an expert event planner for a university. Based on the following prompt, generate the details for a new student event.

  Available event types:
  - ${eventTypes.join('\n- ')}

  Prompt: {{{prompt}}}

  Generate a creative title, a compelling description, a list of 3-5 relevant keywords (as an array of strings), and select the most fitting event type from the list above.
  `,
});

const generateEventDetailsFlow = ai.defineFlow(
  {
    name: 'generateEventDetailsFlow',
    inputSchema: GenerateEventDetailsInputSchema,
    outputSchema: GenerateEventDetailsOutputSchema,
  },
  async (input) => {
    const { output } = await generateEventDetailsPrompt(input);
    return output!;
  }
);
