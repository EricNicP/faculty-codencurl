
"use client"

import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, XAxis, Line, LineChart } from "recharts"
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
} from "@/components/ui/chart"
import { monthlyParticipationDataTemplate } from "@/lib/data"
import { useActivities } from '@/hooks/useActivities';
import { Skeleton } from '../ui/skeleton';

const barChartConfig = {
  submissions: {
    label: "Submissions",
    color: "hsl(var(--primary))",
  },
}

const lineChartConfig = {
  verified: {
    label: "Verified",
    color: "hsl(var(--chart-2))",
  },
  pending: {
    label: "Pending",
    color: "hsl(var(--chart-5))",
  },
}


export default function AnalyticsCharts() {
  const { activities, loading } = useActivities();

  const chartData = useMemo(() => {
    const data = JSON.parse(JSON.stringify(monthlyParticipationDataTemplate));
    activities.forEach(activity => {
      const monthIndex = new Date(activity.date).getMonth();
      data[monthIndex].submissions += 1;
      if (activity.status === 'Verified') {
        data[monthIndex].verified += 1;
      } else if (activity.status === 'Not-Verified') {
        data[monthIndex].pending += 1;
      }
    });
    return data;
  }, [activities]);

  return (
    <div className="grid gap-8">
      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
        <CardHeader>
          <CardTitle>Monthly Submissions</CardTitle>
          <CardDescription>Total student activity submissions per month</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          {loading ? <Skeleton className="h-[300px] w-full" /> : (
            <ChartContainer config={barChartConfig} className="h-[300px] w-full">
              <BarChart accessibilityLayer data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 5, }} animationDuration={1000}>
                <CartesianGrid vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                />
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent indicator="line" />}
                />
                <Bar dataKey="submissions" fill="var(--color-submissions)" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50 bg-gradient-to-br from-card to-background">
        <CardHeader>
          <CardTitle>Verification Trends</CardTitle>
          <CardDescription>Monthly trends for verified vs. pending activities</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
            {loading ? <Skeleton className="h-[300px] w-full" /> : (
              <ChartContainer config={lineChartConfig} className="h-[300px] w-full">
                  <LineChart accessibilityLayer data={chartData} margin={{ top: 20, right: 20, left: 10, bottom: 5, }} animationDuration={1000}>
                      <CartesianGrid vertical={false} />
                       <XAxis
                          dataKey="month"
                          tickLine={false}
                          tickMargin={10}
                          axisLine={false}
                      />
                      <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                      <Line dataKey="verified" type="monotone" stroke="var(--color-verified)" strokeWidth={2} dot={true} />
                      <Line dataKey="pending" type="monotone" stroke="var(--color-pending)" strokeWidth={2} dot={true} />
                  </LineChart>
              </ChartContainer>
            )}
        </CardContent>
      </Card>
    </div>
  )
}
