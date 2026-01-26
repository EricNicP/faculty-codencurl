"use client";

import { useMemo } from 'react';
import { useActivities } from './useActivities';
import { useStudents } from './useStudents';
import type { Activity, StudentLeaderboardData } from '@/lib/types';
import { ACTIVITY_SCORE_MAP } from '@/lib/constants';

// Helper function to determine a student's "Employability Index" based on their score.
const getEmployabilityIndex = (score: number): StudentLeaderboardData['employabilityIndex'] => {
  if (score >= 50) return 'Industry Ready';
  if (score >= 25) return 'High Potential';
  if (score > 0) return 'Developing';
  return 'N/A';
};

/**
 * Calculates the score for a single activity based on the centralized scoring guide.
 * This function is case-insensitive and awards a default of 1 point for any verified
 * activity that does not have a specific score defined.
 * It matches based on the first 4 letters of the category.
 * @param activity The activity to score.
 * @returns The calculated score as a number.
 */
const calculateActivityScore = (activity: Activity): number => {
  const category = (activity.category || "Other").trim().toLowerCase();

  // If there's no category or it's too short, it can't be matched reliably.
  if (category.length < 4) {
    return 1;
  }
  const categoryPrefix = category.substring(0, 4);

  // Find a case-insensitive match in the scoring map entries based on the prefix.
  const scoreMapEntries = Object.entries(ACTIVITY_SCORE_MAP);
  const matchedEntry = scoreMapEntries.find(
    ([key]) => key.toLowerCase().startsWith(categoryPrefix)
  );

  if (matchedEntry) {
    // If a match is found based on the first 4 letters, return its score.
    return matchedEntry[1];
  }

  // If no specific category matches, award a default score of 1 for any verified activity.
  return 1;
};


export function useStudentLeaderboard() {
  const { activities, loading: activitiesLoading } = useActivities();
  const { students, loading: studentsLoading } = useStudents();
  
  const loading = activitiesLoading || studentsLoading;

  const leaderboardData = useMemo(() => {
    if (loading) return [];

    // Only consider activities that have been verified by a faculty member.
    const verifiedActivities = activities.filter(
      (activity) => activity.status === 'Verified'
    );
    
    // This object will hold the calculated scores and category points for each student.
    const studentScores: { [studentId: string]: { score: number; categoryPoints: { [key: string]: { points: number; count: number } } } } = {};

    // Initialize every student with a score of 0.
    students.forEach(student => {
        studentScores[student.id] = { score: 0, categoryPoints: {} };
    });

    // Loop through each verified activity to calculate and assign points based on the scoring guide.
    verifiedActivities.forEach(activity => {
      // Ensure the student for this activity exists in our records.
      if (studentScores[activity.uid]) {
        const activityScore = calculateActivityScore(activity);
        studentScores[activity.uid].score += activityScore;
        
        const rawCategory = (activity.category || 'Other').trim();
        
        if (rawCategory.length >= 4) {
            const categoryPrefix = rawCategory.toLowerCase().substring(0, 4);

            // Find the canonical category from the scoring map to ensure consistent grouping.
            const scoreMapEntries = Object.entries(ACTIVITY_SCORE_MAP);
            const matchedEntry = scoreMapEntries.find(
                ([key]) => key.toLowerCase().startsWith(categoryPrefix)
            );
            
            // Use the official category name from the map if found, otherwise use the raw category name.
            // This groups points correctly even if there are casing differences in the data.
            const canonicalCategory = matchedEntry ? matchedEntry[0] : rawCategory;

            // Track points per category to find the student's top strength and for the tooltip breakdown.
            if (!studentScores[activity.uid].categoryPoints[canonicalCategory]) {
              studentScores[activity.uid].categoryPoints[canonicalCategory] = { points: 0, count: 0 };
            }
            studentScores[activity.uid].categoryPoints[canonicalCategory].points += activityScore;
            studentScores[activity.uid].categoryPoints[canonicalCategory].count += 1;
        } else {
            const category = 'Other';
             if (!studentScores[activity.uid].categoryPoints[category]) {
              studentScores[activity.uid].categoryPoints[category] = { points: 0, count: 0 };
            }
            studentScores[activity.uid].categoryPoints[category].points += activityScore;
            studentScores[activity.uid].categoryPoints[category].count += 1;
        }
      }
    });

    // Transform the raw scores into the final leaderboard data structure.
    const rankedStudents: Omit<StudentLeaderboardData, 'rank'>[] = Object.keys(studentScores).map(studentId => {
      const studentData = students.find(s => s.id === studentId);
      // This should always find a student, but it's a good safeguard.
      if (!studentData) return null;

      const { score, categoryPoints } = studentScores[studentId];

      // Determine the category where the student earned the most points.
      const topCategory = Object.keys(categoryPoints).length > 0
        ? Object.entries(categoryPoints).reduce((a, b) => b[1].points > a[1].points ? b : a)[0]
        : 'N/A';

      return {
        student: studentData,
        score: Math.round(score),
        employabilityIndex: getEmployabilityIndex(score),
        topCategory: topCategory,
        categoryPoints: categoryPoints,
      };
    }).filter((s): s is Omit<StudentLeaderboardData, 'rank'> => s !== null);

    // Sort students by score in descending order and assign a rank.
    return rankedStudents
      .sort((a, b) => b.score - a.score)
      .map((student, index) => ({
        ...student,
        rank: index + 1,
      }));

  }, [activities, students, loading]);

  return { leaderboardData, loading };
}
