
"use client";

import { useState, useEffect, useMemo } from 'react';
import { useActivities } from './useActivities';
import { useStudents } from './useStudents';
import type { Student, Activity, StudentLeaderboardData } from '@/lib/types';

const SCORE_MAP: { [key: string]: number } = {
  "Leadership roles and internships": 10,
  "Competitions and academic contests": 8,
  "Conferences and workshops attended": 7,
  "Certifications earned": 5,
  "Club activities and volunteering efforts": 4,
  "Community services done": 3,
};

const getEmployabilityIndex = (score: number): StudentLeaderboardData['employabilityIndex'] => {
  if (score > 100) return 'Industry Ready';
  if (score > 50) return 'High Potential';
  if (score > 20) return 'Developing';
  return 'N/A';
};

const calculateActivityScore = (activity: Activity): number => {
  const activityCategory = activity.category ? activity.category.trim().toLowerCase() : '';
  
  // Find the correct key from SCORE_MAP case-insensitively
  const matchedKey = Object.keys(SCORE_MAP).find(key => key.toLowerCase() === activityCategory);

  if (!matchedKey) {
    return 0;
  }

  let score = SCORE_MAP[matchedKey];
  
  const title = activity.activityTitle.toLowerCase();

  // Override score for Seminars to 3 points as requested
  if (matchedKey.toLowerCase() === 'conferences and workshops attended' && title.includes('seminar')) {
    score = 3;
  }

  if (title.includes('national')) {
    score *= 1.5;
  } else if (title.includes('state')) {
    score *= 1.2;
  }
  return score;
};

export function useStudentLeaderboard() {
  const { activities, loading: activitiesLoading } = useActivities();
  const { students, loading: studentsLoading } = useStudents();
  
  const loading = activitiesLoading || studentsLoading;

  const leaderboardData = useMemo(() => {
    if (loading) return [];

    const verifiedActivities = activities.filter(
      (activity) => activity.status === 'Verified'
    );
    
    const studentScores: { [studentId: string]: { score: number; categoryPoints: { [key: string]: number } } } = {};

    students.forEach(student => {
        studentScores[student.id] = { score: 0, categoryPoints: {} };
    });

    verifiedActivities.forEach(activity => {
      if (studentScores[activity.uid]) {
        const activityScore = calculateActivityScore(activity);
        studentScores[activity.uid].score += activityScore;

        const categoryKey = Object.keys(SCORE_MAP).find(key => key.toLowerCase() === (activity.category || '').trim().toLowerCase()) || 'Other';

        if (!studentScores[activity.uid].categoryPoints[categoryKey]) {
          studentScores[activity.uid].categoryPoints[categoryKey] = 0;
        }
        studentScores[activity.uid].categoryPoints[categoryKey] += activityScore;
      }
    });

    const rankedStudents: Omit<StudentLeaderboardData, 'rank'>[] = Object.keys(studentScores).map(studentId => {
      const studentData = students.find(s => s.id === studentId);
      if (!studentData) return null;

      const { score, categoryPoints } = studentScores[studentId];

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

    // Sort by score and assign rank
    return rankedStudents
      .sort((a, b) => b.score - a.score)
      .map((student, index) => ({
        ...student,
        rank: index + 1,
      }));

  }, [activities, students, loading]);

  return { leaderboardData, loading };
}
