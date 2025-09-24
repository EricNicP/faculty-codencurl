
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, update } from 'firebase/database';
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
    const activitiesRef = ref(rtdb, `activities/${user.uid}`);

    const unsubscribe = onValue(activitiesRef, (snapshot) => {
      const activitiesData: Activity[] = [];
      const data = snapshot.val();
      if (data) {
          for (const id in data) {
              activitiesData.push({ id, ...data[id] });
          }
      }
      setActivities(activitiesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const updateActivityStatus = async (activityId: string, status: 'Approved' | 'Rejected') => {
    if (!user) return;
    const activityRef = ref(rtdb, `activities/${user.uid}/${activityId}`);
    await update(activityRef, { status });
  };

  return { activities, loading, updateActivityStatus };
}
