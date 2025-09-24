
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, update, get } from 'firebase/database';
import type { Activity } from '@/lib/types';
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
      const data = snapshot.val();
      if (data) {
          for (const id in data) {
              const activity = data[id];
              // Ensure activity and activity.uid exist before processing
              if (activity && activity.uid) {
                const studentData = Object.values(usersData).find((u: any) => u.email === activity.email) || { fullName: 'Unknown Student', email: 'Unknown email' };
                
                activitiesData.push({ 
                  id, 
                  ...activity,
                  // Remapping to match the old Activity type for component compatibility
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
      setActivities(activitiesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const updateActivityStatus = async (activityId: string, status: 'Verified' | 'Not-Verified') => {
    if (!user) return;
    const activityRef = ref(rtdb, `participated_events/${activityId}`);
    await update(activityRef, { status });
  };

  return { activities, loading, updateActivityStatus };
}
