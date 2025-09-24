
"use client";

import { Award } from "lucide-react";

export default function GamificationPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Gamification & Badges</h1>
          <p className="text-muted-foreground">This feature is not supported by the current database structure.</p>
        </div>
      </div>
      <div className="flex flex-col items-center justify-center h-96 border-2 border-dashed rounded-2xl">
        <Award className="w-16 h-16 text-muted-foreground" />
        <h2 className="mt-4 text-xl font-semibold">Feature Not Available</h2>
        <p className="text-muted-foreground">The data for badges and awards could not be found.</p>
      </div>
    </div>
  );
}
