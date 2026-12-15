import type { FC } from "react";
import { Pagination as BootstrapPagination } from "react-bootstrap";

interface Props {
    currentPage: number;
    totalPages: number;
    onPageChange: (page: number) => void;
    siblings?: number;
}

type PageItem = number | "start-ellipsis" | "end-ellipsis";

const buildPageItems = (currentPage: number, totalPages: number, siblings: number): PageItem[] => {
    const from = Math.max(2, currentPage - siblings);
    const to = Math.min(totalPages - 1, currentPage + siblings);
    const items: PageItem[] = [1];

    if (from > 2) {
        items.push("start-ellipsis");
    }
    for (let page = from; page <= to; page++) {
        items.push(page);
    }
    if (to < totalPages - 1) {
        items.push("end-ellipsis");
    }
    if (totalPages > 1) {
        items.push(totalPages);
    }
    return items;
};

export const Pagination: FC<Props> = ({ currentPage, totalPages, onPageChange, siblings = 1 }) => {
    if (totalPages <= 1) {
        return null;
    }

    const goTo = (page: number) => {
        const target = Math.min(Math.max(page, 1), totalPages);
        if (target !== currentPage) {
            onPageChange(target);
        }
    };

    const isFirst = currentPage === 1;
    const isLast = currentPage === totalPages;

    return (
        <BootstrapPagination className="catalog-pagination">
            <BootstrapPagination.First onClick={() => goTo(1)} disabled={isFirst} />
            <BootstrapPagination.Prev onClick={() => goTo(currentPage - 1)} disabled={isFirst} />
            {buildPageItems(currentPage, totalPages, siblings).map((item) =>
                typeof item === "number" ? (
                    <BootstrapPagination.Item key={item} active={item === currentPage} onClick={() => goTo(item)}>
                        {item}
                    </BootstrapPagination.Item>
                ) : (
                    <BootstrapPagination.Ellipsis key={item} disabled />
                ),
            )}
            <BootstrapPagination.Next onClick={() => goTo(currentPage + 1)} disabled={isLast} />
            <BootstrapPagination.Last onClick={() => goTo(totalPages)} disabled={isLast} />
        </BootstrapPagination>
    );
};
