"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { StudentLeaderboardData } from "@/lib/types";
import { Trophy, Medal, Award } from "lucide-react";
import Image from "next/image";

type LeaderboardPodiumProps = {
  topThreeStudents: StudentLeaderboardData[];
};

const podiumStyles = [
  {
    icon: <Trophy className="h-8 w-8 text-yellow-500" />,
    borderColor: "border-yellow-500",
    bgColor: "bg-yellow-500/10",
    rank: "1st Place",
  },
  {
    icon: <Medal className="h-8 w-8 text-gray-400" />,
    borderColor: "border-gray-400",
    bgColor: "bg-gray-400/10",
    rank: "2nd Place",
  },
  {
    icon: <Award className="h-8 w-8 text-amber-700" />,
    borderColor: "border-amber-700",
    bgColor: "bg-amber-700/10",
    rank: "3rd Place",
  },
];

export default function LeaderboardPodium({ topThreeStudents }: LeaderboardPodiumProps) {
  return (
    <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
      {topThreeStudents.map((entry, index) => {
        const style = podiumStyles[index];
        if (!entry) return null;

        return (
          <Card key={entry.student.id} className={`rounded-2xl border-2 ${style.borderColor} ${style.bgColor} shadow-lg transition-transform hover:scale-105`}>
            <CardHeader className="items-center text-center">
              {style.icon}
              <CardTitle className="text-xl font-bold">{style.rank}</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4 text-center">
              <Image
                src={entry.student.avatarUrl}
                width={80}
                height={80}
                alt={entry.student.name}
                className="rounded-full border-4 border-white"
                data-ai-hint="student portrait"
              />
              <div className="leading-tight">
                <p className="text-lg font-semibold">{entry.student.name}</p>
                <p className="text-sm text-muted-foreground">{entry.student.email}</p>
              </div>
              <div className="text-3xl font-bold text-foreground">
                {entry.score}
                <span className="text-base font-normal text-muted-foreground"> pts</span>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
