"use client";

import { Button } from "@/components/ui/button";
import { ArrowDownIcon } from "@radix-ui/react-icons";
import { toast } from "sonner";
import exportService from "@/services/export.service";
import ProtectedRole from "@/components/ProtectedRole";
import { PERMISSIONS } from "@/config/permissions";

interface ExportExcelButtonProps {
    params: Record<string, any>;
    disabled?: boolean;
    isExporting?: boolean;
    setIsExporting?: (val: boolean) => void;
}

export function ExportExcelButton({
    params,
    disabled = false,
    isExporting = false,
    setIsExporting
}: ExportExcelButtonProps) {
    const handleExport = async () => {
        try {
            setIsExporting && setIsExporting(true);
            const response =
                await exportService.exportTransactionsToExcel(params);

            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);

            const now = new Date();
            const pad = (n: number) => n.toString().padStart(2, "0");
            const fileName = `MPS_Transactions_${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}_${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}.xlsx`;

            const link = document.createElement("a");
            link.href = url;
            link.setAttribute("download", fileName);
            document.body.appendChild(link);
            link.click();
            link.parentNode?.removeChild(link);
            window.URL.revokeObjectURL(url);
            toast.success("Export Excel successfully!");
        } catch (error: any) {
            toast.error(error?.message || "Error exporting Excel");
        } finally {
            setIsExporting && setIsExporting(false);
        }
    };

    return (
        <ProtectedRole id={PERMISSIONS.Transactions.roles.exportExcel}>
            <Button
                variant='outline'
                size='sm'
                onClick={handleExport}
                disabled={disabled || isExporting}
                className='h-8 px-2 lg:px-3'
            >
                <ArrowDownIcon className='mr-1 h-4 w-4' />
                {isExporting ? "Exporting..." : "Export Excel"}
            </Button>
        </ProtectedRole>
    );
}
