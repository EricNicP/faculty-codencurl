
"use\ client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import type { AttendanceData } from '@/lib/types';
import { useAuth } from './use-auth';

export function useAttendance() {
  const { user } = useAuth();
  const [attendanceData, setAttendanceData] = useState<Record<string, AttendanceData>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setAttendanceData({});
        setLoading(false);
        return;
    };

    setLoading(true);
    const attendanceRef = ref(rtdb, `attendance`);

    const unsubscribe = onValue(attendanceRef, (snapshot) => {
      const data = snapshot.val() || {};
      const processedData: Record<string, AttendanceData> = {};
       for (const studentKey in data) {
          if (data[studentKey].email) {
              processedData[data[studentKey].email] = data[studentKey];
          }
      }
      setAttendanceData(processedData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { attendanceData, loading };
}
