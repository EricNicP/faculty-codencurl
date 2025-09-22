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
    <Card className="rounded-2xl shadow-lg">
      <CardHeader>
        <CardTitle>Detailed Report</CardTitle>
        <CardDescription>A detailed breakdown of all student activities.</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Student</TableHead>
                <TableHead>Activity Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Date Submitted</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allActivities.map((activity) => (
                <TableRow key={activity.activityTitle + activity.student.name}>
                  <TableCell>
                    <div className="font-medium">{activity.student.name}</div>
                  </TableCell>
                  <TableCell>{activity.activityTitle}</TableCell>
                  <TableCell>{activity.category}</TableCell>
                  <TableCell>{activity.date}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusVariant(activity.status)}>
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
