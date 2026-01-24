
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
import type { Activity } from "@/lib/types";
import { activityApprovalRecommendations } from "@/ai/flows/activity-approval-recommendations";
import { Lightbulb, ThumbsDown, ThumbsUp } from "lucide-react";

type AiRecommendationDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activity: Activity | null;
};

export default function AiRecommendationDialog({
  open,
  onOpenChange,
  activity,
}: AiRecommendationDialogProps) {
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open && activity) {
      const fetchRecommendation = async () => {
        setIsLoading(true);
        setRecommendation(null);
        setError(null);
        try {
          // AI flow expects different keys, so we provide dummy data
          const result = await activityApprovalRecommendations({
            studentName: activity.student.name,
            activityTitle: activity.activityTitle,
            activityType: activity.category,
            studentPerformance: "No data available.",
            historicalData: "No historical data on similar activities.",
          });
          setRecommendation(result.recommendation);
        } catch (err) {
          console.error("Failed to get AI recommendation:", err);
          setError("Could not fetch a recommendation at this time.");
        } finally {
          setIsLoading(false);
        }
      };

      fetchRecommendation();
    }
  }, [open, activity]);

  const isApproved = recommendation?.toLowerCase().startsWith("approve");

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Lightbulb className="text-primary" />
            AI Recommendation
          </DialogTitle>
          <DialogDescription>
            AI-powered suggestion for {activity?.activityTitle}.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
          {isLoading && (
            <div className="space-y-3">
              <Skeleton className="h-8 w-1/4 rounded-md" />
              <Skeleton className="h-4 w-full rounded-md" />
              <Skeleton className="h-4 w-3/4 rounded-md" />
            </div>
          )}
          {error && !isLoading && (
             <div className="flex items-start gap-3 text-destructive">
                <ThumbsDown className="h-5 w-5 mt-1" />
                <div>
                    <p className="font-semibold">{error}</p>
                    <p className="text-sm text-destructive/80">There was an issue generating the AI suggestion. Please try again later.</p>
                </div>
            </div>
          )}
          {recommendation && !isLoading && !error && (
            <div className="space-y-2">
              <div
                className={`flex items-center gap-2 text-lg font-semibold ${
                  isApproved ? "text-blue-600" : "text-red-600"
                }`}
              >
                {isApproved ? (
                  <ThumbsUp className="h-5 w-5" />
                ) : (
                  <ThumbsDown className="h-5 w-5" />
                )}
                <span>{recommendation.split(":")[0]}</span>
              </div>
              <p className="text-muted-foreground">
                {recommendation.substring(recommendation.indexOf(":") + 1).trim()}
              </p>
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
