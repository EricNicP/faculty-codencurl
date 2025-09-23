
"use client";

import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, where, onSnapshot, doc, updateDoc } from 'firebase/firestore';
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
    const q = query(collection(db, 'activities'), where('adminId', '==', user.uid));

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const activitiesData: Activity[] = [];
      querySnapshot.forEach((doc) => {
        activitiesData.push({ id: doc.id, ...doc.data() } as Activity);
      });
      setActivities(activitiesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const updateActivityStatus = async (activityId: string, status: 'Approved' | 'Rejected') => {
    if (!user) return;
    const activityRef = doc(db, 'activities', activityId);
    await updateDoc(activityRef, { status });
  };

  return { activities, loading, updateActivityStatus };
}
