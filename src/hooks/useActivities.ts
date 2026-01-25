
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, update, get } from 'firebase/database';
import type { Activity, Student } from '@/lib/types';
import { useAuth } from './use-auth';

export function useActivities() {
  const { user } = useAuth();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setActivities([]);
        setLoading(false);
        return;
    };

    setLoading(true);
    const activitiesRef = ref(rtdb, `participated_events`);
    const usersRef = ref(rtdb, 'users');

    const unsubscribe = onValue(activitiesRef, async (snapshot) => {
      const usersSnapshot = await get(usersRef);
      const usersData = usersSnapshot.val() || {};

      const activitiesData: Activity[] = [];
      const eventsData = snapshot.val();
      
      if (eventsData) {
          for (const id in eventsData) {
              const activity = eventsData[id];
              // Ensure activity and activity.uid exist before processing
              if (activity && activity.uid) {
                const studentData = usersData[activity.uid] || { fullName: 'Unknown Student' };
                
                activitiesData.push({ 
                  id, 
                  ...activity,
                  activityTitle: activity.title,
                  category: activity.type,
                  student: {
                    id: activity.uid,
                    name: studentData.fullName,
                    avatarUrl: `https://picsum.photos/seed/${activity.uid.substring(0,5)}/40/40`,
                  },
                });
              }
          }
      }
      setActivities(activitiesData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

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

  return { activities, loading, updateActivityStatus, bulkUpdateActivityStatus };
}
