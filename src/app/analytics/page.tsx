
"use client";

import { useState } from "react";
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
import type { Activity } from "@/lib/types";

export default function AnalyticsPage() {
  const [activityType, setActivityType] = useState<string>("all");
  const { toast } = useToast();

  const handleDownload = () => {
    toast({
      title: "Report Downloaded",
      description: "Your analytics report has been successfully downloaded.",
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
