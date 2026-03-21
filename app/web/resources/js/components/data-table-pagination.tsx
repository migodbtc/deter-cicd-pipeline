import { ArrowLeft, ArrowRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

type DataTablePaginationProps = {
    page: number;
    totalPages: number;
    onFirst: () => void;
    onPrev: () => void;
    onNext: () => void;
    onLast: () => void;
};

export default function DataTablePagination({
    page,
    totalPages,
    onFirst,
    onPrev,
    onNext,
    onLast,
}: DataTablePaginationProps) {
    const atStart = page === 1;
    const atEnd = page === totalPages;

    return (
        <div className="flex items-center gap-2">
            <button
                type="button"
                onClick={onFirst}
                disabled={atStart}
                className="cursor-pointer rounded-lg border border-[#E4BEB9]/30 px-2.5 py-1.5 text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="First page"
            >
                <ChevronsLeft className="h-4 w-4" />
            </button>
            <button
                type="button"
                onClick={onPrev}
                disabled={atStart}
                className="cursor-pointer rounded-lg border border-[#E4BEB9]/30 px-2.5 py-1.5 text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Previous page"
            >
                <ArrowLeft className="h-4 w-4" />
            </button>
            <span className="rounded-lg border border-[#F5BB78]/30 px-3 py-1.5 text-[#FFF4D7]">{page}</span>
            <button
                type="button"
                onClick={onNext}
                disabled={atEnd}
                className="cursor-pointer rounded-lg border border-[#E4BEB9]/30 px-2.5 py-1.5 text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Next page"
            >
                <ArrowRight className="h-4 w-4" />
            </button>
            <button
                type="button"
                onClick={onLast}
                disabled={atEnd}
                className="cursor-pointer rounded-lg border border-[#E4BEB9]/30 px-2.5 py-1.5 text-[#FFF4D7] disabled:cursor-not-allowed disabled:opacity-50"
                aria-label="Last page"
            >
                <ChevronsRight className="h-4 w-4" />
            </button>
        </div>
    );
}
