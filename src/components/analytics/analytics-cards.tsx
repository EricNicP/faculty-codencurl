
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
    title: 'Verified Activities',
    valueKey: 'verified',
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
    description: 'This is not tracked',
    icon: XCircle,
    iconClass: 'text-red-500'
  },
];


export default function AnalyticsCards() {
  const { activities, loading } = useActivities();

  const cardData = useMemo(() => {
    const total = activities.length;
    const verified = activities.filter(a => a.status === 'Verified').length;
    const pending = activities.filter(a => a.status === 'Not-Verified').length;
    const approvalRate = total > 0 ? `${Math.round((verified / total) * 100)}% approval rate` : 'N/A';
    
    // There is no "rejected" status, so this will be 0.
    const rejectionRate = '0%';

    return {
      total,
      verified,
      pending,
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
          <Card key={card.title} className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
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
