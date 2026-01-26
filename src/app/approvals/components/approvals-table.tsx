
"use client";

import { useState, useEffect } from "react";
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
import { MoreHorizontal, Check, X, FileText } from "lucide-react";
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
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  useEffect(() => {
    // This effect handles the creation and cleanup of the object URL.
    if (!proofUrl) {
      return;
    }

    let url: string | null = null;
    const isPdf = proofUrl.startsWith('data:application/pdf');

    if (isPdf) {
      // For PDFs, create a blob URL to bypass browser security restrictions.
      try {
        const byteCharacters = atob(proofUrl.substring(proofUrl.indexOf(',') + 1));
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: 'application/pdf' });
        url = URL.createObjectURL(blob);
        setObjectUrl(url);
      } catch (e) {
        console.error("Failed to parse PDF data URI", e);
        setObjectUrl(null); // Fallback if parsing fails
      }
    } else {
      // For images and other types, we can use the data URI directly.
      setObjectUrl(proofUrl);
    }

    // This is the cleanup function for the effect.
    return () => {
      // If we created a blob URL, we must revoke it to prevent memory leaks.
      if (url) {
        URL.revokeObjectURL(url);
        setObjectUrl(null);
      }
    };
  }, [proofUrl]); // Re-run this effect whenever the proofUrl changes.


  if (!proofUrl) return null;

  const isPdf = proofUrl.startsWith('data:application/pdf');
  const isImage = proofUrl.startsWith('data:image/');
  const downloadFileName = isPdf ? "proof.pdf" : isImage ? "proof.png" : "proof";

  return (
    <Dialog open={!!proofUrl} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
        <DialogHeader>
          <DialogTitle>Proof of Activity</DialogTitle>
          <DialogDescription>
            Review the proof submitted by the student below. You can also <a href={proofUrl} download={downloadFileName} className="underline font-medium">download the file</a>.
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 border rounded-lg overflow-hidden bg-muted/20">
          {objectUrl && (isPdf || isImage) ? (
             isPdf ? (
                <iframe src={objectUrl} className="h-full w-full" title="Proof" />
             ) : (
                <div className="h-full w-full p-4 overflow-auto flex items-center justify-center">
                    <img src={objectUrl} alt="Proof" className="max-h-full max-w-full object-contain" />
                </div>
             )
          ) : (
            <div className="flex items-center justify-center h-full">
              <p className="text-muted-foreground text-center">
                Preview is not available for this file type. Please download to view.
              </p>
            </div>
          )}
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
      setViewingProofUrl(activity.proofUrl);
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
      <div className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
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
            setViewingProofUrl(null);
          }
        }}
      />
    </>
  );
}
