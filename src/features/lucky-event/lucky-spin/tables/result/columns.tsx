import { Column, ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { ILuckySpin } from "@/types/lucky-spin.type";
import { DataTableColumnHeader } from "@/components/ui/table/data-table-column-header";
import { PRIZE_TYPE_OPTIONS } from "@/features/customers/components/customer-tabs/rewards-table/options";
import { format } from "date-fns";

export const columns = (
    pageIndex: number,
    pageSize: number
): ColumnDef<ILuckySpin>[] => [
    {
        accessorKey: "No",
        header: () => <div className='text-center'>No</div>,
        cell: ({ row }) => {
            return (
                <div className='text-center font-medium'>
                    {row.index + 1 + (pageIndex - 1) * pageSize}
                </div>
            );
        },
        size: 50
    },
    {
        id: "userPhoneNumber",
        accessorKey: "userPhoneNumber",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Phone Number' />
        ),
        cell: ({ row }) => <div>{row.original.userPhoneNumber || "-"}</div>,
        size: 150,
        enableColumnFilter: true,
        meta: {
            label: "Phone Number",
            placeholder: "Filter by phone number",
            variant: "text"
        }
    },
    {
        id: "Prize Name",
        enableSorting: false,
        accessorKey: "prizeName",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Prize Name' />
        ),
        cell: ({ row }) => (
            <div className='flex items-center gap-2'>
                <span className='font-medium'>{row.original.prizeName}</span>
            </div>
        ),
        size: 150
    },

    {
        id: "Prize Description",
        accessorKey: "prizeDescription",
        enableSorting: false,
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Prize Description' />
        ),
        cell: ({ row }) => {
            const content = row.original.prizeDescription;
            return (
                <div className='text-sm'>
                    {content.length > 100
                        ? content.slice(0, 100) + "..."
                        : content}
                </div>
            );
        },
        size: 200
    },

    {
        id: "prizeType",
        accessorKey: "prizeType",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <div className='flex items-center justify-center'>
                <DataTableColumnHeader column={column} title='Prize Type' />
            </div>
        ),
        cell: ({ cell }) => {
            const prizeType = cell.getValue<ILuckySpin["prizeType"]>();
            const option = PRIZE_TYPE_OPTIONS.find(
                (opt) => opt.value === prizeType
            );
            return (
                <div className='text-center uppercase'>
                    <Badge variant='outline'>
                        {option ? option.label : prizeType}
                    </Badge>
                </div>
            );
        },
        meta: {
            label: "Prize Type",
            variant: "select",
            options: PRIZE_TYPE_OPTIONS,
            placeholder: "Search prize type..."
        },
        enableColumnFilter: true,
        enableSorting: false
    },
    {
        id: "status",
        accessorKey: "status",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <DataTableColumnHeader column={column} title='Status' />
        ),
        cell: ({ row }) => {
            const status = row.getValue("status") as string;
            return (
                <div className='flex items-center'>
                    <Badge
                        className={cn({
                            "border-transparent bg-green-100 text-green-700":
                                status === "ACTIVE",
                            "border-transparent bg-red-100 text-red-700":
                                status === "EXPIRED",
                            "border-blue-200 bg-blue-50 text-blue-700":
                                status === "REDEEMED"
                        })}
                    >
                        {status}
                    </Badge>
                </div>
            );
        },
        enableSorting: false,
        enableColumnFilter: true,
        meta: {
            variant: "select",
            label: "Status",
            options: [
                { value: "ACTIVE", label: "ACTIVE" },
                { value: "EXPIRED", label: "EXPIRED" },
                { value: "REDEEMED", label: "REDEEMED" }
            ]
        },
        size: 100
    },

    {
        id: "Spin Time",
        enableSorting: false,
        accessorKey: "spinTime",
        header: ({ column }: { column: Column<ILuckySpin, unknown> }) => (
            <div className='flex items-center justify-center'>
                <DataTableColumnHeader column={column} title='Spin Time' />
            </div>
        ),
        cell: ({ row }) => (
            <div className='text-center'>
                {row.original.spinTime
                    ? format(
                          new Date(row.original.spinTime),
                          "dd/MM/yyyy HH:mm:ss"
                      )
                    : "-"}
            </div>
        ),
        size: 180
    },

    {
        id: "fromDate",
        accessorKey: "spinTime",
        enableColumnFilter: true,
        enableSorting: false,
        header: "",
        cell: () => null,
        size: 0,
        meta: {
            label: "From Date",
            placeholder: "Filter by from date...",
            variant: "date"
        },
        filterFn: (row, _columnId, filterValue) => {
            if (!filterValue) return true;
            const rowDate = new Date(row.original.spinTime || "");
            const fromDate = new Date(Number(filterValue));
            fromDate.setHours(0, 0, 0, 0);
            return rowDate >= fromDate;
        }
    },

    {
        id: "toDate",
        accessorKey: "spinTime",
        enableColumnFilter: true,
        enableSorting: false,
        header: "",
        cell: () => null,
        size: 0,
        meta: {
            label: "To Date",
            placeholder: "Filter by to date...",
            variant: "date"
        },
        filterFn: (row, _columnId, filterValue) => {
            if (!filterValue) return true;
            const rowDate = new Date(row.original.spinTime || "");
            const toDate = new Date(Number(filterValue));
            toDate.setHours(23, 59, 59, 999);
            return rowDate <= toDate;
        }
    }
];
