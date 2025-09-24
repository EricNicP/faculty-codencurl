
"use client";

import { useAwardedBadges } from "@/hooks/useAwardedBadges";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import Image from "next/image";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Star, Award, Trophy } from "lucide-react";

const iconMap = {
    Star: <Star className="h-5 w-5 text-yellow-500" />,
    Award: <Award className="h-5 w-5 text-blue-500" />,
    Trophy: <Trophy className="h-5 w-5 text-amber-600" />,
};

export default function AwardedBadgesList() {
    const { awardedBadges, loading } = useAwardedBadges();

    return (
        <Card className="rounded-2xl border shadow-lg">
            <CardHeader>
                <CardTitle>Awarded Badges</CardTitle>
                <CardDescription>A log of all badges awarded to students.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Student</TableHead>
                            <TableHead>Badge</TableHead>
                            <TableHead>Date Awarded</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading && Array.from({ length: 5 }).map((_, i) => (
                            <TableRow key={`skeleton-${i}`}>
                                <TableCell><Skeleton className="h-10 w-32" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                            </TableRow>
                        ))}
                        {!loading && awardedBadges.map((award) => (
                            <TableRow key={award.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        {award.student ? (
                                            <>
                                                <Image
                                                    src={award.student.avatarUrl}
                                                    width={40}
                                                    height={40}
                                                    alt={award.student.name}
                                                    className="rounded-full"
                                                    data-ai-hint="student avatar"
                                                />
                                                <span className="font-medium">{award.student.name}</span>
                                            </>
                                        ) : (
                                            <span className="font-medium text-muted-foreground">Unknown Student</span>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell>
                                    <div className="flex items-center gap-2">
                                        {iconMap[award.badge.icon]}
                                        <span className="font-medium">{award.badge.name}</span>
                                    </div>
                                </TableCell>
                                <TableCell>
                                    {format(new Date(award.awardedAt), "PPP")}
                                </TableCell>
                            </TableRow>
                        ))}
                         {!loading && awardedBadges.length === 0 && (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center">
                                    No badges have been awarded yet.
                                </TableCell>
                            </TableRow>
                        )}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    );
}
