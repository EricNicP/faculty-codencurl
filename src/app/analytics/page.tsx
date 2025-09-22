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

export default function AnalyticsPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Analytics & Reports</h1>
        <div className="flex items-center space-x-4">
          <Select>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="seminar">Seminar</SelectItem>
              <SelectItem value="workshop">Workshop</SelectItem>
              <SelectItem value="internship">Internship</SelectItem>
              <SelectItem value="certification">Certification</SelectItem>
              <SelectItem value="conference">Conference</SelectItem>
              <SelectItem value="volunteering">Volunteering</SelectItem>
            </SelectContent>
          </Select>
          <Button>Download Report</Button>
        </div>
      </div>
      
      <AnalyticsCards />
      
      <div className="grid grid-cols-1 gap-8">
        <AnalyticsCharts />
      </div>

      <AnalyticsTable />
    </div>
  );
}
