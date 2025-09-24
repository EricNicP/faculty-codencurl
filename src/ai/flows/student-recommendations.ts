'use server';

/**
 * @fileOverview Generates personalized recommendations for students based on their portfolio.
 *
 * - getStudentRecommendations - A function that generates recommendations.
 * - StudentRecommendationsInput - The input type for the getStudentRecommendations function.
 * - StudentRecommendationsOutput - The return type for the getStudentRecommendations function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

export const StudentRecommendationsInputSchema = z.object({
  studentName: z.string().describe("The name of the student."),
  interests: z.array(z.string()).describe("A list of the student's interests."),
  activities: z.array(z.object({
    title: z.string(),
    type: z.string(),
  })).describe("A list of activities the student has participated in."),
});
export type StudentRecommendationsInput = z.infer<typeof StudentRecommendationsInputSchema>;

export const StudentRecommendationsOutputSchema = z.object({
  recommendations: z.array(z.string()).describe("A list of 5-7 specific and actionable opportunities for the student."),
  reasoning: z.string().describe("A brief explanation for why these recommendations were suggested."),
});
export type StudentRecommendationsOutput = z.infer<typeof StudentRecommendationsOutputSchema>;

export async function getStudentRecommendations(
  input: StudentRecommendationsInput
): Promise<StudentRecommendationsOutput> {
  return studentRecommendationsFlow(input);
}

const studentRecommendationsPrompt = ai.definePrompt({
  name: 'studentRecommendationsPrompt',
  input: { schema: StudentRecommendationsInputSchema },
  output: { schema: StudentRecommendationsOutputSchema },
  prompt: `You are an expert academic and career mentor AI for university students.
  Based on the student's unique portfolio, recommend specific and actionable opportunities to help them grow.

  Student Name: {{{studentName}}}
  Interests: {{#each interests}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}
  Participated Activities:
  {{#each activities}}
  - {{{title}}} ({{type}})
  {{/each}}

  Please suggest a mix of the following, tailored to the student's profile:
  - Relevant competitions (e.g., hackathons, coding challenges, business case competitions).
  - Advanced workshops or professional certifications.
  - Career development opportunities (e.g., internships, networking events, mentorship programs).
  - High-quality online courses or tutorials to learn new skills.

  Your recommendations should be specific (e.g., "Kaggle Data Science Competitions" instead of "data science competitions").
  `,
});

const studentRecommendationsFlow = ai.defineFlow(
  {
    name: 'studentRecommendationsFlow',
    inputSchema: StudentRecommendationsInputSchema,
    outputSchema: StudentRecommendationsOutputSchema,
  },
  async (input) => {
    const { output } = await studentRecommendationsPrompt(input);
    return output!;
  }
);
