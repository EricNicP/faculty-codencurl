
"use client";

import { useState } from "react";
import { Award, Star, Trophy } from "lucide-react";
import type { Badge as BadgeType } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AwardBadgeDialog from "./components/award-badge-dialog";
import AwardedBadgesList from "./components/awarded-badges-list";

const availableBadges: BadgeType[] = [
  { id: "star-student", adminId: "", name: "Star Student", description: "Awarded for outstanding academic performance.", icon: "Star" },
  { id: "community-champion", adminId: "", name: "Community Champion", description: "For exceptional contributions to community service.", icon: "Award" },
  { id: "top-performer", adminId: "", name: "Top Performer", description: "Recognized for winning a major competition.", icon: "Trophy" },
];

const iconMap = {
    Star: <Star className="h-10 w-10 text-yellow-400" />,
    Award: <Award className="h-10 w-10 text-blue-500" />,
    Trophy: <Trophy className="h-10 w-10 text-amber-600" />,
}

export default function GamificationPage() {
  const [selectedBadge, setSelectedBadge] = useState<BadgeType | null>(null);
  const [isAwarding, setIsAwarding] = useState(false);

  const handleAwardClick = (badge: BadgeType) => {
    setSelectedBadge(badge);
    setIsAwarding(true);
  };

  return (
    <>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Gamification & Badges</h1>
            <p className="text-muted-foreground">Recognize student achievements by awarding badges.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {availableBadges.map((badge) => (
            <Card key={badge.id} className="flex flex-col rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:ring-2 hover:ring-primary/50">
              <CardHeader className="flex flex-row items-start justify-between gap-4">
                <div className="space-y-1">
                    <CardTitle>{badge.name}</CardTitle>
                    <CardDescription>{badge.description}</CardDescription>
                </div>
                {iconMap[badge.icon]}
              </CardHeader>
              <CardContent className="flex-grow flex items-end">
                <Button onClick={() => handleAwardClick(badge)} className="w-full">
                  Award Badge
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <AwardedBadgesList />

      </div>
      
      <AwardBadgeDialog
        open={isAwarding}
        onOpenChange={setIsAwarding}
        badge={selectedBadge}
      />
    </>
  );
}
