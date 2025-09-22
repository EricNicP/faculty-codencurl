"use client"

import { Area, AreaChart, Bar, BarChart, CartesianGrid, XAxis, Pie, PieChart, Cell } from "recharts"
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
      <Card className="rounded-2xl border shadow-lg p-6 transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
        <CardHeader className="p-0">
          <CardTitle>Student Participation</CardTitle>
          <CardDescription>Monthly student participation trends</CardDescription>
        </CardHeader>
        <CardContent className="p-0 mt-4">
          <ChartContainer config={barChartConfig} className="h-[250px] w-full">
            <AreaChart accessibilityLayer data={monthlyParticipationData} margin={{
              left: -20,
            }}>
              <defs>
                  <linearGradient id="colorParticipants" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--color-participants)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--color-participants)" stopOpacity={0}/>
                  </linearGradient>
              </defs>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                tick={{fill: 'rgb(107, 114, 128)'}}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Area type="monotone" dataKey="participants" stroke="var(--color-participants)" fill="url(#colorParticipants)" strokeWidth={2} />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card className="rounded-2xl border shadow-lg transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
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
