
"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Download, Users, CheckCircle, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActivities } from "@/hooks/useActivities";
import { useStudents } from "@/hooks/useStudents";
import * as XLSX from "xlsx";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";
import type { Activity } from "@/lib/types";

export default function AnalyticsPage() {
  const [activityType, setActivityType] = useState<string>("all");
  const { toast } = useToast();
  const { activities, loading: activitiesLoading } = useActivities();
  const { students, loading: studentsLoading } = useStudents();

  const loading = activitiesLoading || studentsLoading;

  const filteredActivities = useMemo(() => {
    if (activityType === "all") {
      return activities;
    }
    return activities.filter((activity) => activity.category === activityType);
  }, [activities, activityType]);
  
  const stats = useMemo(() => {
    const uniqueStudentIds = new Set(filteredActivities.map(a => a.uid));
    return {
      submissions: filteredActivities.length,
      approved: filteredActivities.filter(a => a.status === 'Verified').length,
      pending: filteredActivities.filter(a => a.status === 'Not-Verified').length,
      students: uniqueStudentIds.size
    };
  }, [filteredActivities]);

  const handleDownload = () => {
    if (filteredActivities.length === 0) {
      toast({
        title: "No Data to Export",
        description: "There are no activities for the selected filter.",
        variant: "destructive",
      });
      return;
    }

    const reportData = filteredActivities.map(activity => {
        const student = students.find(s => s.id === activity.uid);
        return {
            "Student Name": activity.student.name,
            "Student Email": student?.email ?? 'N/A',
            "Activity Title": activity.activityTitle,
            "Status": activity.status,
            "Date": activity.date,
        };
    });
    
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, `Activity Report`);

    const fileName = activityType === 'all' ? 'full_activity_report.xlsx' : `${activityType.replace(/ /g, "_")}_report.xlsx`;
    XLSX.writeFile(workbook, fileName);

    toast({
      title: "Report Downloaded",
      description: `Report for ${activityType} has been downloaded.`,
    });
  };

  const getStatusVariant = (status: Activity["status"]) => {
    switch (status) {
      case "Verified":
        return "default";
      case "Not-Verified":
        return "destructive";
      default:
        return "secondary";
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
            <p className="text-muted-foreground">Gain insights into student engagement and activity trends.</p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={activityType} onValueChange={setActivityType}>
            <SelectTrigger className="w-[280px] bg-card">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              <SelectItem value="Conferences and workshops attended">Conferences and workshops attended</SelectItem>
              <SelectItem value="Certifications earned">Certifications earned</SelectItem>
              <SelectItem value="Club activities and volunteering efforts">Club activities and volunteering efforts</SelectItem>
              <SelectItem value="Competitions and academic contests">Competitions and academic contests</SelectItem>
              <SelectItem value="Leadership roles and internships">Leadership roles and internships</SelectItem>
              <SelectItem value="Community services done">Community services done</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleDownload}>
            <Download className="mr-2" />
            Download Report
          </Button>
        </div>
      </div>
      
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Students Logged</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{stats.students}</div>}
                <p className="text-xs text-muted-foreground">Unique students for this activity</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Submissions</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{stats.submissions}</div>}
                <p className="text-xs text-muted-foreground">Total submissions for this activity</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-500" />
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{stats.approved}</div>}
                <p className="text-xs text-muted-foreground">Verified submissions</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-yellow-500" />
            </CardHeader>
            <CardContent>
                {loading ? <Skeleton className="h-8 w-12" /> : <div className="text-2xl font-bold">{stats.pending}</div>}
                <p className="text-xs text-muted-foreground">Submissions awaiting review</p>
            </CardContent>
        </Card>
      </div>
      
        <Card className="rounded-2xl border shadow-lg">
            <CardHeader>
                <CardTitle>Student Submissions</CardTitle>
                <CardDescription>
                    {activityType === 'all' ? 'Showing all activities.' : `Showing activities for "${activityType}".`}
                </CardDescription>
            </CardHeader>
            <CardContent>
                 <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead>Activity Title</TableHead>
                            <TableHead>Date</TableHead>
                            <TableHead className="text-right">Status</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading && Array.from({length: 5}).map((_, i) => (
                            <TableRow key={`skeleton-${i}`}>
                                <TableCell><div className="flex items-center gap-3"><Skeleton className="h-10 w-10 rounded-full" /><Skeleton className="h-5 w-32" /></div></TableCell>
                                <TableCell><Skeleton className="h-5 w-48" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell className="text-right"><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                            </TableRow>
                        ))}
                        {!loading && filteredActivities.length > 0 ? (
                            filteredActivities.map(activity => (
                                <TableRow key={activity.id}>
                                    <TableCell>
                                        <div className="flex items-center gap-3">
                                            <Image
                                                src={activity.student.avatarUrl}
                                                width={40}
                                                height={40}
                                                alt={activity.student.name}
                                                className="rounded-full"
                                                data-ai-hint="user avatar"
                                            />
                                            <span className="font-medium">{activity.student.name}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="font-medium">{activity.activityTitle}</TableCell>
                                    <TableCell>{activity.date}</TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant={getStatusVariant(activity.status)}>
                                            {activity.status}
                                        </Badge>
                                    </TableCell>
                                </TableRow>
                            ))
                        ) : !loading && (
                            <TableRow>
                                <TableCell colSpan={4} className="h-24 text-center">
                                    No activities found for this filter.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    </div>
  );
}
