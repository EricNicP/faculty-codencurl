
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, onValue, get } from 'firebase/database';
import type { AwardedBadge, Student } from '@/lib/types';
import { useAuth } from './use-auth';

export type EnrichedAwardedBadge = AwardedBadge & {
    student?: Student;
};

export function useAwardedBadges() {
    const { user } = useAuth();
    const [awardedBadges, setAwardedBadges] = useState<EnrichedAwardedBadge[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!user) {
            setAwardedBadges([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        const awardedBadgesRef = ref(rtdb, `awarded_badges`);
        const usersRef = ref(rtdb, 'users');

        const unsubscribe = onValue(awardedBadgesRef, async (snapshot) => {
            const usersSnapshot = await get(usersRef);
            const usersData = usersSnapshot.val() || {};

            const badgesData: EnrichedAwardedBadge[] = [];
            const data = snapshot.val();
            if (data) {
                for (const id in data) {
                    const awardedBadge = data[id];
                    const studentInfo = usersData[awardedBadge.studentId];
                    
                    const enrichedBadge: EnrichedAwardedBadge = { 
                        id, 
                        ...awardedBadge
                    };

                    if (studentInfo) {
                        enrichedBadge.student = {
                            id: awardedBadge.studentId,
                            name: studentInfo.fullName,
                            email: studentInfo.email,
                            interests: studentInfo.interests || [],
                            phone: studentInfo.phone,
                            avatarUrl: `https://picsum.photos/seed/${awardedBadge.studentId.substring(0,5)}/40/40`,
                        };
                    }

                    badgesData.push(enrichedBadge);
                }
            }
            
            setAwardedBadges(badgesData.sort((a, b) => new Date(b.awardedAt).getTime() - new Date(a.awardedAt).getTime()));
            setLoading(false);
        });

        return () => unsubscribe();
    }, [user]);

    return { awardedBadges, loading };
}
