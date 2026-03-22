import { useMemo, useState } from 'react';

export function useClientPagination<T>(items: T[], pageSize = 10) {
    const [page, setPage] = useState(1);

    const totalPages = useMemo(() => {
        return Math.max(1, Math.ceil(items.length / pageSize));
    }, [items.length, pageSize]);

    const pageRows = useMemo(() => {
        const start = (page - 1) * pageSize;

        return items.slice(start, start + pageSize);
    }, [items, page, pageSize]);

    return {
        page,
        setPage,
        totalPages,
        pageRows,
        toFirstPage: () => setPage(1),
        toPreviousPage: () => setPage((prev) => Math.max(1, prev - 1)),
        toNextPage: () => setPage((prev) => Math.min(totalPages, prev + 1)),
        toLastPage: () => setPage(totalPages),
    };
}
