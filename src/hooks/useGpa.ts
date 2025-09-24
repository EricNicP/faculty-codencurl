
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import type { GpaData } from '@/lib/types';
import { useAuth } from './use-auth';

export function useGpa() {
  const { user } = useAuth();
  const [gpaData, setGpaData] = useState<Record<string, GpaData>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setGpaData({});
        setLoading(false);
        return;
    };

    setLoading(true);
    const gpaRef = ref(rtdb, `gpa`);

    const unsubscribe = onValue(gpaRef, (snapshot) => {
      const data = snapshot.val() || {};
      const processedData: Record<string, GpaData> = {};
      for (const studentKey in data) {
          if (data[studentKey].email) {
              processedData[data[studentKey].email] = data[studentKey];
          }
      }
      setGpaData(processedData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { gpaData, loading };
}
