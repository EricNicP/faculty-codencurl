
"use client";

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight } from "lucide-react"
import type { Activity } from "@/lib/types"
import { useActivities } from '@/hooks/useActivities';
import { Skeleton } from '../ui/skeleton';

const getStatusVariant = (status: Activity["status"]) => {
  switch (status) {
    case "Approved":
      return "bg-blue-100 text-blue-800";
    case "Pending":
      return "bg-yellow-100 text-yellow-800";
    case "Rejected":
      return "bg-red-100 text-red-800";
    default:
      return "bg-gray-100 text-gray-800";
  }
};

export default function RecentActivity() {
  const { activities, loading } = useActivities();

  const recentActivities = useMemo(() => {
    return [...activities]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [activities]);

  return (
    <Card className="rounded-2xl border shadow-lg h-full transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
      <CardHeader className="flex flex-row items-center">
        <div className="grid gap-2">
            <CardTitle>Recent Activity</CardTitle>
            <CardDescription>
                An overview of the latest student submissions.
            </CardDescription>
        </div>
        <Button asChild size="sm" className="ml-auto gap-1">
          <Link href="/approvals">
            View All
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </Button>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-xs font-semibold text-gray-400 uppercase">Student</TableHead>
              <TableHead className="text-xs font-semibold text-gray-400 uppercase">Activity</TableHead>
              <TableHead className="text-xs font-semibold text-gray-400 uppercase">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && Array.from({ length: 5 }).map((_, index) => (
              <TableRow key={index}>
                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                <TableCell><Skeleton className="h-5 w-32" /></TableCell>
                <TableCell><Skeleton className="h-5 w-16" /></TableCell>
              </TableRow>
            ))}
            {!loading && recentActivities.map((activity) => (
              <TableRow key={activity.id} className="odd:bg-gray-50">
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Image
                      src={activity.student.avatarUrl}
                      width={32}
                      height={32}
                      alt={activity.student.name}
                      className="rounded-full"
                      data-ai-hint="user avatar"
                    />
                    <span className="font-medium">{activity.student.name}</span>
                  </div>
                </TableCell>
                <TableCell>
                    <div className="font-medium">{activity.activityTitle}</div>
                    <div className="text-sm text-muted-foreground">{activity.category}</div>
                </TableCell>
                <TableCell>
                  <Badge className={`px-2 py-1 text-xs font-medium rounded-full ${getStatusVariant(activity.status)}`}>
                    {activity.status}
                  </Badge>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  )
}
