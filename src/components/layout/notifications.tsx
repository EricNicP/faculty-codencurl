
"use client";

import { Bell, CheckCircle } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import Image from "next/image";
import type { Activity } from "@/lib/types";
import { useMemo } from "react";

type NotificationsProps = {
  pendingActivities: Activity[];
};

export default function Notifications({ pendingActivities }: NotificationsProps) {
  const recentPending = useMemo(() => {
    return [...pendingActivities]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 5);
  }, [pendingActivities]);

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full">
          <Bell className="h-5 w-5" />
          {recentPending.length > 0 && (
            <span className="absolute right-2 top-2 flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
            </span>
          )}
          <span className="sr-only">Toggle notifications</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="font-medium">Notifications</h4>
            <Badge variant="secondary">{recentPending.length} New</Badge>
          </div>
          
          {recentPending.length > 0 ? (
            <ul className="space-y-3">
              {recentPending.map((activity) => (
                <li key={activity.id} className="flex items-start gap-3">
                    <Image
                        src={activity.student.avatarUrl}
                        width={32}
                        height={32}
                        alt={activity.student.name}
                        className="rounded-full mt-1"
                        data-ai-hint="user avatar"
                    />
                    <div>
                        <p className="text-sm">
                            <span className="font-semibold">{activity.student.name}</span> submitted a new activity for approval.
                        </p>
                        <p className="text-xs text-muted-foreground">
                            {activity.activityTitle}
                        </p>
                    </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center text-sm text-muted-foreground py-8">
                <CheckCircle className="mx-auto h-8 w-8 mb-2" />
                <p>You're all caught up!</p>
            </div>
          )}

          <Button asChild className="w-full">
            <Link href="/approvals">View All Approvals</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
