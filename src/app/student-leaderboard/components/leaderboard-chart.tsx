"use client";

import {
  RadialBarChart,
  RadialBar,
  Legend,
  ResponsiveContainer,
  PolarAngleAxis,
  Tooltip,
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

const COLORS = ["#8884d8", "#83a6ed", "#8dd1e1", "#82ca9d", "#a4de6c"];

export default function LeaderboardChart({ chartData }: LeaderboardChartProps) {
  const data = chartData.map((d, i) => ({
    name: d.student.name,
    score: d.score,
    fill: COLORS[i % COLORS.length],
  }));

  return (
    <Card className="rounded-2xl border shadow-lg h-full">
      <CardHeader>
        <CardTitle>Top 5 Performers</CardTitle>
        <CardDescription>A score comparison of the leading students.</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <RadialBarChart
            cx="50%"
            cy="50%"
            innerRadius="10%"
            outerRadius="80%"
            barSize={15}
            data={data}
            startAngle={90}
            endAngle={-270}
          >
            <PolarAngleAxis
              type="number"
              domain={[0, Math.max(...data.map(d => d.score), 100)]}
              angleAxisId={0}
              tick={false}
            />
            <RadialBar
              background
              dataKey="score"
              angleAxisId={0}
              cornerRadius={10}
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
                            {item.name}
                          </span>
                        </div>
                        <div className="flex flex-col">
                          <span className="text-[0.70rem] uppercase text-muted-foreground">
                            Score
                          </span>
                          <span className="font-bold">
                            {item.score}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Legend
              iconSize={10}
              layout="vertical"
              verticalAlign="middle"
              align="right"
              wrapperStyle={{ right: -20 }}
            />
          </RadialBarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}
