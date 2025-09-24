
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
    const studentsRef = ref(rtdb, `users`);

    const unsubscribe = onValue(studentsRef, (snapshot) => {
      const studentsData: Student[] = [];
       const data = snapshot.val();
       if (data) {
           for (const id in data) {
               const student = data[id];
               studentsData.push({ 
                 id, 
                 name: student.fullName,
                 email: student.email,
                 interests: student.interests || [],
                 phone: student.phone,
                 avatarUrl: `https://picsum.photos/seed/${id.substring(0,5)}/40/40`,
               });
           }
       }
      setStudents(studentsData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return { students, loading };
}
