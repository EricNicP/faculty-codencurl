
"use client";

import { useMemo } from 'react';
import { Card } from "@/components/ui/card";
import { Bell, Users, FileText, CheckSquare } from "lucide-react";
import Link from "next/link";
import { useActivities } from '@/hooks/useActivities';
import { useStudents } from '@/hooks/useStudents';
import { Skeleton } from '../ui/skeleton';

const iconMap: {[key: string]: React.ElementType} = {
  approvals: Bell,
  students: Users,
  activities: CheckSquare,
  portfolios: FileText,
};

const dashboardCardsData = [
  {
    title: 'Pending Verification',
    valueKey: 'pending',
    description: 'Activities awaiting your review',
    icon: 'approvals',
    link: '/approvals',
  },
  {
    title: 'Total Students',
    valueKey: 'students',
    description: 'Across all departments',
    icon: 'students',
    link: '/portfolios',
  },
  {
    title: 'Events Logged',
    valueKey: 'total',
    description: 'All activities this semester',
    icon: 'activities',
    link: '/analytics',
  },
  {
    title: 'Verified Activities',
    valueKey: 'verified',
    description: 'Total verified activities',
    icon: 'portfolios',
    link: '/portfolios',
  },
];


export default function DashboardCards() {
  const { activities, loading: activitiesLoading } = useActivities();
  const { students, loading: studentsLoading } = useStudents();

  const dynamicCardValues = useMemo(() => {
    if (activitiesLoading || studentsLoading) {
      return {
        pending: 0,
        students: 0,
        total: 0,
        verified: 0,
      };
    }
    return {
      pending: activities.filter(a => a.status === 'Not-Verified').length,
      students: students.length,
      total: activities.length,
      verified: activities.filter(a => a.status === 'Verified').length,
    };
  }, [activities, students, activitiesLoading, studentsLoading]);

  const isLoading = activitiesLoading || studentsLoading;

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
      {dashboardCardsData.map((card) => {
        const Icon = iconMap[card.icon];
        const value = dynamicCardValues[card.valueKey as keyof typeof dynamicCardValues];

        return (
          <Card key={card.title} className="rounded-2xl border p-6 shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
            <Link href={card.link}>
              <div className="flex flex-row items-center justify-between space-y-0 pb-2">
                <h3 className="text-sm font-medium text-gray-500">{card.title}</h3>
                <div className="rounded-full bg-primary/10 p-2">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
              </div>
              <div>
                {isLoading ? (
                  <Skeleton className="h-8 w-1/3 mt-1" />
                ) : (
                  <div className="text-3xl font-bold text-gray-900">{value}</div>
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
