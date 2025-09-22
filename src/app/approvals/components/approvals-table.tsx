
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
import { allActivities } from "@/lib/data";
import type { Activity } from "@/lib/types";
import { MoreHorizontal, Check, X, FileText, Lightbulb } from "lucide-react";
import AiRecommendationDialog from "./ai-recommendation-dialog";
import { useToast } from "@/hooks/use-toast";

type ApprovalsTableProps = {
  categoryFilter: string;
  statusFilter: string;
};

export default function ApprovalsTable({ categoryFilter, statusFilter }: ApprovalsTableProps) {
  const [activities, setActivities] = useState<Activity[]>(allActivities);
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

  const handleStatusChange = (activityTitle: string, newStatus: Activity["status"]) => {
    setActivities(
      activities.map((act) =>
        act.activityTitle === activityTitle ? { ...act, status: newStatus } : act
      )
    );
  };
  
  const handleAiRecommendationClick = (activity: Activity) => {
    setSelectedActivity(activity);
    setIsAiDialogOpen(true);
  };

  const handleViewProof = () => {
    toast({
      title: "Viewing Proof",
      description: "Proof document is being opened in a new tab.",
    });
    // In a real app, you would open a link here, e.g., window.open(activity.proofUrl, '_blank');
  };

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
            {filteredActivities.map((activity) => (
              <TableRow key={activity.activityTitle}>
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
                      <DropdownMenuItem onClick={() => handleStatusChange(activity.activityTitle, "Approved")}>
                        <Check className="mr-2 h-4 w-4" /> Approve
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => handleStatusChange(activity.activityTitle, "Rejected")}>
                        <X className="mr-2 h-4 w-4" /> Reject
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={handleViewProof}>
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
