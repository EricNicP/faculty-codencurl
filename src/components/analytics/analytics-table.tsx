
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
import { allActivities } from "@/lib/data";
import type { Activity } from "@/lib/types";
import { ScrollArea } from "@/components/ui/scroll-area";

type AnalyticsTableProps = {
  filter: string;
};

export default function AnalyticsTable({ filter }: AnalyticsTableProps) {
  const filteredActivities = useMemo(() => {
    if (filter === 'all') {
      return allActivities;
    }
    return allActivities.filter(activity => activity.category === filter);
  }, [filter]);

  const getStatusVariant = (status: Activity["status"]) => {
    switch (status) {
      case "Approved":
        return "default";
      case "Pending":
        return "secondary";
      case "Rejected":
        return "destructive";
      default:
        return "outline";
    }
  };

  return (
    <Card className="rounded-2xl border shadow-lg h-full transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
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
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredActivities.map((activity) => (
                <TableRow key={activity.activityTitle + activity.student.name}>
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
