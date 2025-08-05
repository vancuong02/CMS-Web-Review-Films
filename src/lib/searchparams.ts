import {
    createSearchParamsCache,
    createSerializer,
    parseAsInteger,
    parseAsString
} from "nuqs/server";

export const searchParams = {
    pageSize: parseAsInteger.withDefault(10),
    pageIndex: parseAsInteger.withDefault(1),
    search: parseAsString,
    status: parseAsString,
    groupId: parseAsInteger,
    name: parseAsString,
    category: parseAsString
    // advanced filter
    // filters: getFiltersStateParser().withDefault([]),
    // joinOperator: parseAsStringEnum(['and', 'or']).withDefault('and')
};

export const searchParamsCache = createSearchParamsCache(searchParams);
export const serialize = createSerializer(searchParams);
