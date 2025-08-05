"use client";

import customerService from "@/services/customer.service";
import { ICustomer } from "@/types/customer.type";
import { useQueryState } from "nuqs";
import { useCallback, useEffect, useState } from "react";
import { CustomerTable, columns } from "../components/customers-item-tables";

type CustomerListingPage = {};

export default function CustomerListingPage({}: CustomerListingPage) {
    const [pageSize] = useQueryState("pageSize", {
        defaultValue: "50",
        history: "push"
    });

    const [pageIndex] = useQueryState("pageIndex", {
        defaultValue: "1",
        history: "push"
    });

    const [usernameFilter] = useQueryState("username", {
        defaultValue: "",
        history: "push"
    });

    const [statusFilter] = useQueryState("status", {
        defaultValue: "",
        history: "push"
    });

    const [phoneNumberFilter] = useQueryState("phoneNumber", {
        defaultValue: "",
        history: "push"
    });

    const [vipFilter] = useQueryState("isVip", {
        defaultValue: "",
        history: "push"
    });

    // const [ratingFilter] = useQueryState("Rating", {
    //     defaultValue: "",
    //     history: "push"
    // });

    const [customers, setCustomers] = useState<ICustomer[]>([]);
    const [totalCustomers, setTotalCustomers] = useState(0);
    const [isLoading, setIsLoading] = useState(true);

    const fetchData = useCallback(async () => {
        try {
            setIsLoading(true);
            const filters: any = {
                pageSize: Number(pageSize),
                pageIndex: Number(pageIndex),
                languageCode: "en"
            };

            if (usernameFilter) {
                filters.username = String(usernameFilter);
            }

            if (statusFilter) {
                filters.status = String(statusFilter);
            }

            if (phoneNumberFilter) {
                filters.phoneNumber = String(phoneNumberFilter);
            }

            if (vipFilter !== "") {
                filters.isVip = Number(vipFilter);
            }

            // if (ratingFilter !== "") {
            //     filters.isRating = Number(ratingFilter);
            // }

            const data = await customerService.getCustomers(filters, {
                timeout: 60000
            });
            setCustomers(data.data);
            setTotalCustomers(data.totalRecords);
        } catch (error) {
            setCustomers([]);
            setTotalCustomers(0);
        } finally {
            setIsLoading(false);
        }
    }, [
        pageSize,
        pageIndex,
        usernameFilter,
        statusFilter,
        phoneNumberFilter,
        vipFilter
    ]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return (
        <CustomerTable
            data={customers}
            totalItems={totalCustomers}
            pageIndex={Number(pageIndex)}
            pageSize={Number(pageSize)}
            isLoading={isLoading}
            columns={columns(Number(pageIndex), Number(pageSize), fetchData)}
            onReload={fetchData}
        />
    );
}
