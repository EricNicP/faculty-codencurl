
"use client";

import { useState } from "react";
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
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import type { Activity } from "@/lib/types";
import { MoreHorizontal, Check, X, FileText, Download } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";

type ApprovalsTableProps = {
  activities: Activity[];
  loading: boolean;
  selectedIds: string[];
  setSelectedIds: (ids: string[] | ((prev: string[]) => string[])) => void;
  updateActivityStatus: (activityId: string, newStatus: Activity["status"]) => void;
};


function ProofViewerDialog({ proofUrl, onOpenChange }: { proofUrl: string | null, onOpenChange: (open: boolean) => void }) {
    if (!proofUrl) return null;

    const isPdf = proofUrl.startsWith('data:application/pdf');
    const isImage = proofUrl.startsWith('data:image/');
    const downloadFileName = isPdf ? "proof.pdf" : isImage ? "proof.png" : "proof";

    return (
        <Dialog open={!!proofUrl} onOpenChange={onOpenChange}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Download Proof</DialogTitle>
                    <DialogDescription>
                        A proof of activity was submitted. Click the button below to download the file.
                    </DialogDescription>
                </DialogHeader>
                <div className="flex justify-center pt-4">
                    <Button asChild size="lg">
                        <a href={proofUrl} download={downloadFileName}>
                            <Download className="mr-2 h-5 w-5" />
                            Download File
                        </a>
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}


export default function ApprovalsTable({ activities, loading, selectedIds, setSelectedIds, updateActivityStatus }: ApprovalsTableProps) {
  const { toast } = useToast();
  const [viewingProofUrl, setViewingProofUrl] = useState<string | null>(null);

  const unverifiedActivities = activities.filter(activity => activity.status === "Not-Verified");

  const handleSelectAll = (checked: boolean | 'indeterminate') => {
    if (checked === true) {
      setSelectedIds(unverifiedActivities.map(a => a.id));
    } else {
      setSelectedIds([]);
    }
  };

  const handleSelectOne = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds(prev => [...prev, id]);
    } else {
      setSelectedIds(prev => prev.filter(selectedId => selectedId !== id));
    }
  };
  
  const handleStatusChange = (activityId: string, newStatus: Activity["status"]) => {
    if (newStatus === 'Verified' || newStatus === 'Not-Verified') {
      updateActivityStatus(activityId, newStatus);
      toast({
        title: `Activity ${newStatus}`,
        description: `The activity has been successfully updated.`,
      });
      // Deselect if it was selected
      setSelectedIds(prev => prev.filter(id => id !== activityId));
    }
  };
  
  const handleViewProof = (activity: Activity) => {
    if (activity.proofUrl) {
        try {
            // The proofUrl is a Base64 data URI. We need to convert it to a Blob URL
            // to allow the browser to display it without security issues.
            const fetchRes = fetch(activity.proofUrl);
            fetchRes.then(res => res.blob()).then(blob => {
                const url = URL.createObjectURL(blob);
                setViewingProofUrl(url);
            });
        } catch (e) {
             toast({
                title: "Cannot Display Proof",
                description: "The proof file is not in a format that can be viewed in the browser. You can still download it.",
                variant: "destructive"
            });
            // Fallback to direct link which will trigger download
            setViewingProofUrl(activity.proofUrl);
        }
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

  const isAllSelected = unverifiedActivities.length > 0 && selectedIds.length === unverifiedActivities.length;
  const isSomeSelected = selectedIds.length > 0 && selectedIds.length < unverifiedActivities.length;

  return (
    <>
      <div className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
        <Table>
          <TableHeader>
            <TableRow>
               <TableHead className="w-[50px]">
                 <Checkbox
                  checked={isAllSelected ? true : isSomeSelected ? 'indeterminate' : false}
                  onCheckedChange={handleSelectAll}
                  aria-label="Select all unverified"
                  disabled={unverifiedActivities.length === 0}
                />
              </TableHead>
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
                    <TableCell><Skeleton className="h-5 w-5" /></TableCell>
                    <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-40" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell className="text-right"><Skeleton className="h-8 w-8" /></TableCell>
                </TableRow>
            ))}
            {!loading && activities.map((activity) => (
              <TableRow key={activity.id} data-state={selectedIds.includes(activity.id) ? "selected" : "unselected"}>
                <TableCell>
                  {activity.status === 'Not-Verified' ? (
                    <Checkbox
                      checked={selectedIds.includes(activity.id)}
                      onCheckedChange={(checked) => handleSelectOne(activity.id, !!checked)}
                      aria-label={`Select activity for ${activity.student.name}`}
                    />
                  ) : null}
                </TableCell>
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
                      <DropdownMenuItem 
                        onClick={() => handleViewProof(activity)}
                        disabled={!activity.proofUrl}
                      >
                        <FileText className="mr-2 h-4 w-4" /> View Proof
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

       <ProofViewerDialog
        proofUrl={viewingProofUrl}
        onOpenChange={(isOpen) => {
          if (!isOpen) {
            if (viewingProofUrl && viewingProofUrl.startsWith('blob:')) {
                URL.revokeObjectURL(viewingProofUrl);
            }
            setViewingProofUrl(null);
          }
        }}
      />
    </>
  );
}
