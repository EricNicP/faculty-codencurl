
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, update } from 'firebase/database';
import type { Activity, Student } from '@/lib/types';
import { useAuth } from './use-auth';
import { useStudents } from './useStudents';

export function useActivities() {
  const { user } = useAuth();
  const { students, loading: studentsLoading } = useStudents();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user || studentsLoading) {
      setActivities([]);
      setLoading(true);
      return;
    }

    const activitiesRef = ref(rtdb, 'participated_events');

    const unsubscribe = onValue(activitiesRef, (snapshot) => {
      const studentMap = new Map<string, Student>();
      students.forEach(student => studentMap.set(student.id, student));

      const activitiesData: Activity[] = [];
      const eventsData = snapshot.val();
      
      if (eventsData) {
          for (const id in eventsData) {
              const activity = eventsData[id];
              if (activity && activity.uid) {
                const student = studentMap.get(activity.uid);
                
                activitiesData.push({ 
                  id,
                  uid: activity.uid,
                  activityTitle: activity.title || "Untitled Activity",
                  category: activity.category || activity.type || "General",
                  type: activity.type || "General",
                  date: activity.date || new Date().toISOString().split('T')[0],
                  description: activity.description || "",
                  status: activity.status || "Not-Verified",
                  proofUrl: activity.certificateDataUrl || activity.proofUrl || activity.ProofUrl || activity.proof,
                  keywords: activity.keywords,
                  image: activity.image,
                  noOfAttendees: activity.noOfAttendees,
                  student: {
                    id: activity.uid,
                    name: student?.name || 'Unknown Student',
                    avatarUrl: student?.avatarUrl || `https://picsum.photos/seed/${activity.uid.substring(0,5)}/40/40`,
                  },
                });
              }
          }
      }
      setActivities(activitiesData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user, students, studentsLoading]);

  const updateActivityStatus = async (activityId: string, status: 'Verified' | 'Not-Verified') => {
    if (!user) return;
    const activityRef = ref(rtdb, `participated_events/${activityId}`);
    await update(activityRef, { status });
  };
  
  const bulkUpdateActivityStatus = async (activityIds: string[], status: 'Verified' | 'Not-Verified') => {
    if (!user) return;
    const updates: { [key: string]: any } = {};
    activityIds.forEach(id => {
      updates[`/participated_events/${id}/status`] = status;
    });
    if (Object.keys(updates).length > 0) {
      await update(ref(rtdb), updates);
    }
  };

  return { activities, loading: loading || studentsLoading, updateActivityStatus, bulkUpdateActivityStatus };
}
