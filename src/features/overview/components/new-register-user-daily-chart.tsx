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
    { date: "18-May", daily: 55, weekly: 3, percent: 35 },
    { date: "17-May", daily: 60, weekly: 5, percent: 40 },
    { date: "16-May", daily: 65, weekly: 4, percent: 55 },
    { date: "15-May", daily: 45, weekly: 2, percent: 60 },
    { date: "14-May", daily: 60, weekly: 3, percent: 70 },
    { date: "13-May", daily: 70, weekly: 4, percent: 80 },
    { date: "12-May", daily: 68, weekly: 2, percent: 65 },
    { date: "11-May", daily: 72, weekly: 3, percent: 50 },
    { date: "10-May", daily: 90, weekly: 7, percent: 75 },
    { date: "9-May", daily: 65, weekly: 3, percent: 60 },
    { date: "8-May", daily: 60, weekly: 3, percent: 45 }
];

export default function NewRegisterUserDailyChart() {
    return (
        <Card className='w-full'>
            <CardHeader>
                <CardTitle>New register user daily</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width='100%' height={400}>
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
                            label={{
                                value: "Quantity",
                                angle: -90,
                                position: "insideLeft",
                                fill: "#666"
                            }}
                        />
                        <YAxis
                            yAxisId='right'
                            orientation='right'
                            tick={{ fontSize: 12, fill: "#666" }}
                            axisLine={{ stroke: "#666" }}
                            domain={[0, 100]}
                            label={{
                                value: "% Weekly package",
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
                        <Bar
                            yAxisId='left'
                            dataKey='daily'
                            fill='#2563EB'
                            name='Daily package'
                            radius={[4, 4, 0, 0]}
                            stackId='a'
                            barSize={30}
                        />
                        <Bar
                            yAxisId='left'
                            dataKey='weekly'
                            fill='#F97316'
                            name='Weekly package'
                            radius={[4, 4, 0, 0]}
                            stackId='a'
                            barSize={30}
                        />
                        <Line
                            yAxisId='right'
                            type='monotone'
                            dataKey='percent'
                            stroke='#4B5563'
                            strokeWidth={3}
                            dot={{ fill: "#4B5563", strokeWidth: 2, r: 5 }}
                            activeDot={{ r: 7, fill: "#4B5563" }}
                            name='% Weekly package'
                        />
                        <Legend
                            verticalAlign='bottom'
                            height={36}
                            iconType='rect'
                            formatter={(value, entry) => {
                                if (value === "Daily package")
                                    return (
                                        <span style={{ color: "#2563EB" }}>
                                            Daily package
                                        </span>
                                    );
                                if (value === "Weekly package")
                                    return (
                                        <span style={{ color: "#F97316" }}>
                                            Weekly package
                                        </span>
                                    );
                                if (value === "% Weekly package")
                                    return (
                                        <span style={{ color: "#4B5563" }}>
                                            % Weekly package
                                        </span>
                                    );
                                return value;
                            }}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
