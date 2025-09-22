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
import { recentActivities } from "@/lib/data"
import type { Activity } from "@/lib/types"

const getStatusVariant = (status: Activity["status"]) => {
  switch (status) {
    case "Approved":
      return "default";
    case "Pending":
      return "secondary";
    case "Rejected":
      return "destructive";
    default:
      return "outline";
  }
};

export default function RecentActivity() {
  return (
    <Card className="rounded-2xl shadow-lg h-full">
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
              <TableHead>Student</TableHead>
              <TableHead>Activity</TableHead>
              <TableHead>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {recentActivities.map((activity, index) => (
              <TableRow key={index}>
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
                  <Badge variant={getStatusVariant(activity.status)}>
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
