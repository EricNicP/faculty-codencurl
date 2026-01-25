"use client";

import { useMemo } from 'react';
import { useActivities } from './useActivities';
import { useStudents } from './useStudents';
import type { Activity, StudentLeaderboardData } from '@/lib/types';

// 1. A clear and simple scoring system for each activity category.
const SCORE_MAP: { [key: string]: number } = {
  "Leadership roles and internships": 10,
  "Competitions and academic contests": 8,
  "Conferences and workshops attended": 6,
  "Certifications earned": 5,
  "Club activities and volunteering efforts": 4,
  "Community services done": 2,
};

// Helper function to determine a student's "Employability Index" based on their score.
const getEmployabilityIndex = (score: number): StudentLeaderboardData['employabilityIndex'] => {
  if (score >= 50) return 'Industry Ready';
  if (score >= 25) return 'High Potential';
  if (score > 10) return 'Developing';
  return 'N/A';
};

// 2. Simplified logic to calculate the score for a single activity.
const calculateActivityScore = (activity: Activity): number => {
  // Ensure we have a category to work with, trim whitespace, and convert to lower case for consistent matching.
  const activityCategory = (activity.category || '').trim().toLowerCase();

  if (!activityCategory) {
    return 0;
  }
  
  // Find the matching category key from our score map, ignoring case.
  const matchedKey = Object.keys(SCORE_MAP).find(key => key.toLowerCase() === activityCategory);

  // If a matching category is found in our map, return its score. Otherwise, return 0.
  return matchedKey ? SCORE_MAP[matchedKey] : 0;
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

    // 3. Loop through each verified activity to calculate and assign points.
    verifiedActivities.forEach(activity => {
      // Ensure the student for this activity exists in our records.
      if (studentScores[activity.uid]) {
        const activityScore = calculateActivityScore(activity);
        studentScores[activity.uid].score += activityScore;

        const categoryKey = Object.keys(SCORE_MAP).find(key => key.toLowerCase() === (activity.category || '').trim().toLowerCase()) || 'Other';

        // Track points per category to find the student's top strength.
        if (!studentScores[activity.uid].categoryPoints[categoryKey]) {
          studentScores[activity.uid].categoryPoints[categoryKey] = 0;
        }
        studentScores[activity.uid].categoryPoints[categoryKey] += activityScore;
      }
    });

    // 4. Transform the raw scores into the final leaderboard data structure.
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

    // 5. Sort students by score in descending order and assign a rank.
    return rankedStudents
      .sort((a, b) => b.score - a.score)
      .map((student, index) => ({
        ...student,
        rank: index + 1,
      }));

  }, [activities, students, loading]);

  return { leaderboardData, loading };
}
