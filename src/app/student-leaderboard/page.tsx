"use client";

import { useStudentLeaderboard } from "@/hooks/useStudentLeaderboard";
import LeaderboardPodium from "./components/leaderboard-podium";
import LeaderboardChart from "./components/leaderboard-chart";
import LeaderboardTable from "./components/leaderboard-table";
import { Skeleton } from "@/components/ui/skeleton";

export default function StudentLeaderboardPage() {
    const { leaderboardData, loading } = useStudentLeaderboard();

    const topThree = leaderboardData.slice(0, 3);
    const topFiveForChart = leaderboardData.slice(0, 5);

    return (
        <div className="space-y-8">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Student Leaderboard</h1>
                <p className="text-muted-foreground">Ranking students by their "Employability Index" based on verified activities.</p>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                    <Skeleton className="h-48 rounded-2xl" />
                    <Skeleton className="h-48 rounded-2xl" />
                    <Skeleton className="h-48 rounded-2xl" />
                </div>
            ) : (
                <LeaderboardPodium topThreeStudents={topThree} />
            )}

            <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
                <div className="lg:col-span-2">
                     {loading ? (
                        <Skeleton className="h-[400px] rounded-2xl" />
                    ) : (
                        <LeaderboardTable leaderboardData={leaderboardData} />
                    )}
                </div>
                <div className="lg:col-span-1">
                     {loading ? (
                        <Skeleton className="h-[400px] rounded-2xl" />
                    ) : (
                        <LeaderboardChart chartData={topFiveForChart} />
                    )}
                </div>
            </div>
        </div>
    );
}
