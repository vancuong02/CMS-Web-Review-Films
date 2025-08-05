"use client";

import { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { Play, Search, Calendar, TrendingUp } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import statisticalService from "@/services/statistical.service";
import {
    ICategoryInsights,
    IKeyword,
    ITrendingVideo
} from "@/types/statistical";
import { Calendar as UiCalendar } from "@/components/ui/calendar";

import {
    Dialog,
    DialogTrigger,
    DialogContent,
    DialogTitle
} from "@/components/ui/dialog";
import Image from "next/image";
import { ChartContainer, LineChart } from "@/components/ui/chart";

import { TreeSelect } from "@/components/ui/tree-select";
import categoryService from "@/services/category.service";
import { ICategoryTree } from "@/types/category.type";
import { TreeNode } from "@/components/ui/tree-select";

import { MultiSelect } from "../ui/multi-select";

const presets = [
    { label: "7 days ago", value: "7days" },
    { label: "28 days ago", value: "28days" },
    { label: "90 days ago", value: "90days" },
    { label: "This month", value: "thisMonth" },
    { label: "This year", value: "thisYear" },
    { label: "Last week", value: "lastWeek" },
    { label: "Last month", value: "lastMonth" },
    { label: "Custom", value: "custom" }
];

function formatDateParam(date?: Date) {
    if (!date) return undefined;
    const d = date.getDate().toString().padStart(2, "0");
    const m = (date.getMonth() + 1).toString().padStart(2, "0");
    const y = date.getFullYear();
    return `${d}/${m}/${y}`;
}

// Helper function to format date for display
function formatDateForDisplay(dateString: string) {
    if (!dateString) return dateString;
    // Convert DD/MM/YYYY to YYYY-MM-DD for better chart display
    const parts = dateString.split("/");
    if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
    }
    return dateString;
}

// @@@ Hàm sinh màu tự động
const getColor = (index: number) => {
    const hue = (index * 137.508) % 360;
    return `hsl(${hue}, 65%, 60%)`;
};

type ICategoryChartData = ICategoryInsights & {
    color: string;
    percentage: number;
};

const processCategoryData = (
    data: ICategoryInsights[]
): ICategoryChartData[] => {
    if (!Array.isArray(data) || data.length === 0) return [];
    const total = data.reduce((sum, item) => sum + item.value, 0);
    return data.map((item, index) => ({
        ...item,
        color: getColor(index),
        percentage:
            total > 0 ? parseFloat(((item.value / total) * 100).toFixed(2)) : 0
    }));
};

