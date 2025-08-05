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
    { month: "Dec", daily: 500000, weekly: 80000, grow: -10 },
    { month: "Nov", daily: 700000, weekly: 90000, grow: -5 },
    { month: "Oct", daily: 600000, weekly: 85000, grow: -2 },
    { month: "Sep", daily: 800000, weekly: 120000, grow: 2200 },
    { month: "Aug", daily: 20000, weekly: 2000, grow: 500 },
    { month: "July", daily: 400000, weekly: 60000, grow: -2 },
    { month: "June", daily: 600000, weekly: 80000, grow: 0 },
    { month: "May", daily: 550000, weekly: 70000, grow: 0 },
    { month: "April", daily: 500000, weekly: 60000, grow: 0 },
    { month: "Mar", daily: 450000, weekly: 50000, grow: 0 },
    { month: "Feb", daily: 400000, weekly: 40000, grow: 0 },
    { month: "Jan", daily: 600000, weekly: 90000, grow: 0 }
];

export function MonthlyRevenueChart() {
    return (
        <Card className='@container/card'>
            <CardHeader>
                <CardTitle>Revenue (MMK)</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width='100%' height={300}>
                    <ComposedChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                    >
                        <CartesianGrid strokeDasharray='3 3' stroke='#f0f0f0' />
                        <XAxis
                            dataKey='month'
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
                            domain={[-500, 2500]}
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
                            iconSize={12}
                            formatter={(value) => {
                                if (value === "daily")
                                    return (
                                        <span
                                            style={{
                                                color: "#2563EB",
                                                fontSize: 10
                                            }}
                                        >
                                            Daily package revenue
                                        </span>
                                    );
                                if (value === "weekly")
                                    return (
                                        <span
                                            style={{
                                                color: "#F97316",
                                                fontSize: 10
                                            }}
                                        >
                                            Weekly package revenue
                                        </span>
                                    );
                                if (value === "grow")
                                    return (
                                        <span
                                            style={{
                                                color: "#FBBF24",
                                                fontSize: 10
                                            }}
                                        >
                                            % grow
                                        </span>
                                    );
                                return value;
                            }}
                        />
                        <Bar
                            yAxisId='left'
                            dataKey='daily'
                            fill='#2563EB'
                            name='Daily package revenue'
                            barSize={18}
                            radius={[0, 0, 0, 0]}
                        />
                        <Bar
                            yAxisId='left'
                            dataKey='weekly'
                            fill='#F97316'
                            name='Weekly package revenue'
                            barSize={18}
                            radius={[0, 0, 0, 0]}
                        />
                        <Line
                            yAxisId='right'
                            type='monotone'
                            dataKey='grow'
                            stroke='#FBBF24'
                            strokeWidth={2}
                            dot={false}
                            name='% grow'
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}

<style jsx global>{``}</style>;
