
"use client";

import { useStudentLeaderboard } from "@/hooks/useStudentLeaderboard";
import LeaderboardPodium from "./components/leaderboard-podium";
import LeaderboardChart from "./components/leaderboard-chart";
import LeaderboardTable from "./components/leaderboard-table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { BarChart } from "lucide-react";
import ScoringGuide from "./components/scoring-guide";

export default function StudentLeaderboardPage() {
    const { leaderboardData, loading } = useStudentLeaderboard();

    const studentsWithScores = leaderboardData.filter(d => d.score > 0);
    const topThree = studentsWithScores.slice(0, 3);
    const topFiveForChart = studentsWithScores.slice(0, 5);
    const hasScores = studentsWithScores.length > 0;

    return (
        <div className="w-full space-y-8 flex flex-col flex-1">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Student Leaderboard</h1>
                <p className="text-muted-foreground">Ranking students by their "Employability Index" based on verified activities.</p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
                    <Skeleton className="h-48 rounded-2xl" />
                    <Skeleton className="h-48 rounded-2xl" />
                    <Skeleton className="h-48 rounded-2xl" />
                </div>
            ) : hasScores ? (
                <LeaderboardPodium topThreeStudents={topThree} />
            ) : null }

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                     {loading ? (
                        <Skeleton className="h-[400px] rounded-2xl" />
                    ) : (
                        <LeaderboardTable leaderboardData={leaderboardData} />
                    )}
                </div>
                <div className="lg:col-span-1 space-y-8">
                     {loading ? (
                        <>
                            <Skeleton className="h-[320px] rounded-2xl" />
                            <Skeleton className="h-[400px] rounded-2xl" />
                        </>
                    ) : (
                        <>
                            <ScoringGuide />
                            {hasScores ? (
                                <LeaderboardChart chartData={topFiveForChart} />
                            ) : (
                                <Card className="rounded-2xl border shadow-lg flex flex-col items-center justify-center">
                                    <CardContent className="text-center text-muted-foreground p-6">
                                        <BarChart className="mx-auto h-12 w-12 mb-4 text-gray-400" />
                                        <h3 className="text-lg font-semibold">No Scores Available</h3>
                                        <p>The chart will be displayed once students have verified activities with scores.</p>
                                    </CardContent>
                                </Card>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
