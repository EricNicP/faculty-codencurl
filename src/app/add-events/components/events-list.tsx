
"use client";

import { useState, useEffect } from "react";
import { rtdb } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { useEvents } from "@/hooks/useEvents";
import { useStudents } from "@/hooks/useStudents";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Skeleton } from "@/components/ui/skeleton";
import type { Event, Student } from "@/lib/types";
import Image from "next/image";
import { Users, Calendar, Hash, Info } from "lucide-react";
import { Badge } from "@/components/ui/badge";

type EventInterests = {
  [eventId: string]: string[];
};

export default function EventsList() {
  const { events, loading: loadingEvents } = useEvents();
  const { students, loading: loadingStudents } = useStudents();
  const [eventInterests, setEventInterests] = useState<EventInterests>({});
  const [loadingInterests, setLoadingInterests] = useState(true);

  useEffect(() => {
    const interestsRef = ref(rtdb, "event_interests");
    const unsubscribe = onValue(interestsRef, (snapshot) => {
      const data = snapshot.val() || {};
      setEventInterests(data);
      setLoadingInterests(false);
    });
    return () => unsubscribe();
  }, []);

  const getInterestedStudents = (eventId: string): Student[] => {
    const interestedStudentIds = eventInterests[eventId] || [];
    return students.filter(student => interestedStudentIds.includes(student.id));
  };
  
  const isLoading = loadingEvents || loadingStudents || loadingInterests;

  return (
    <Card className="rounded-2xl border shadow-lg">
      <CardHeader>
        <CardTitle>Current Events</CardTitle>
        <CardDescription>A list of all scheduled events and interested students.</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-16 w-full rounded-lg" />
            ))}
          </div>
        ) : events.length > 0 ? (
          <Accordion type="single" collapsible className="w-full">
            {events.map((event) => {
              const interestedStudents = getInterestedStudents(event.id);
              return (
                <AccordionItem value={event.id} key={event.id}>
                  <AccordionTrigger>
                    <div className="flex flex-col items-start text-left">
                       <p className="font-semibold">{event.title}</p>
                       <p className="text-sm text-muted-foreground">{event.type}</p>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4 px-2">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Calendar className="h-4 w-4" /> <span>{event.date}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Info className="h-4 w-4" /> <span>{event.description}</span>
                        </div>
                        <div className="flex items-center gap-2">
                             <Hash className="h-4 w-4 text-muted-foreground" />
                            <div className="flex flex-wrap gap-1">
                                {event.keywords.map(k => <Badge key={k} variant="secondary">{k}</Badge>)}
                            </div>
                        </div>

                        <div className="pt-4">
                            <h4 className="font-semibold mb-3 flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Interested Students ({interestedStudents.length})
                            </h4>
                            {interestedStudents.length > 0 ? (
                                <ul className="space-y-3">
                                    {interestedStudents.map(student => (
                                        <li key={student.id} className="flex items-center gap-3">
                                             <Image
                                                src={student.avatarUrl}
                                                width={32}
                                                height={32}
                                                alt={student.name}
                                                className="rounded-full"
                                                data-ai-hint="student avatar"
                                            />
                                            <div>
                                                <p className="font-medium text-sm">{student.name}</p>
                                                <p className="text-xs text-muted-foreground">{student.email}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-sm text-muted-foreground">No students matched for this event yet.</p>
                            )}
                        </div>

                    </div>
                  </AccordionContent>
                </AccordionItem>
              );
            })}
          </Accordion>
        ) : (
          <div className="flex flex-col items-center justify-center h-48 text-center">
            <Users className="w-12 h-12 text-muted-foreground" />
            <p className="mt-4 text-muted-foreground">No events have been created yet.</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
