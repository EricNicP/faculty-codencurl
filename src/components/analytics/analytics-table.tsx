
"use client";

import { useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Activity } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useActivities } from "@/hooks/useActivities";
import { Skeleton } from "../ui/skeleton";

type AnalyticsTableProps = {
  filter: string;
};

export default function AnalyticsTable({ filter }: AnalyticsTableProps) {
  const { activities, loading } = useActivities();

  const filteredActivities = useMemo(() => {
    if (filter === 'all') {
      return activities;
    }
    return activities.filter(activity => activity.category === filter);
  }, [activities, filter]);

  const getStatusVariant = (status: Activity["status"]) => {
    switch (status) {
      case "Verified":
        return "default";
      case "Not-Verified":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <Card className="rounded-2xl border shadow-lg h-full transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
      <CardHeader>
        <CardTitle>Detailed Activity Report</CardTitle>
        <CardDescription>A comprehensive breakdown of all student activities.</CardDescription>
      </CardHeader>
      <CardContent>
        <ScrollArea className="h-[670px]">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Student</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && Array.from({length: 10}).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                    <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                </TableRow>
              ))}
              {!loading && filteredActivities.map((activity) => (
                <TableRow key={activity.id}>
                  <TableCell>
                    <div className="font-medium">{activity.student.name}</div>
                    <div className="text-sm text-muted-foreground">{activity.activityTitle}</div>
                  </TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getStatusVariant(activity.status)} className="capitalize">
                      {activity.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
