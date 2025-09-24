
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue } from 'firebase/database';
import type { Student } from '@/lib/types';
import { useAuth } from './use-auth';

export function useStudents() {
  const { user } = useAuth();
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
        setStudents([]);
        setLoading(false);
        return;
    };

    setLoading(true);
    const studentsRef = ref(rtdb, `students/${user.uid}`);

    const unsubscribe = onValue(studentsRef, (snapshot) => {
      const studentsData: Student[] = [];
       const data = snapshot.val();
       if (data) {
           for (const id in data) {
               studentsData.push({ id, ...data[id] });
           }
       }
      setStudents(studentsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { students, loading };
}
