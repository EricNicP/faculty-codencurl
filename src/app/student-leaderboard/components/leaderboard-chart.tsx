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
    <Card className="rounded-2xl border shadow-lg h-full bg-gradient-to-br from-card to-background transition-all duration-300 ease-in-out hover:shadow-2xl hover:-translate-y-1 hover:ring-2 hover:ring-primary/50">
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
            animationDuration={1000}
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
                  const categoryPoints = item.categoryPoints || {};
                  const pointEntries: [string, { points: number; count: number }][] = Object.entries(categoryPoints).sort(
                    (a, b) => (b[1].points) - (a[1].points)
                  );

                  return (
                    <div className="min-w-[180px] rounded-lg border bg-card p-2.5 shadow-lg">
                      <div className="mb-2 flex items-center justify-between border-b pb-2">
                        <span className="font-semibold text-card-foreground">
                          {item.student.name}
                        </span>
                        <span className="text-lg font-bold text-primary-foreground">
                          {item.score} pts
                        </span>
                      </div>
                      {pointEntries.length > 0 ? (
                        <div className="space-y-1">
                          {pointEntries.map(([category, data]) => (
                            <div
                              key={category}
                              className="flex justify-between text-xs"
                            >
                              <span className="text-muted-foreground">
                                {category} {data.count > 1 ? `(${data.count})` : ''}
                              </span>
                              <span className="font-medium text-card-foreground">
                                {data.points} pts
                              </span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="py-2 text-center text-xs text-muted-foreground">
                          No scored activities found.
                        </div>
                      )}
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
