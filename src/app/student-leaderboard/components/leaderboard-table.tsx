"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";
import type { StudentLeaderboardData } from "@/lib/types";
import { Crown } from "lucide-react";

type LeaderboardTableProps = {
  leaderboardData: StudentLeaderboardData[];
};

const getIndexVariant = (index: StudentLeaderboardData['employabilityIndex']) => {
    switch (index) {
      case 'Industry Ready': return 'default'; // Or any color that represents gold
      case 'High Potential': return 'secondary'; // Or silver
      case 'Developing': return 'outline'; // Or bronze
      default: return 'destructive';
    }
};

export default function LeaderboardTable({ leaderboardData }: LeaderboardTableProps) {
  return (
    <Card className="rounded-2xl border shadow-lg h-full bg-gradient-to-br from-card to-background transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
        <CardHeader>
            <CardTitle>Full Student Rankings</CardTitle>
            <CardDescription>
                Complete list of students sorted by activity score.
            </CardDescription>
        </CardHeader>
        <CardContent>
            <div className="max-h-[600px] overflow-y-auto">
                <Table>
                    <TableHeader className="sticky top-0 bg-muted/50">
                        <TableRow>
                            <TableHead className="w-[80px]">Rank</TableHead>
                            <TableHead>Student</TableHead>
                            <TableHead className="text-center">Score</TableHead>
                            <TableHead>Employability</TableHead>
                            <TableHead>Top Category</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                    {leaderboardData.length > 0 ? (
                        leaderboardData.map((entry) => (
                        <TableRow key={entry.student.id}>
                            <TableCell className="font-bold text-lg text-muted-foreground">
                                <div className="flex items-center gap-2">
                                #{entry.rank}
                                {entry.rank === 1 && <Crown className="h-5 w-5 text-yellow-500" />}
                                </div>
                            </TableCell>
                            <TableCell>
                            <div className="flex items-center gap-3">
                                <Image
                                src={entry.student.avatarUrl}
                                width={40}
                                height={40}
                                alt={entry.student.name}
                                className="rounded-full"
                                data-ai-hint="student avatar"
                                />
                                <div>
                                <p className="font-medium">{entry.student.name}</p>
                                <p className="text-sm text-muted-foreground">{entry.student.email}</p>
                                </div>
                            </div>
                            </TableCell>
                            <TableCell className="text-center font-semibold">{entry.score}</TableCell>
                            <TableCell>
                                <Badge variant={getIndexVariant(entry.employabilityIndex)}>
                                    {entry.employabilityIndex}
                                </Badge>
                            </TableCell>
                            <TableCell>{entry.topCategory}</TableCell>
                        </TableRow>
                        ))
                    ) : (
                        <TableRow>
                        <TableCell colSpan={5} className="h-24 text-center">
                            No verified activities found to generate a leaderboard.
                        </TableCell>
                        </TableRow>
                    )}
                    </TableBody>
                </Table>
            </div>
        </CardContent>
    </Card>
  );
}
