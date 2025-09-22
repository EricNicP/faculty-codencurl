"use client"

import { Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell } from "recharts"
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
import { monthlyParticipationData, activityTypeData } from "@/lib/data"

const barChartConfig = {
  participants: {
    label: "Participants",
    color: "hsl(var(--primary))",
  },
}

const pieChartConfig = {
  activities: activityTypeData.map(item => ({
    name: item.name,
    color: item.color,
  })).reduce((acc, item) => {
    acc[item.name] = { label: item.name, color: item.color };
    return acc;
  }, {} as any),
};


export default function Charts() {
  return (
    <div className="grid gap-8">
      <Card className="rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Student Participation</CardTitle>
          <CardDescription>Monthly student participation trends</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer config={barChartConfig} className="h-[250px] w-full">
            <BarChart accessibilityLayer data={monthlyParticipationData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <Bar dataKey="participants" fill="var(--color-participants)" radius={8} />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="rounded-2xl shadow-lg">
        <CardHeader>
          <CardTitle>Activity Distribution</CardTitle>
          <CardDescription>Distribution of various activity types</CardDescription>
        </CardHeader>
        <CardContent className="flex items-center justify-center">
            <ChartContainer
                config={pieChartConfig}
                className="mx-auto aspect-square h-[250px]"
            >
                <PieChart>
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
        </CardContent>
      </Card>
    </div>
  )
}
