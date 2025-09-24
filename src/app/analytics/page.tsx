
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
import AnalyticsCharts from "@/components/analytics/analytics-charts";
import AnalyticsCards from "@/components/analytics/analytics-cards";
import AnalyticsTable from "@/components/analytics/analytics-table";
import { Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useActivities } from "@/hooks/useActivities";
import { useStudents } from "@/hooks/useStudents";
import { useGpa } from "@/hooks/useGpa";
import { useAttendance } from "@/hooks/useAttendance";
import * as XLSX from "xlsx";

export default function AnalyticsPage() {
  const [activityType, setActivityType] = useState<string>("all");
  const { toast } = useToast();
  const { activities } = useActivities();
  const { students } = useStudents();
  const { gpaData } = useGpa();
  const { attendanceData } = useAttendance();

  const filteredActivities = useMemo(() => {
    if (activityType === "all") {
      return activities;
    }
    return activities.filter((activity) => activity.category === activityType);
  }, [activities, activityType]);

  const handleDownload = () => {
    if (students.length === 0) {
      toast({
        title: "No Data to Export",
        description: "There are no students to generate a report for.",
        variant: "destructive",
      });
      return;
    }

    const reportData = students.map(student => {
      const studentGpa = gpaData[student.email] || {};
      const studentAttendance = attendanceData[student.email] || {};
      const studentActivities = activities.filter(a => a.uid === student.id && a.status === 'Verified');

      const academicAchievements = studentActivities
        .map(a => a.activityTitle)
        .join(', ');

      const semesters = Object.keys(studentGpa).filter(k => k.startsWith('sem-'));
      const currentSemester = semesters.length > 0 ? Math.max(...semesters.map(s => parseInt(s.split('-')[1]))) : 'N/A';

      // Placeholder data for fields not in the database
      const categoryOptions = ['General', 'SC', 'ST', 'OBC', 'EWS'];
      const studentCategory = categoryOptions[Math.floor(Math.random() * categoryOptions.length)];
      const dept = "Computer Science";
      const year = "Third Year";

      return {
        "Student ID": student.id,
        "Category": studentCategory,
        "Attendance (%)": studentAttendance.avg_percentage || 'N/A',
        "current semester": currentSemester,
        "CGPA": studentGpa.gpa || 'N/A',
        "Academic Achievements": academicAchievements || 'None',
        "dept": dept,
        "year": year
      };
    });
    
    const worksheet = XLSX.utils.json_to_sheet(reportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Analytics Report");

    XLSX.writeFile(workbook, "analytics-report.xlsx");

    toast({
      title: "Report Downloaded",
      description: "Your analytics report has been successfully downloaded as an Excel file.",
    });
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
            <SelectTrigger className="w-[180px] bg-card">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="Seminar">Seminar</SelectItem>
              <SelectItem value="Workshop">Workshop</SelectItem>
              <SelectItem value="Internship">Internship</SelectItem>
              <SelectItem value="Certification">Certification</SelectItem>
              <SelectItem value="Conference">Conference</SelectItem>
              <SelectItem value="Volunteering">Volunteering</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleDownload}>
            <Download className="mr-2" />
            Download Report
          </Button>
        </div>
      </div>
      
      <AnalyticsCards />
      
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-8">
            <AnalyticsCharts />
        </div>
        <div className="lg:col-span-1">
            <AnalyticsTable filter={activityType} />
        </div>
      </div>
    </div>
  );
}
