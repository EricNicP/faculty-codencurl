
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
import ApprovalsTable from "./components/approvals-table";
import { useToast } from "@/hooks/use-toast";

export default function ApprovalsPage() {
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();

  const handleBulkApprove = () => {
    toast({
      title: "Feature Not Available",
      description: "Bulk approval is not supported in the current data structure.",
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Activity Verification</h1>
        <div className="flex items-center space-x-4">
          <Select value={categoryFilter} onValueChange={setCategoryFilter}>
            <SelectTrigger className="w-[240px]">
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
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              <SelectItem value="Verified">Verified</SelectItem>
              <SelectItem value="Not-Verified">Not-Verified</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleBulkApprove}>Bulk Verify</Button>
        </div>
      </div>
      <ApprovalsTable categoryFilter={categoryFilter} statusFilter={statusFilter} />
    </div>
  );
}