export default function VideoAnalyticsDashboard() {
    const [topVideos, setTopVideos] = useState<ITrendingVideo[]>([]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [datePreset, setDatePreset] = useState("7days");
    const [showCalendar, setShowCalendar] = useState(false);
    const [categories, setCategories] = useState<ICategoryTree[]>([]);
    const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
    const [listCategories, setListCategories] = useState<string[]>([]);
    const [selectedAnalysisCategory, setSelectedAnalysisCategory] =
        useState<string>("all");

    // State cho line chart data từ API
    const [lineChartApiData, setLineChartApiData] = useState<any[]>([]);

    // Function để tạo data cho line chart (hiển thị tất cả categories có data)
    const getLineChartData = (apiData: any[]) => {
        if (!apiData || apiData.length === 0) {
            return { data: [], categories: [] };
        }

        // Lấy tất cả unique categories từ tất cả data points
        const allCategories = new Set<string>();
        apiData.forEach((item) => {
            if (item.data && Array.isArray(item.data)) {
                item.data.forEach((category: any) => {
                    if (category.name) {
                        allCategories.add(category.name);
                    }
                });
            }
        });

        // Tính tổng value và maxValue cho mỗi category
        const categoryStats = Array.from(allCategories).map((categoryName) => {
            let total = 0;
            let maxValue = 0;
            let hasData = false;

            apiData.forEach((item) => {
                if (item.data && Array.isArray(item.data)) {
                    const categoryItem = item.data.find(
                        (cat: any) => cat.name === categoryName
                    );
                    if (categoryItem && categoryItem.value) {
                        total += categoryItem.value;
                        maxValue = Math.max(maxValue, categoryItem.value);
                        hasData = true;
                    }
                }
            });

            return {
                name: categoryName,
                total,
                maxValue,
                hasData
            };
        });

        // Lọc ra categories có data và sắp xếp theo total
        const categoriesWithData = categoryStats
            .filter((cat) => cat.hasData)
            .sort((a, b) => b.total - a.total)
            .map((item) => item.name);

        // Nếu không có categories nào có data, lấy tất cả categories
        const categoriesToShow =
            categoriesWithData.length > 0
                ? categoriesWithData
                : Array.from(allCategories);

        // Tạo data cho line chart với format phù hợp
        const lineData = apiData.map((item) => {
            const dataPoint: any = {
                time: item.time,
                // Convert date format for better display
                displayTime: formatDateForDisplay(item.time)
            };
            categoriesToShow.forEach((categoryName) => {
                if (item.data && Array.isArray(item.data)) {
                    const categoryItem = item.data.find(
                        (cat: any) => cat.name === categoryName
                    );
                    dataPoint[categoryName] = categoryItem
                        ? categoryItem.value
                        : 0;
                } else {
                    dataPoint[categoryName] = 0;
                }
            });
            return dataPoint;
        });

        return {
            data: lineData,
            categories: categoriesToShow
        };
    };

    const [today, setToday] = useState<Date>(new Date());
    const [fromDate, setFromDate] = useState<Date | undefined>(undefined);
    const [toDate, setToDate] = useState<Date | undefined>(undefined);
    const [isHydrated, setIsHydrated] = useState(false);

    const [prevFromDate, setPrevFromDate] = useState<Date | undefined>(
        undefined
    );
    const [prevToDate, setPrevToDate] = useState<Date | undefined>(undefined);

    // Thêm lại state tạm cho dialog
    const [selectedFromDate, setSelectedFromDate] = useState<Date | undefined>(
        undefined
    );
    const [selectedToDate, setSelectedToDate] = useState<Date | undefined>(
        undefined
    );

    // Thêm state quản lý tháng cho calendar
    const [fromMonth, setFromMonth] = useState<Date>(new Date());
    const [toMonth, setToMonth] = useState<Date>(new Date());

    // Set today date after mount to avoid hydration issues
    useEffect(() => {
        const now = new Date();
        setToday(now);

        // Set default to 7 days ago
        const sevenDaysAgo = new Date(now);
        sevenDaysAgo.setDate(now.getDate() - 6);

        setFromDate(sevenDaysAgo);
        setToDate(now);
        setIsHydrated(true);
    }, []);

    // Force re-fetch data when dates are set
    useEffect(() => {
        if (fromDate && toDate) {
        }
    }, [fromDate, toDate]);

    // Fetch categories
    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await categoryService.getCategoryTree();
                setCategories(res.data || []);
            } catch (err: any) {
                console.error("Failed to load categories:", err);
            }
        };
        fetchCategories();
    }, []);

    // Fetch list categories for keywords
    useEffect(() => {
        if (!fromDate || !toDate) return;

        const fetchListCategories = async () => {
            try {
                const params = {
                    fromDate: formatDateParam(fromDate),
                    toDate: formatDateParam(toDate)
                };
                const res = await statisticalService.getListCategory(params);
                setListCategories(res || []);
            } catch (err: any) {
                console.error("Failed to load list categories:", err);
            }
        };
        fetchListCategories();
    }, [fromDate, toDate]);

    // Fetch line chart data
    useEffect(() => {
        if (!fromDate || !toDate) return;

        const fetchLineChartData = async () => {
            try {
                const params = {
                    fromDate: formatDateParam(fromDate),
                    toDate: formatDateParam(toDate),
                    names:
                        selectedAnalysisCategory !== "all"
                            ? selectedAnalysisCategory
                            : undefined
                };
                const res = await statisticalService.getLineChart(params);
                setLineChartApiData(res || []);
            } catch (err: any) {
                console.error("Failed to load line chart data:", err);
                setLineChartApiData([]);
            }
        };
        fetchLineChartData();
    }, [fromDate, toDate, selectedAnalysisCategory]);

    useEffect(() => {
        if (!fromDate || !toDate) return;

        const fetchTrendingVideos = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = {
                    fromDate: formatDateParam(fromDate),
                    toDate: formatDateParam(toDate),
                    top: 20,
                    category:
                        selectedCategories.length > 0
                            ? selectedCategories.join(",")
                            : undefined
                };
                const res: any =
                    await statisticalService.getTrendingVideo(params);
                setTopVideos(res.data || []);
            } catch (err: any) {
                setError("Failed to load trending videos");
            } finally {
                setLoading(false);
            }
        };
        fetchTrendingVideos();
    }, [fromDate, toDate, selectedCategories]);

    const [categoryData, setCategoryData] = useState<ICategoryChartData[]>([]);

    useEffect(() => {
        if (!fromDate || !toDate) return;

        const fetchCategoryInsights = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = {
                    fromDate: formatDateParam(fromDate),
                    toDate: formatDateParam(toDate)
                };
                const res: any =
                    await statisticalService.getCategoryInsights(params);
                let processedData = processCategoryData(res || []);

                setCategoryData(processedData);
            } catch (err: any) {
                setError("Failed to load category insights");
            } finally {
                setLoading(false);
            }
        };
        fetchCategoryInsights();
    }, [fromDate, toDate]);

    const [keywords, setKeywords] = useState<IKeyword[]>([]);

    useEffect(() => {
        if (!fromDate || !toDate) return;

        const fetchKeywords = async () => {
            setLoading(true);
            setError(null);
            try {
                const params = {
                    fromDate: formatDateParam(fromDate),
                    toDate: formatDateParam(toDate)
                };
                const res: any = await statisticalService.getKeywords(params);
                setKeywords(res || []);
            } catch (err: any) {
                setError("Failed to load keywords");
            } finally {
                setLoading(false);
            }
        };
        fetchKeywords();
    }, [fromDate, toDate]);

    const formatNumber = (num: number) => {
        if (num >= 1000000) return (num / 1000000).toFixed(1) + "M";
        if (num >= 1000) return (num / 1000).toFixed(1) + "K";
        return num.toString();
    };

    const formatDateDisplay = (date: Date) => {
        return `${date.getDate().toString().padStart(2, "0")}/${(date.getMonth() + 1).toString().padStart(2, "0")}/${date.getFullYear()}`;
    };

    // Function để convert ICategoryTree sang TreeNode format
    const convertToTreeNode = (categories: ICategoryTree[]): TreeNode[] => {
        return categories.map((category) => ({
            id: category.id.toString(),
            code: category.code,
            label: category.translations?.[0]?.name || category.code,
            children: category.list
                ? convertToTreeNode(category.list)
                : undefined
        }));
    };

    const getPresetDates = (value: string): { from?: Date; to?: Date } => {
        const today = new Date();
        let from: Date | undefined, to: Date | undefined;
        switch (value) {
            case "7days":
                to = today;
                from = new Date(today);
                from.setDate(today.getDate() - 6);
                break;
            case "28days":
                to = today;
                from = new Date(today);
                from.setDate(today.getDate() - 27);
                break;
            case "90days":
                to = today;
                from = new Date(today);
                from.setDate(today.getDate() - 89);
                break;
            case "thisMonth": {
                to = today;
                from = new Date(today.getFullYear(), today.getMonth(), 1);
                break;
            }
            case "thisYear": {
                to = today;
                from = new Date(today.getFullYear(), 0, 1);
                break;
            }
            case "lastWeek": {
                // Tuần trước: từ thứ 2 tuần trước đến CN tuần trước
                const day = today.getDay() || 7;
                const lastSunday = new Date(today);
                lastSunday.setDate(today.getDate() - day);
                const lastMonday = new Date(lastSunday);
                lastMonday.setDate(lastSunday.getDate() - 6);
                from = lastMonday;
                to = lastSunday;
                break;
            }
            case "lastMonth": {
                // Tháng trước: từ ngày 1 đến ngày cuối tháng trước
                const firstDayThisMonth = new Date(
                    today.getFullYear(),
                    today.getMonth(),
                    1
                );
                const lastDayLastMonth = new Date(firstDayThisMonth);
                lastDayLastMonth.setDate(0);
                const firstDayLastMonth = new Date(
                    lastDayLastMonth.getFullYear(),
                    lastDayLastMonth.getMonth(),
                    1
                );
                from = firstDayLastMonth;
                to = lastDayLastMonth;
                break;
            }
            case "custom":
            default:
                from = undefined;
                to = undefined;
        }
        return { from, to };
    };

    const handlePresetChange = (value: string) => {
        setDatePreset(value);
        if (value === "custom") {
            setSelectedFromDate(today);
            setSelectedToDate(today);
            return;
        }
        const { from, to } = getPresetDates(value);
        setSelectedFromDate(from);
        setSelectedToDate(to);
    };

    // Khi mở modal, đồng bộ state tạm với fromDate/toDate hiện tại
    const openModal = () => {
        setPrevFromDate(fromDate);
        setPrevToDate(toDate);
        setSelectedFromDate(fromDate);
        setSelectedToDate(toDate);
        setShowCalendar(true);
    };

    return (
        <div className='min-h-screen p-6'>
            <div className='mx-auto space-y-6'>
                {/* Header */}
                <div className='flex flex-col flex-wrap justify-between lg:flex-row lg:items-center'>
                    <div>
                        <h1 className='text-3xl font-bold'>Video Analytics</h1>
                        <p className='mt-1'>Total video analytics</p>
                    </div>
                    <div className='flex max-w-full flex-wrap items-center gap-3 overflow-x-auto'>
                        <Dialog
                            open={showCalendar}
                            onOpenChange={setShowCalendar}
                        >
                            <DialogTrigger asChild className='w-full'>
                                <Button
                                    variant='outline'
                                    onClick={openModal}
                                    className='max-w-[220px] truncate'
                                >
                                    <Calendar className='mr-2 h-4 w-4' />
                                    <div suppressHydrationWarning>
                                        {!isHydrated
                                            ? "Select date"
                                            : fromDate && toDate
                                              ? `${formatDateDisplay(fromDate)} - ${formatDateDisplay(toDate)}`
                                              : "Select date"}
                                    </div>
                                </Button>
                            </DialogTrigger>
                            <DialogContent
                                className='max-h-[90vh] overflow-y-auto lg:max-h-none lg:overflow-hidden'
                                style={{
                                    background: "#fff",
                                    borderRadius: 16,
                                    boxShadow: "0 8px 32px rgba(0,0,0,0.18)",
                                    padding: 0,
                                    width: "100%",
                                    maxWidth: 900,
                                    minWidth: 320
                                }}
                            >
                                <DialogTitle
                                    style={{
                                        position: "absolute",
                                        left: -9999,
                                        width: 1,
                                        height: 1,
                                        overflow: "hidden"
                                    }}
                                >
                                    Select date range
                                </DialogTitle>
                                <div className='flex w-full flex-col lg:flex-row'>
                                    {/* Preset */}
                                    <div className='flex-shrink-0 border-b border-gray-200 bg-[#fafbfc] px-4 py-6 lg:border-r lg:border-b-0 lg:px-8'>
                                        <div className='grid grid-cols-2 gap-x-4 gap-y-3 lg:grid-cols-1'>
                                            {presets.map((p) => (
                                                <label
                                                    key={p.value}
                                                    htmlFor={p.value}
                                                    className={`flex cursor-pointer items-center rounded px-2 py-2 text-sm font-medium transition-colors duration-150 ${datePreset === p.value ? "bg-blue-50 text-blue-700" : "text-gray-900 hover:bg-gray-100"} `}
                                                    style={{
                                                        minHeight: 40,
                                                        wordBreak: "break-word"
                                                    }}
                                                >
                                                    <input
                                                        type='radio'
                                                        id={p.value}
                                                        name='datePreset'
                                                        checked={
                                                            datePreset ===
                                                            p.value
                                                        }
                                                        onChange={() =>
                                                            handlePresetChange(
                                                                p.value
                                                            )
                                                        }
                                                        className='mr-2 h-4 w-4 accent-blue-600'
                                                    />
                                                    <span className='whitespace-normal'>
                                                        {p.label}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                    {/* Calendar */}
                                    <div className='flex-1 px-4 py-6 lg:px-8'>
                                        <div className='flex flex-col items-center justify-center gap-6 lg:flex-row lg:gap-12'>
                                            <div className='min-w-[240px]'>
                                                <UiCalendar
                                                    mode='single'
                                                    selected={selectedFromDate}
                                                    onSelect={(date) => {
                                                        setSelectedFromDate(
                                                            date
                                                        );
                                                        if (date)
                                                            setFromMonth(date);
                                                    }}
                                                    month={fromMonth}
                                                    onMonthChange={setFromMonth}
                                                    numberOfMonths={1}
                                                />
                                            </div>
                                            <div className='min-w-[240px]'>
                                                <UiCalendar
                                                    mode='single'
                                                    selected={selectedToDate}
                                                    onSelect={(date) => {
                                                        setSelectedToDate(date);
                                                        if (date)
                                                            setToMonth(date);
                                                    }}
                                                    month={toMonth}
                                                    onMonthChange={setToMonth}
                                                    numberOfMonths={1}
                                                />
                                            </div>
                                        </div>
                                        <div className='mt-8 flex flex-col justify-end gap-3 sm:flex-row sm:gap-4'>
                                            <Button
                                                variant='ghost'
                                                className='min-w-[100px] rounded-lg text-base font-medium'
                                                onClick={() => {
                                                    setShowCalendar(false);
                                                    setFromDate(prevFromDate);
                                                    setToDate(prevToDate);
                                                }}
                                            >
                                                Cancel
                                            </Button>
                                            <Button
                                                className='min-w-[120px] rounded-lg text-base font-semibold'
                                                onClick={() => {
                                                    setShowCalendar(false);
                                                    setFromDate(
                                                        selectedFromDate
                                                    );
                                                    setToDate(selectedToDate);
                                                    // updateFilter("dateRange", { from: selectedFromDate, to: selectedToDate });
                                                }}
                                            >
                                                Update
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </DialogContent>
                        </Dialog>
                    </div>
                </div>

                <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                    {/* Line Chart */}
                    <Card>
                        <CardHeader>
                            <div className='flex flex-col justify-between gap-4 lg:flex-row lg:items-center'>
                                <div>
                                    <CardTitle className='flex items-center gap-2'>
                                        <TrendingUp className='h-5 w-5' />
                                        Views Trend
                                    </CardTitle>
                                    <CardDescription>
                                        Video views over time
                                    </CardDescription>
                                </div>
                                <div className='flex items-center gap-3'>
                                    {/* Filter for Category Insights */}
                                    <div className='w-full lg:w-[350px]'>
                                        <MultiSelect
                                            options={listCategories.map(
                                                (category) => ({
                                                    label: category,
                                                    value: category
                                                })
                                            )}
                                            onValueChange={(values) => {
                                                setSelectedAnalysisCategory(
                                                    values.join(",")
                                                );
                                            }}
                                            placeholder='Select category'
                                            variant='inverted'
                                            animation={2}
                                            maxCount={3}
                                        />
                                    </div>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <div className='h-[300px] w-full'>
                                {lineChartApiData.length > 0 ? (
                                    (() => {
                                        const chartData =
                                            getLineChartData(lineChartApiData);

                                        // Kiểm tra xem có data meaningful không
                                        const hasMeaningfulData =
                                            chartData.data.some((item: any) => {
                                                return chartData.categories.some(
                                                    (category: string) => {
                                                        return (
                                                            item[category] &&
                                                            item[category] > 0
                                                        );
                                                    }
                                                );
                                            });

                                        if (!hasMeaningfulData) {
                                            return (
                                                <div className='flex h-full items-center justify-center'>
                                                    <div className='text-center text-gray-500'>
                                                        <p className='text-sm'>
                                                            No meaningful data
                                                            available for the
                                                            selected period
                                                        </p>
                                                        <p className='mt-1 text-xs'>
                                                            Most categories have
                                                            zero values
                                                        </p>
                                                        <p className='mt-2 text-xs text-blue-500'>
                                                            Found{" "}
                                                            {
                                                                chartData
                                                                    .categories
                                                                    .length
                                                            }{" "}
                                                            categories
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        }

                                        return (
                                            <>
                                                <div className='mb-2 text-xs text-gray-500'>
                                                    Showing{" "}
                                                    {
                                                        chartData.categories
                                                            .length
                                                    }{" "}
                                                    categories with data
                                                </div>
                                                <LineChart
                                                    data={chartData.data}
                                                    categories={
                                                        chartData.categories
                                                    }
                                                    height={250}
                                                />
                                            </>
                                        );
                                    })()
                                ) : (
                                    <div className='flex h-full items-center justify-center'>
                                        <div className='text-center text-gray-500'>
                                            <p className='text-sm'>
                                                Loading chart data...
                                            </p>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    {/* Category Analysis */}
                    <Card>
                        <CardHeader>
                            <div className='flex items-center justify-between'>
                                <div>
                                    <CardTitle>Category Analysis</CardTitle>
                                    <CardDescription>
                                        Views by content category
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>

                        <CardContent>
                            <div className='flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-center'>
                                {/* Chart bên trái */}
                                <ChartContainer
                                    config={{ value: { label: "Views" } }}
                                    className='flex w-full items-center justify-center lg:w-[40%]'
                                    style={{ minWidth: 240, minHeight: 240 }}
                                >
                                    <ResponsiveContainer
                                        width='100%'
                                        height={320}
                                    >
                                        <PieChart>
                                            <Pie
                                                data={categoryData}
                                                cx='50%'
                                                cy='50%'
                                                innerRadius={80}
                                                outerRadius={120}
                                                paddingAngle={5}
                                                dataKey='value'
                                            >
                                                {categoryData.map(
                                                    (entry, index) => (
                                                        <Cell
                                                            key={`cell-${index}`}
                                                            fill={entry.color}
                                                        />
                                                    )
                                                )}
                                            </Pie>
                                            <ChartTooltip
                                                content={
                                                    <ChartTooltipContent />
                                                }
                                            />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </ChartContainer>
                                {/* Value list bên phải */}
                                <div className='max-h-[560px] w-full overflow-x-auto overflow-y-auto'>
                                    <div className='flex min-w-[320px] flex-col gap-4'>
                                        {categoryData.map((category, index) => (
                                            <div
                                                key={index}
                                                className='flex items-center justify-between text-sm'
                                            >
                                                <div className='flex items-center gap-2'>
                                                    <div
                                                        className='h-3 w-3 rounded-full'
                                                        style={{
                                                            backgroundColor:
                                                                category.color
                                                        }}
                                                    />
                                                    <span className='truncate'>
                                                        {category.name}
                                                    </span>
                                                </div>
                                                <div className='min-w-[70px] text-right'>
                                                    <div className='font-medium'>
                                                        {formatNumber(
                                                            category.value
                                                        )}
                                                    </div>
                                                    <div className='text-xs text-gray-500'>
                                                        {category.percentage}%
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                    {/* Top Videos */}
                    <Card>
                        <CardHeader>
                            <div className='flex flex-col justify-between gap-4 lg:flex-row lg:items-center'>
                                <div>
                                    <CardTitle className='flex items-center gap-2'>
                                        <Play className='h-5 w-5' />
                                        Top Viewed Videos
                                    </CardTitle>
                                    <CardDescription>
                                        Videos with the highest views
                                    </CardDescription>
                                </div>
                                {/* Category Filter */}
                                <TreeSelect
                                    multiple
                                    data={convertToTreeNode(categories)}
                                    value={selectedCategories}
                                    onValueChange={(value) => {
                                        if (Array.isArray(value)) {
                                            setSelectedCategories(value);
                                        } else {
                                            setSelectedCategories([value]);
                                        }
                                    }}
                                    placeholder='Select category'
                                    className='w-full lg:w-[250px]'
                                />
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className='max-h-[600px] space-y-4 overflow-y-auto'>
                                {loading ? (
                                    <div className='text-sm'>Loading...</div>
                                ) : error ? (
                                    <div className='text-sm text-red-500'>
                                        {error}
                                    </div>
                                ) : topVideos.length === 0 ? (
                                    <div className='text-sm'>
                                        No trending videos found.
                                    </div>
                                ) : (
                                    topVideos.map((video, index) => (
                                        <div
                                            key={video.id || index}
                                            className='hover:bg-secondary/80 flex items-center gap-4 rounded-lg p-3 transition-colors'
                                        >
                                            <div className='w-6 flex-shrink-0 text-lg font-bold text-gray-400'>
                                                {index + 1}
                                            </div>
                                            <Image
                                                src={
                                                    video.thumbnailUrl ||
                                                    "/placeholder.svg"
                                                }
                                                width={100}
                                                height={100}
                                                alt={video.title}
                                                className='h-12 w-20 rounded object-cover'
                                            />
                                            <div className='min-w-0 flex-1'>
                                                <h4 className='truncate text-sm font-medium'>
                                                    {video.title}
                                                </h4>
                                                <div className='mt-1 flex items-center gap-3 text-xs text-gray-500'>
                                                    <span>
                                                        {formatNumber(
                                                            video.views
                                                        )}{" "}
                                                        views
                                                    </span>
                                                </div>
                                            </div>
                                            <Badge
                                                variant='default'
                                                className='text-xs'
                                            >
                                                {formatNumber(video.views)}
                                            </Badge>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Search Keywords */}
                    <Card>
                        <CardHeader>
                            <div className='flex items-center justify-between'>
                                <div>
                                    <CardTitle className='flex items-center gap-2'>
                                        <Search className='h-5 w-5' />
                                        Top Search Keywords
                                    </CardTitle>
                                    <CardDescription>
                                        Keywords with the highest search volume
                                    </CardDescription>
                                </div>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className='max-h-[600px] space-y-4 overflow-y-auto'>
                                {keywords.map((item, index) => (
                                    <div
                                        key={index}
                                        className='hover:bg-secondary/80 flex items-center justify-between rounded-lg p-3 transition-colors'
                                    >
                                        <div className='flex items-center gap-3'>
                                            <div className='w-6 flex-shrink-0 text-sm font-bold text-gray-400'>
                                                {index + 1}
                                            </div>
                                            <div>
                                                <div className='text-sm font-medium'>
                                                    {item.keyword}
                                                </div>
                                                <div className='text-xs text-gray-500'>
                                                    {formatNumber(item.count)}{" "}
                                                    searches
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
