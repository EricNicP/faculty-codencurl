
"use client";

import { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { CheckCircle, Clock, TrendingUp, XCircle } from "lucide-react"
import { useActivities } from '@/hooks/useActivities';
import { Skeleton } from '../ui/skeleton';

const analyticsCardsData = [
  {
    title: 'Total Activities Logged',
    valueKey: 'total',
    icon: TrendingUp,
    description: 'All activities recorded',
  },
  {
    title: 'Approved Activities',
    valueKey: 'approved',
    icon: CheckCircle,
    descriptionKey: 'approvalRate',
    iconClass: 'text-blue-500'
  },
  {
    title: 'Pending Review',
    valueKey: 'pending',
    icon: Clock,
    description: 'Waiting for faculty action',
    iconClass: 'text-yellow-500'
  },
  {
    title: 'Rejection Rate',
    valueKey: 'rejectionRate',
    icon: XCircle,
    description: 'Percentage of rejected activities',
    iconClass: 'text-red-500'
  },
];


export default function AnalyticsCards() {
  const { activities, loading } = useActivities();

  const cardData = useMemo(() => {
    const total = activities.length;
    const approved = activities.filter(a => a.status === 'Approved').length;
    const pending = activities.filter(a => a.status === 'Pending').length;
    const rejected = activities.filter(a => a.status === 'Rejected').length;
    const approvalRate = total > 0 ? `${Math.round((approved / total) * 100)}% approval rate` : 'N/A';
    const rejectionRate = total > 0 ? `${((rejected / total) * 100).toFixed(1)}%` : '0%';

    return {
      total,
      approved,
      pending,
      rejected,
      approvalRate,
      rejectionRate
    };
  }, [activities]);

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {analyticsCardsData.map((card) => {
        const Icon = card.icon;
        const value = cardData[card.valueKey as keyof typeof cardData];
        const description = card.descriptionKey ? cardData[card.descriptionKey as keyof typeof cardData] : card.description;

        return (
          <Card key={card.title} className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className={`h-4 w-4 text-muted-foreground ${card.iconClass ?? ''}`} />
              </CardHeader>
              <CardContent>
                {loading ? <Skeleton className='w-1/2 h-8 mt-1 mb-2' /> : <div className="text-2xl font-bold">{value}</div>}
                {loading ? <Skeleton className='w-full h-4' /> : <p className="text-xs text-muted-foreground">{description}</p>}
              </CardContent>
          </Card>
        )
      })}
    </div>
  )
}
