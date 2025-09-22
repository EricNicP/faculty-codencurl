"use client"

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
import { monthlyParticipationData } from "@/lib/data"

const barChartConfig = {
  submissions: {
    label: "Submissions",
    color: "hsl(var(--primary))",
  },
}

const lineChartConfig = {
  approved: {
    label: "Approved",
    color: "hsl(var(--chart-2))",
  },
  pending: {
    label: "Pending",
    color: "hsl(var(--chart-5))",
  },
}


export default function AnalyticsCharts() {
  return (
    <div className="grid gap-8">
      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
        <CardHeader>
          <CardTitle>Monthly Submissions</CardTitle>
          <CardDescription>Total student activity submissions per month</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
          <ChartContainer config={barChartConfig} className="h-[300px] w-full">
            <BarChart accessibilityLayer data={monthlyParticipationData} margin={{ top: 20, right: 20, left: 10, bottom: 5, }}>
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
        </CardContent>
      </Card>

      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
        <CardHeader>
          <CardTitle>Approval Trends</CardTitle>
          <CardDescription>Monthly trends for approved vs. pending activities</CardDescription>
        </CardHeader>
        <CardContent className="pl-2">
            <ChartContainer config={lineChartConfig} className="h-[300px] w-full">
                <LineChart accessibilityLayer data={monthlyParticipationData} margin={{ top: 20, right: 20, left: 10, bottom: 5, }}>
                    <CartesianGrid vertical={false} />
                     <XAxis
                        dataKey="month"
                        tickLine={false}
                        tickMargin={10}
                        axisLine={false}
                    />
                    <ChartTooltip cursor={false} content={<ChartTooltipContent />} />
                    <Line dataKey="approved" type="monotone" stroke="var(--color-approved)" strokeWidth={2} dot={true} />
                    <Line dataKey="pending" type="monotone" stroke="var(--color-pending)" strokeWidth={2} dot={true} />
                </LineChart>
            </ChartContainer>
        </CardContent>
      </Card>
    </div>
  )
}
