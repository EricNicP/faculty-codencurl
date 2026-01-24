
"use client";

import { useState, useMemo } from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import type { Activity } from "@/lib/types";
import { MoreHorizontal, Check, X, FileText, Lightbulb } from "lucide-react";
import AiRecommendationDialog from "./ai-recommendation-dialog";
import { useToast } from "@/hooks/use-toast";
import { useActivities } from "@/hooks/useActivities";
import { Skeleton } from "@/components/ui/skeleton";

type ApprovalsTableProps = {
  categoryFilter: string;
  statusFilter: string;
};

export default function ApprovalsTable({ categoryFilter, statusFilter }: ApprovalsTableProps) {
  const { activities, loading, updateActivityStatus } = useActivities();
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const [isAiDialogOpen, setIsAiDialogOpen] = useState(false);
  const { toast } = useToast();

  const filteredActivities = useMemo(() => {
    return activities.filter(activity => {
      const categoryMatch = categoryFilter === 'all' || activity.category === categoryFilter;
      const statusMatch = statusFilter === 'all' || activity.status === statusFilter;
      return categoryMatch && statusMatch;
    });
  }, [activities, categoryFilter, statusFilter]);

  const handleStatusChange = (activityId: string, newStatus: Activity["status"]) => {
    if (newStatus === 'Verified' || newStatus === 'Not-Verified') {
      updateActivityStatus(activityId, newStatus);
      toast({
        title: `Activity ${newStatus}`,
        description: `The activity has been successfully updated.`,
      });
    }
  };
  
  const handleAiRecommendationClick = (activity: Activity) => {
    setSelectedActivity(activity);
    setIsAiDialogOpen(true);
  };

  const handleViewProof = (activity: Activity) => {
    if (activity.proofUrl) {
      window.open(activity.proofUrl, "_blank", "noopener,noreferrer");
    } else {
      toast({
        title: "No Proof Available",
        description: "A proof of completion was not uploaded for this activity.",
        variant: "destructive"
      });
    }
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
    <>
      <div className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Student</TableHead>
              <TableHead>Activity Title</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Date Submitted</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && Array.from({length: 5}).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                    <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
            ))}
            {!loading && filteredActivities.map((activity) => (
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
                <TableCell>{activity.activityTitle}</TableCell>
                <TableCell>{activity.category}</TableCell>
                <TableCell>{activity.date}</TableCell>
                <TableCell>
                  <Badge variant={getStatusVariant(activity.status)}>
                    {activity.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" className="h-8 w-8 p-0">
                        <span className="sr-only">Open menu</span>
                        <MoreHorizontal className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Actions</DropdownMenuLabel>
                      <DropdownMenuItem onClick={() => handleStatusChange(activity.id, "Verified")}>
                        <Check className="mr-2 h-4 w-4" /> Verify
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(activity.id, "Not-Verified")}>
                        <X className="mr-2 h-4 w-4" /> Un-verify
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleViewProof(activity)}>
                        <FileText className="mr-2 h-4 w-4" /> View Proof
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={() => handleAiRecommendationClick(activity)}>
                        <Lightbulb className="mr-2 h-4 w-4" /> AI Recommendation
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      <AiRecommendationDialog 
        open={isAiDialogOpen}
        onOpenChange={setIsAiDialogOpen}
        activity={selectedActivity}
      />
    </>
  );
}
