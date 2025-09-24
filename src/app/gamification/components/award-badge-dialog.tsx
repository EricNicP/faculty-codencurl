
"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStudents } from "@/hooks/useStudents";
import type { Badge as BadgeType } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import { rtdb } from "@/lib/firebase";
import { ref, push, serverTimestamp } from "firebase/database";
import { Loader2 } from "lucide-react";
import { iconMap } from "../page";
import { useAuth } from "@/hooks/use-auth";

type AwardBadgeDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  badge: BadgeType | null;
};

export default function AwardBadgeDialog({ open, onOpenChange, badge }: AwardBadgeDialogProps) {
  const { user } = useAuth();
  const { students, loading: loadingStudents } = useStudents();
  const [selectedStudentId, setSelectedStudentId] = useState<string | null>(null);
  const [isAwarding, setIsAwarding] = useState(false);
  const { toast } = useToast();

  const handleAwardBadge = async () => {
    if (!badge || !selectedStudentId || !user) {
      toast({
        title: "Error",
        description: "Please select a student to award the badge.",
        variant: "destructive",
      });
      return;
    }

    setIsAwarding(true);
    try {
      const awardedBadgesRef = ref(rtdb, `awarded_badges/${user.uid}`);
      await push(awardedBadgesRef, {
        adminId: user.uid,
        studentId: selectedStudentId,
        badge: {
          id: badge.id,
          name: badge.name,
          description: badge.description,
          icon: badge.icon,
        },
        awardedAt: new Date().toISOString(),
      });

      const student = students.find(s => s.id === selectedStudentId);
      toast({
        title: "Badge Awarded!",
        description: `The "${badge.name}" badge has been awarded to ${student?.name}.`,
      });
      onOpenChange(false);
      setSelectedStudentId(null);
    } catch (error) {
      console.error("Error awarding badge: ", error);
      toast({
        title: "Error",
        description: "Failed to award badge. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsAwarding(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            {badge && iconMap[badge.icon]}
            Award "{badge?.name}"
          </DialogTitle>
          <DialogDescription>
            Select a student to award this badge to. They will be notified of their achievement.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-4">
            <label htmlFor="student-select" className="text-sm font-medium">Student</label>
            <Select onValueChange={setSelectedStudentId} disabled={loadingStudents}>
                <SelectTrigger id="student-select">
                    <SelectValue placeholder={loadingStudents ? "Loading students..." : "Select a student"} />
                </SelectTrigger>
                <SelectContent>
                    {students.map(student => (
                        <SelectItem key={student.id} value={student.id}>{student.name}</SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isAwarding}>
            Cancel
          </Button>
          <Button onClick={handleAwardBadge} disabled={isAwarding || !selectedStudentId}>
            {isAwarding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Confirm Award
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
