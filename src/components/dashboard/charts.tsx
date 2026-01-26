
"use client"

import React, { useMemo } from 'react';
import { Area, AreaChart, Pie, PieChart, Cell } from "recharts"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart"
import { monthlyParticipationDataTemplate, activityTypeDataTemplate } from "@/lib/data"
import { useActivities } from '@/hooks/useActivities';
import { Skeleton } from '../ui/skeleton';

const barChartConfig = {
  participants: {
    label: "Participants",
    color: "hsl(var(--primary))",
  },
}

const pieChartConfig = {
  activities: activityTypeDataTemplate.map(item => ({
    name: item.name,
    color: item.color,
  })).reduce((acc, item) => {
    acc[item.name] = { label: item.name, color: item.color };
    return acc;
  }, {} as any),
};

export default function Charts() {
  const { activities, loading } = useActivities();

  const monthlyParticipationData = useMemo(() => {
    const data = JSON.parse(JSON.stringify(monthlyParticipationDataTemplate));
    activities.forEach(activity => {
      const monthIndex = new Date(activity.date).getMonth();
      data[monthIndex].participants += 1;
    });
    return data;
  }, [activities]);

  const activityTypeData = useMemo(() => {
    const data = JSON.parse(JSON.stringify(activityTypeDataTemplate));
    activities.forEach(activity => {
      const activityType = data.find((item: {name: string}) => item.name === activity.category);
      if (activityType) {
        activityType.value += 1;
      }
    });
    return data.filter((item: {value: number}) => item.value > 0);
  }, [activities]);

  return (
    <div className="grid gap-8">
      <Card className="rounded-2xl border shadow-lg p-6 transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
        <CardHeader className="p-0">
          <CardTitle>Student Participation</CardTitle>
          <CardDescription>Monthly student participation trends</CardDescription>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          {loading ? <Skeleton className="h-[250px] w-full" /> : (
            <ChartContainer config={barChartConfig} className="h-[250px] w-full">
              <AreaChart accessibilityLayer data={monthlyParticipationData} margin={{ left: -20 }} animationDuration={1000}>
                <defs>
                    <linearGradient id="colorParticipants" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="var(--color-participants)" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="var(--color-participants)" stopOpacity={0}/>
                    </linearGradient>
                </defs>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="dot" />}
                />
                <Area type="monotone" dataKey="participants" stroke="var(--color-participants)" fill="url(#colorParticipants)" strokeWidth={2} />
              </AreaChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
        <CardHeader>
          <CardTitle>Activity Distribution</CardTitle>
          <CardDescription>Distribution of various activity types</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center">
            {loading ? <Skeleton className="h-[250px] w-[250px] rounded-full" /> : (
              <ChartContainer
                  config={pieChartConfig}
                  className="mx-auto aspect-square h-[250px]"
              >
                  <PieChart animationDuration={1000}>
                  <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent hideLabel />}
                  />
                  <Pie data={activityTypeData} dataKey="value" nameKey="name" innerRadius={60}>
                      {activityTypeData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                  </Pie>
                  <ChartLegend
                    content={<ChartLegendContent nameKey="name" />}
                    className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
                  />
                  </PieChart>
              </ChartContainer>
            )}
        </CardContent>
      </Card>
    </div>
  )
}
