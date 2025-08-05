"use client";

import {
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    Legend,
    ResponsiveContainer
} from "recharts";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";

const data = [
    { date: "18-May\nSun", paidFeeNewUser: 1200, paidFeeRenewalUser: 3500 },
    { date: "17-May\nSat", paidFeeNewUser: 900, paidFeeRenewalUser: 3200 },
    { date: "16-May\nFri", paidFeeNewUser: 1100, paidFeeRenewalUser: 3400 },
    { date: "15-May\nThu", paidFeeNewUser: 1300, paidFeeRenewalUser: 3600 },
    { date: "14-May\nWed", paidFeeNewUser: 1250, paidFeeRenewalUser: 3550 },
    { date: "13-May\nTue", paidFeeNewUser: 1000, paidFeeRenewalUser: 3300 },
    { date: "12-May\nMon", paidFeeNewUser: 950, paidFeeRenewalUser: 3250 },
    { date: "11-May\nSun", paidFeeNewUser: 980, paidFeeRenewalUser: 3100 }
];

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        return (
            <div className='rounded-lg border border-gray-100 bg-white p-4 shadow-lg'>
                <p className='mb-2 font-semibold text-gray-700'>{label}</p>
                <div className='space-y-1'>
                    <p className='text-sm'>
                        <span className='font-medium text-purple-600'>
                            New User:
                        </span>{" "}
                        {payload[0].value.toLocaleString()}k
                    </p>
                    <p className='text-sm'>
                        <span className='font-medium text-cyan-600'>
                            Renewal User:
                        </span>{" "}
                        {payload[1].value.toLocaleString()}k
                    </p>
                </div>
            </div>
        );
    }
    return null;
};

export function DailyPaidFeeUserChart() {
    return (
        <Card className='@container/card'>
            <CardHeader>
                <CardTitle className=''>Daily Paid Fee User Chart</CardTitle>
            </CardHeader>
            <CardContent>
                <ResponsiveContainer width='100%' height={350}>
                    <BarChart
                        data={data}
                        margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                        barGap={0}
                    >
                        <CartesianGrid
                            strokeDasharray='3 3'
                            stroke='#f0f0f0'
                            vertical={false}
                        />
                        <XAxis
                            dataKey='date'
                            interval={0}
                            tick={{
                                fontSize: 12,
                                fill: "#666",
                                fontWeight: 500
                            }}
                            axisLine={{ stroke: "#e5e7eb" }}
                            tickLine={false}
                        />
                        <YAxis
                            tick={{
                                fontSize: 12,
                                fill: "#666",
                                fontWeight: 500
                            }}
                            axisLine={{ stroke: "#e5e7eb" }}
                            tickLine={false}
                            tickFormatter={(value) =>
                                value.toLocaleString() + "k"
                            }
                        />
                        <Tooltip content={<CustomTooltip />} />
                        <Legend
                            verticalAlign='bottom'
                            height={36}
                            formatter={(value) =>
                                value === "paidFeeNewUser"
                                    ? "New User"
                                    : value === "paidFeeRenewalUser"
                                      ? "Renewal User"
                                      : value
                            }
                            wrapperStyle={{
                                paddingTop: "20px"
                            }}
                        />
                        <Bar
                            dataKey='paidFeeNewUser'
                            fill='#7C3AED'
                            name='New User'
                            radius={[4, 4, 0, 0]}
                            maxBarSize={40}
                            stackId='a'
                        />
                        <Bar
                            dataKey='paidFeeRenewalUser'
                            fill='#06B6D4'
                            name='Renewal User'
                            radius={[4, 4, 0, 0]}
                            maxBarSize={40}
                            stackId='a'
                        />
                    </BarChart>
                </ResponsiveContainer>
            </CardContent>
        </Card>
    );
}
