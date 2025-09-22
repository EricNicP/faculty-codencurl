"use client";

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

export default function AnalyticsTable() {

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
    <Card className="rounded-2xl shadow-md">
      <CardHeader>
        <CardTitle>Detailed Activity Report</CardTitle>
        <CardDescription>A comprehensive breakdown of all student activities logged in the system.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead>Student</TableHead>
                <TableHead className="hidden sm:table-cell">Activity Title</TableHead>
                <TableHead className="hidden md:table-cell">Category</TableHead>
                <TableHead className="hidden lg:table-cell">Date Submitted</TableHead>
                <TableHead className="text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allActivities.map((activity) => (
                <TableRow key={activity.activityTitle + activity.student.name}>
                  <TableCell>
                    <div className="font-medium">{activity.student.name}</div>
                    <div className="text-sm text-muted-foreground sm:hidden">{activity.activityTitle}</div>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">{activity.activityTitle}</TableCell>
                  <TableCell className="hidden md:table-cell">{activity.category}</TableCell>
                  <TableCell className="hidden lg:table-cell">{activity.date}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={getStatusVariant(activity.status)} className="capitalize">
                      {activity.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
