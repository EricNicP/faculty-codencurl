// src/ai/flows/activity-approval-recommendations.ts
'use server';

/**
 * @fileOverview Provides AI-powered recommendations for approving or rejecting student activities.
 *
 * - activityApprovalRecommendations - A function that generates recommendations for activity approvals.
 * - ActivityApprovalRecommendationsInput - The input type for the activityApprovalRecommendations function.
 * - ActivityApprovalRecommendationsOutput - The return type for the activityApprovalRecommendations function.
 */

import { configureGenkit, ai } from '@genkit-ai/core';
import { googleAI } from '@genkit-ai/googleai';
import {z} from 'zod';

// Configure Genkit in this file to ensure it's initialized before use.
configureGenkit({
  plugins: [googleAI()],
});


const ActivityApprovalRecommendationsInputSchema = z.object({
  studentName: z.string().describe('The name of the student submitting the activity.'),
  activityTitle: z.string().describe('The title of the activity submitted.'),
  activityType: z.string().describe('The type of activity (e.g., seminar, certification, internship).'),
  studentPerformance: z.string().describe("A summary of the student's academic performance."),
  historicalData: z.string().describe('Historical data on similar activity approvals/rejections.'),
});
export type ActivityApprovalRecommendationsInput = z.infer<
  typeof ActivityApprovalRecommendationsInputSchema
>;

const ActivityApprovalRecommendationsOutputSchema = z.object({
  recommendation: z
    .string()
    .describe(
      'The AI recommendation for approving or rejecting the activity, with a justification.'
    ),
});
export type ActivityApprovalRecommendationsOutput = z.infer<
  typeof ActivityApprovalRecommendationsOutputSchema
>;

export async function activityApprovalRecommendations(
  input: ActivityApprovalRecommendationsInput
): Promise<ActivityApprovalRecommendationsOutput> {
  const prompt = `You are an AI assistant that provides recommendations for teachers on whether to approve or reject student activities.

  Based on the following information, provide a recommendation with a brief justification:

  Student Name: ${input.studentName}
  Activity Title: ${input.activityTitle}
  Activity Type: ${input.activityType}
  Student Performance: ${input.studentPerformance}
  Historical Data: ${input.historicalData}

  Provide a clear recommendation (Approve or Reject) and a 1-2 sentence justification for your decision.
  Respond with a JSON object that conforms to this schema: ${JSON.stringify(ActivityApprovalRecommendationsOutputSchema.jsonSchema)}
  `;

  const { output } = await ai.generate({
    model: 'gemini-1.0-pro',
    prompt: prompt,
    output: {
        format: 'json',
        schema: ActivityApprovalRecommendationsOutputSchema,
    }
  });

  if (!output) {
      throw new Error(
        'AI failed to generate a recommendation in the expected format.'
      );
  }
  
  return output;
}
