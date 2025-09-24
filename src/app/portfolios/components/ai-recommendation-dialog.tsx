
"use client";

import { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Lightbulb, BookOpen, BrainCircuit } from "lucide-react";
import { getStudentRecommendations, StudentRecommendationsOutput } from "@/ai/flows/student-recommendations";
import type { Student, Activity } from "@/lib/types";

type AiRecommendationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: Student | null;
  activities: Activity[];
};

export default function AiRecommendationDialog({
  open,
  onOpenChange,
  student,
  activities,
}: AiRecommendationDialogProps) {
  const [recommendations, setRecommendations] = useState<StudentRecommendationsOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (open && student) {
      const fetchRecommendations = async () => {
        setIsLoading(true);
        setRecommendations(null);
        try {
          const result = await getStudentRecommendations({
            studentName: student.name,
            interests: student.interests || [],
            activities: activities.map(a => ({ title: a.activityTitle, type: a.category })),
          });
          setRecommendations(result);
        } catch (error) {
          console.error("Failed to get AI recommendations:", error);
          // Handle error case, maybe show a message in the dialog
        } finally {
          setIsLoading(false);
        }
      };

      fetchRecommendations();
    }
  }, [open, student, activities]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary" />
            AI Recommendations for {student?.name}
          </DialogTitle>
          <DialogDescription>
            Personalized opportunities based on their portfolio.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4 space-y-6">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/3 rounded-md" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-5/6 rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
              </div>
              <Skeleton className="h-6 w-1/4 rounded-md" />
              <div className="space-y-2">
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-3/4 rounded-md" />
              </div>
            </div>
          )}
          {recommendations && !isLoading && (
            <div className="space-y-6">
              <div>
                <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <BookOpen className="h-5 w-5 text-primary" />
                    Recommended Opportunities
                </h4>
                <ul className="list-disc list-inside space-y-2 text-muted-foreground">
                  {recommendations.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
               <div>
                <h4 className="font-semibold text-lg mb-3 flex items-center gap-2">
                    <BrainCircuit className="h-5 w-5 text-primary" />
                    Reasoning
                </h4>
                <p className="text-muted-foreground text-sm">
                  {recommendations.reasoning}
                </p>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button onClick={() => onOpenChange(false)}>Close</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
