"use client";

import {
    ComposedChart,
    Bar,
    Line,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const data = [
    { date: "9-May", revenue: 4450000, grow: 2.5 },
    { date: "10-May", revenue: 4200000, grow: 0.0 },
    { date: "11-May", revenue: 4500000, grow: 4.5 },
    { date: "12-May", revenue: 4250000, grow: 1.0 },
    { date: "13-May", revenue: 4300000, grow: 1.2 },
    { date: "14-May", revenue: 4100000, grow: -2.0 },
    { date: "15-May", revenue: 3950000, grow: -3.7 },
    { date: "16-May", revenue: 4350000, grow: 5.8 },
    { date: "17-May", revenue: 4250000, grow: 1.0 },
    { date: "18-May", revenue: 4200000, grow: 0.0 }
];

export function DailyRevenueChart() {
    return (
        <Card className='@container/card'>
            <CardHeader>
                <CardTitle>Daily Revenue (MMK)</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width='100%' height={220}>
                    <ComposedChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                        <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                        <XAxis
                            dataKey='date'
                            interval={0}
                            tick={{ fontSize: 12, fill: "#666" }}
                            axisLine={{ stroke: "#666" }}
                        />
                        <YAxis
                            yAxisId='left'
                            tick={{ fontSize: 12, fill: "#666" }}
                            axisLine={{ stroke: "#666" }}
                            tickFormatter={(value) => {
                                if (value >= 1_000_000)
                                    return (
                                        (value / 1_000_000)
                                            .toFixed(1)
                                            .replace(/\.0$/, "") + "M"
                                    );
                                if (value >= 1_000)
                                    return (
                                        (value / 1_000)
                                            .toFixed(1)
                                            .replace(/\.0$/, "") + "K"
                                    );
                                return value;
                            }}
                            label={{
                                value: "Revenue",
                                angle: -90,
                                position: "left",
                                fill: "#666",
                                offset: 10
                            }}
                        />
                        <YAxis
                            yAxisId='right'
                            orientation='right'
                            tick={{ fontSize: 12, fill: "#666" }}
                            axisLine={{ stroke: "#666" }}
                            domain={[-10, 10]}
                            label={{
                                value: "% grow",
                                angle: 90,
                                position: "insideRight",
                                fill: "#666"
                            }}
                        />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "rgba(255, 255, 255, 0.9)",
                                border: "none",
                                borderRadius: "8px",
                                boxShadow: "0 2px 10px rgba(0,0,0,0.1)"
                            }}
                        />
                        <Legend
                            verticalAlign='bottom'
                            height={36}
                            iconType='rect'
                            formatter={(value) => {
                                if (value === "revenue")
                                    return (
                                        <span style={{ color: "#2563EB" }}>
                                            Daily package
                                        </span>
                                    );
                                if (value === "grow")
                                    return (
                                        <span style={{ color: "#FBBF24" }}>
                                            % grow
                                        </span>
                                    );
                                return value;
                            }}
                        />
                        <Bar
                            yAxisId='left'
                            dataKey='revenue'
                            fill='#2563EB'
                            name='Daily package'
                            barSize={30}
                            radius={[0, 0, 0, 0]}
                        />
                        <Line
                            yAxisId='right'
                            type='monotone'
                            dataKey='grow'
                            stroke='#F59E00'
                            strokeWidth={3}
                            dot={false}
                            name='% grow'
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
