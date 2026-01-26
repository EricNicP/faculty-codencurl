"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ACTIVITY_SCORE_MAP } from "@/lib/constants";
import { ListTree } from "lucide-react";

export default function ScoringGuide() {
  const scoreEntries = Object.entries(ACTIVITY_SCORE_MAP);

  return (
    <Card className="rounded-2xl border shadow-lg h-full bg-gradient-to-br from-card to-background transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <ListTree className="h-5 w-5 text-muted-foreground" />
            Activity Scoring Guide
        </CardTitle>
        <CardDescription>Points awarded for each category of verified activity.</CardDescription>
      </CardHeader>
      <CardContent>
        <ul className="space-y-3">
          {scoreEntries.sort((a, b) => b[1] - a[1]).map(([category, score]) => (
            <li key={category} className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">{category}</span>
              <span className="font-bold text-lg">{score} pts</span>
            </li>
          ))}
            <li className="flex justify-between items-center text-sm pt-2 mt-2 border-t">
              <span className="text-muted-foreground italic">Other Verified Activities</span>
              <span className="font-bold text-lg">1 pt</span>
            </li>
        </ul>
      </CardContent>
    </Card>
  );
}
