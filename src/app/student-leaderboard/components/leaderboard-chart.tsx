"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { StudentLeaderboardData } from "@/lib/types";

type LeaderboardChartProps = {
  chartData: StudentLeaderboardData[];
};

export default function LeaderboardChart({ chartData }: LeaderboardChartProps) {
  // Bar chart expects data with names on one axis and values on the other.
  // We'll reverse the data to show the highest scorer at the top of a vertical bar chart.
  const data = chartData.slice(0, 5).reverse();

  return (
    <Card className="rounded-2xl border shadow-lg h-full">
      <CardHeader>
        <CardTitle>Top 5 Performers</CardTitle>
        <CardDescription>A score comparison of the leading students.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 5, right: 20, left: 20, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" dataKey="score" />
            <YAxis
              dataKey="student.name"
              type="category"
              width={80}
              tick={{ fontSize: 12 }}
              interval={0}
            />
            <Tooltip
              content={({ payload }) => {
                if (payload && payload.length) {
                  const item = payload[0].payload;
                  return (
                    <div className="rounded-lg border bg-background p-2 shadow-sm">
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex flex-col">
                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                            Student
                          </span>
                          <span className="font-bold text-muted-foreground">
                            {item.student.name}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                            Score
                          </span>
                          <span className="font-bold">{item.score}</span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar
              dataKey="score"
              fill="hsl(var(--chart-1))"
              radius={[0, 4, 4, 0]}
              barSize={20}
            />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
