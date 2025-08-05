"use client";

import { forwardRef } from "react";
import {
    Line,
    LineChart as RechartsLineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from "recharts";

import { cn } from "@/lib/utils";

export type ChartConfig = {
    [key: string]: {
        label: string;
        color?: string;
    };
};

const ChartContainer = forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & {
        config?: ChartConfig;
    }
>(({ config, className, ...props }, ref) => (
    <div ref={ref} className={cn("h-full w-full", className)} {...props} />
));
ChartContainer.displayName = "ChartContainer";

const ChartTooltip = Tooltip;

const ChartTooltipContent = forwardRef<
    HTMLDivElement,
    React.HTMLAttributes<HTMLDivElement> & {
        active?: boolean;
        payload?: any[];
        label?: string;
        [key: string]: any; // Allow any additional props from Recharts
    }
>(({ active, payload, label, className, ...props }, ref) => {
    if (!active || !payload) {
        return null;
    }

    // Filter out Recharts-specific props to avoid DOM warnings
    const {
        accessibilityLayer,
        allowEscapeViewBox,
        animationDuration,
        animationEasing,
        contentStyle,
        cursor,
        cursorStyle,
        filterNull,
        isAnimationActive,
        itemStyle,
        labelStyle,
        reverseDirection,
        useTranslate3d,
        wrapperStyle,
        ...domProps
    } = props;

    return (
        <div
            ref={ref}
            className={cn(
                "bg-background rounded-lg border p-2 shadow-sm",
                className
            )}
            {...domProps}
        >
            <div className='text-muted-foreground mb-1 text-xs font-medium'>
                {label}
            </div>
            <div className='space-y-1'>
                {payload.map((entry: any, index: number) => (
                    <div
                        key={index}
                        className='flex items-center justify-between'
                    >
                        <div className='flex items-center gap-2'>
                            <div
                                className='h-2 w-2 rounded-full'
                                style={{ backgroundColor: entry.color }}
                            />
                            <span className='text-xs font-medium'>
                                {entry.name}
                            </span>
                        </div>
                        <span className='text-xs font-bold'>{entry.value}</span>
                    </div>
                ))}
            </div>
        </div>
    );
});
ChartTooltipContent.displayName = "ChartTooltipContent";

// Line Chart Component
interface LineChartProps {
    data: any[];
    className?: string;
    height?: number;
    categories?: string[];
    colors?: string[];
}

const LineChart = ({
    data,
    className,
    height = 300,
    categories = [],
    colors = ["#8884d8", "#82ca9d", "#ffc658", "#ff7300", "#ff0000"]
}: LineChartProps) => {
    // Nếu có categories, hiển thị multiple lines
    if (categories.length > 0) {
        return (
            <div className={cn("w-full", className)} style={{ height }}>
                <ResponsiveContainer width='100%' height='100%'>
                    <RechartsLineChart data={data}>
                        <XAxis
                            dataKey='time'
                            stroke='#888888'
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                        />
                        <YAxis
                            stroke='#888888'
                            fontSize={12}
                            tickLine={false}
                            axisLine={false}
                            tickFormatter={(value) => `${value}`}
                        />
                        <Tooltip content={<ChartTooltipContent />} />
                        {/* <Legend
                            verticalAlign='top'
                            height={36}
                            wrapperStyle={{ fontSize: "12px" }}
                        /> */}
                        {categories.map((category, index) => (
                            <Line
                                key={category}
                                type='monotone'
                                dataKey={category}
                                stroke={colors[index % colors.length]}
                                strokeWidth={2}
                                dot={false}
                                name={category}
                            />
                        ))}
                    </RechartsLineChart>
                </ResponsiveContainer>
            </div>
        );
    }

    // Default single line chart
    return (
        <div className={cn("w-full", className)} style={{ height }}>
            <ResponsiveContainer width='100%' height='100%'>
                <RechartsLineChart data={data}>
                    <XAxis
                        dataKey='name'
                        stroke='#888888'
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                    />
                    <YAxis
                        stroke='#888888'
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(value) => `${value}`}
                    />
                    <Tooltip content={<ChartTooltipContent />} />
                    <Line
                        type='monotone'
                        dataKey='total'
                        stroke='#8884d8'
                        strokeWidth={2}
                        dot={false}
                    />
                </RechartsLineChart>
            </ResponsiveContainer>
        </div>
    );
};

export { ChartContainer, ChartTooltip, ChartTooltipContent, LineChart };
