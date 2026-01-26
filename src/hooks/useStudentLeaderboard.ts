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

// Simplified logic to calculate the score for a single activity.
const calculateActivityScore = (activity: Activity): number => {
  // Ensure we have a category to work with, trim whitespace, and convert to lower case for consistent matching.
  const activityCategory = (activity.category || '').trim().toLowerCase();

  if (!activityCategory) {
    // If for some reason an activity has no category, let's give it a default of 1 point.
    return 1;
  }
  
  // Find the matching category key from our score map, ignoring case.
  const matchedKey = Object.keys(ACTIVITY_SCORE_MAP).find(key => key.toLowerCase() === activityCategory);

  // If a matching category is found in our map, return its score. Otherwise, return a default of 1 point.
  return matchedKey ? ACTIVITY_SCORE_MAP[matchedKey] : 1;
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
    const studentScores: { [studentId: string]: { score: number; categoryPoints: { [key: string]: number } } } = {};

    // Initialize every student with a score of 0.
    students.forEach(student => {
        studentScores[student.id] = { score: 0, categoryPoints: {} };
    });

    // Loop through each verified activity to calculate and assign points.
    verifiedActivities.forEach(activity => {
      // Ensure the student for this activity exists in our records.
      if (studentScores[activity.uid]) {
        const activityScore = calculateActivityScore(activity);
        studentScores[activity.uid].score += activityScore;
        
        const category = activity.category || 'Other';

        // Track points per category to find the student's top strength.
        if (!studentScores[activity.uid].categoryPoints[category]) {
          studentScores[activity.uid].categoryPoints[category] = 0;
        }
        studentScores[activity.uid].categoryPoints[category] += activityScore;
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
        ? Object.entries(categoryPoints).reduce((a, b) => b[1] > a[1] ? b : a)[0]
        : 'N/A';

      return {
        student: studentData,
        score: Math.round(score),
        employabilityIndex: getEmployabilityIndex(score),
        topCategory: topCategory,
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
