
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
import ApprovalsTable from "./components/approvals-table";
import { useToast } from "@/hooks/use-toast";
import { useActivities } from "@/hooks/useActivities";
import { Loader2 } from "lucide-react";
import { ACTIVITY_CATEGORIES } from "@/lib/constants";

export default function ApprovalsPage() {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const { activities, loading, updateActivityStatus, bulkUpdateActivityStatus } = useActivities();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [isBulkVerifying, setIsBulkVerifying] = useState(false);

  const filteredActivities = useMemo(() => {
    return activities.filter(activity => {
      const categoryMatch = categoryFilter === 'all' || activity.category === categoryFilter;
      const statusMatch = statusFilter === 'all' || activity.status === statusFilter;
      return categoryMatch && statusMatch;
    });
  }, [activities, categoryFilter, statusFilter]);


  const handleBulkApprove = async () => {
    const toVerify = selectedIds.filter(id => {
      const activity = activities.find(a => a.id === id);
      return activity && activity.status === 'Not-Verified';
    });

    if (toVerify.length === 0) {
        toast({
            title: "No activities to verify",
            description: "Please select one or more 'Not-Verified' activities.",
            variant: "destructive"
        });
        return;
    }

    setIsBulkVerifying(true);
    try {
        await bulkUpdateActivityStatus(toVerify, "Verified");
        toast({
            title: "Bulk Verification Successful",
            description: `${toVerify.length} activities have been verified.`,
        });
        setSelectedIds([]);
    } catch (error) {
        console.error("Bulk verification failed:", error);
        toast({
            title: "Bulk Verification Failed",
            description: "An error occurred while verifying activities. Please try again.",
            variant: "destructive"
        });
    } finally {
        setIsBulkVerifying(false);
    }
  };

  return (
    <div className="w-full space-y-8 flex flex-col flex-1">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Activity Verification</h1>
        <div className="flex items-center space-x-4">
          <Select value={categoryFilter} onValueChange={setCategoryFilter} disabled={isBulkVerifying}>
            <SelectTrigger className="w-[240px] bg-primary/10">
              <SelectValue placeholder="Filter by category" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {ACTIVITY_CATEGORIES.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={setStatusFilter} disabled={isBulkVerifying}>
            <SelectTrigger className="w-[180px] bg-primary/10">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Verified">Verified</SelectItem>
              <SelectItem value="Not-Verified">Not-Verified</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleBulkApprove} disabled={isBulkVerifying || selectedIds.length === 0}>
            {isBulkVerifying && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Bulk Verify ({selectedIds.length})
          </Button>
        </div>
      </div>
      <ApprovalsTable 
        activities={filteredActivities}
        loading={loading}
        selectedIds={selectedIds}
        setSelectedIds={setSelectedIds}
        updateActivityStatus={updateActivityStatus}
      />
    </div>
  );
}
