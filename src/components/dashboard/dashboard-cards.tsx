
"use client";

import { useMemo } from 'react';
import { Card } from "@/components/ui/card";
import { Bell, Users, FileText, CheckSquare } from "lucide-react";
import Link from "next/link";
import { useActivities } from '@/hooks/useActivities';
import { useStudents } from '@/hooks/useStudents';
import { useEvents } from '@/hooks/useEvents';
import { Skeleton } from '../ui/skeleton';
import AnimatedNumber from '@/components/ui/animated-number';

const iconMap: {[key: string]: React.ElementType} = {
  approvals: Bell,
  students: Users,
  activities: CheckSquare,
  portfolios: FileText,
};

const dashboardCardsData = [
  {
    title: 'Pending Verification',
    valueKey: 'pendingActivities',
    description: 'Activities awaiting your review',
    icon: 'approvals',
    link: '/approvals',
  },
  {
    title: 'Total Students',
    valueKey: 'totalStudents',
    description: 'Across all departments',
    icon: 'students',
    link: '/portfolios',
  },
  {
    title: 'Events Logged',
    valueKey: 'totalEvents',
    description: 'All events this semester',
    icon: 'activities',
    link: '/add-events',
  },
  {
    title: 'Verified Activities',
    valueKey: 'verifiedActivities',
    description: 'Total verified activities',
    icon: 'portfolios',
    link: '/portfolios',
  },
];


export default function DashboardCards() {
  const { activities, loading: activitiesLoading } = useActivities();
  const { students, loading: studentsLoading } = useStudents();
  const { events, loading: eventsLoading } = useEvents();

  const isLoading = activitiesLoading || studentsLoading || eventsLoading;

  const dynamicCardValues = useMemo(() => {
    if (isLoading) {
      return {
        pendingActivities: 0,
        totalStudents: 0,
        totalEvents: 0,
        verifiedActivities: 0,
      };
    }
    return {
      pendingActivities: activities.filter(a => a.status === 'Not-Verified').length,
      totalStudents: students.length,
      totalEvents: events.length,
      verifiedActivities: activities.filter(a => a.status === 'Verified').length,
    };
  }, [activities, students, events, isLoading]);


  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {dashboardCardsData.map((card) => {
        const Icon = iconMap[card.icon];
        const value = dynamicCardValues[card.valueKey as keyof typeof dynamicCardValues];

        return (
          <Card key={card.title} className="rounded-2xl border p-6 shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
            <Link href={card.link}>
              <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 className="text-sm font-medium text-muted-foreground">{card.title}</h3>
                <div className="rounded-full border border-foreground/20 p-2">
                  <Icon className="h-4 w-4 text-foreground" />
                </div>
              </div>
              <div>
                {isLoading ? (
                  <Skeleton className="h-8 w-1/3 mt-1" />
                ) : (
                  <AnimatedNumber value={value} className="text-3xl font-bold text-foreground" />
                )}
                <p className="text-xs text-muted-foreground">{card.description}</p>
              </div>
            </Link>
          </Card>
        );
      })}
    </div>
  );
}
