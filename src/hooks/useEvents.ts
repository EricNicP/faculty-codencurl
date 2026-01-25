
"use client";

import { useState, useEffect } from 'react';
import { rtdb } from '@/lib/firebase';
import { ref, get } from 'firebase/database';
import type { Event } from '@/lib/types';
import { useAuth } from './use-auth';

export function useEvents() {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      if (!user) {
          setEvents([]);
          setLoading(false);
          return;
      };

      setLoading(true);
      const eventsRef = ref(rtdb, 'events');
      try {
        const snapshot = await get(eventsRef);
        const eventsData: Event[] = [];
        const data = snapshot.val();
        if (data) {
            for (const id in data) {
                eventsData.push({ id, ...data[id] });
            }
        }
        setEvents(eventsData.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
      } catch (error) {
        console.error("Error fetching events: ", error);
        setEvents([]);
      } finally {
        setLoading(false);
      }
    }

    fetchEvents();
  }, [user]);

  return { events, loading };
}
