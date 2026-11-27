"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useTranslations } from "next-intl";
import request from "@/lib/api/api";
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const PAGINATION_COMPACT_THRESHOLD = 5;

const buildPageItems = (totalPages, currentPage, compactThreshold) => {
  if (!totalPages || totalPages <= 0) return [];
  if (totalPages <= compactThreshold) {
    return Array.from({ length: totalPages }, (_, idx) => idx + 1);
  }

  const pageSet = new Set([1, totalPages]);
  const siblingCount = 1;
  const lowerBound = Math.max(2, currentPage - siblingCount);
  const upperBound = Math.min(totalPages - 1, currentPage + siblingCount);

  for (let page = lowerBound; page <= upperBound; page += 1) {
    pageSet.add(page);
  }

  if (currentPage <= 4) {
    pageSet.add(2);
    pageSet.add(3);
    pageSet.add(4);
  }

  if (currentPage >= totalPages - 3) {
    pageSet.add(totalPages - 1);
    pageSet.add(totalPages - 2);
    pageSet.add(totalPages - 3);
  }

  const sortedPages = Array.from(pageSet)
    .filter((page) => page >= 1 && page <= totalPages)
    .sort((a, b) => a - b);

  const result = [];
  for (let i = 0; i < sortedPages.length; i += 1) {
    const page = sortedPages[i];
    const previous = sortedPages[i - 1];
    if (i > 0) {
      const gap = page - previous;
      if (gap === 2) {
        result.push(previous + 1);
      } else if (gap > 2) {
        result.push("ellipsis");
      }
    }
    result.push(page);
  }

  return result;
};

const LinkedPaginationInner = ({
  endPoint = "",
  setList,
  storageKey,
  itemsPerPage = 20,
  compactThreshold = PAGINATION_COMPACT_THRESHOLD,
  pageQueryParam = "page",
  itemsPerPageQueryParam = "limit",
  setLoading,
  allowCache = false,
  onSuccess = null,
  setTotal = null,
  refresh = null,
  showInput = true,
}) => {
  const t = useTranslations("pagination");

  const getStoredPage = () => {
    try {
      const stored = localStorage.getItem(storageKey);
      const parsed = Number(stored);
      return parsed > 0 ? parsed : 1;
    } catch {
      return 1;
    }
  };

  const [currentPage, setCurrentPage] = useState(getStoredPage);
  const [totalPages, setTotalPages] = useState(null);
  const [hasNext, setHasNext] = useState(false);
  const [innerLoading, setInnerLoading] = useState(false);
  const isFirstRun = useRef(true);

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, String(currentPage));
    } catch {
      // localStorage may be unavailable in SSR or private browsing
    }
  }, [currentPage, storageKey]);

  useEffect(() => {
    if (isFirstRun.current) {
      isFirstRun.current = false;
    }
  }, [itemsPerPage, endPoint]);

  useEffect(() => {
    if (!endPoint || typeof setList !== "function") return;

    let isActive = true;
    const fetchPage = async () => {
      setInnerLoading(true);
      setLoading?.(true);
      try {
        const queryJoin = endPoint.includes("?") ? "&" : "?";
        let url = `${endPoint}${queryJoin}${pageQueryParam}=${currentPage}&${itemsPerPageQueryParam}=${itemsPerPage}`;
        if (!allowCache) {
          url += `&t=${Date.now()}`;
        }

        const res = await request.get(url);
        const resData = res.data || {};
        let items = [];
        let pagination = null;

        if (Array.isArray(resData)) {
          items = resData;
        } else {
          items = resData.items || resData.data || [];
          pagination = resData.pagination;
        }

        if (!isActive) return;

        setList(items);

        if (pagination) {
          setCurrentPage(pagination.page);
          setTotalPages(pagination.total_pages);
          setHasNext(Boolean(pagination.has_next));
          if (setTotal) setTotal(pagination.total);
        } else {
          const total = resData.total;
          if (total) {
            const computedTotalPages = Math.max(1, Math.ceil(total / itemsPerPage));
            setTotalPages(computedTotalPages);
            setHasNext(currentPage < computedTotalPages);
            if (setTotal) setTotal(total);
          } else {
            const inferredHasNext = items.length === itemsPerPage;
            setHasNext(inferredHasNext);
            setTotalPages(inferredHasNext ? currentPage + 1 : currentPage);
          }
        }

        if (typeof onSuccess === "function") {
          onSuccess();
        }
      } catch (error) {
        if (!isActive) return;
        console.error("Pagination fetch error:", error);
        setList([]);
        setHasNext(false);
      } finally {
        if (isActive) {
          setInnerLoading(false);
          setLoading?.(false);
        }
      }
    };

    fetchPage();
    return () => {
      isActive = false;
    };
  }, [
    currentPage,
    itemsPerPage,
    endPoint,
    setList,
    pageQueryParam,
    itemsPerPageQueryParam,
    allowCache,
    refresh,
  ]);

  if (totalPages && currentPage > totalPages) {
    setCurrentPage(totalPages);
  }

  const [inputValue, setInputValue] = useState(currentPage ? String(currentPage) : "1");
  const [prevCurrentPageForInput, setPrevCurrentPageForInput] = useState(currentPage);
  const [inputError, setInputError] = useState(false);

  if (currentPage !== prevCurrentPageForInput) {
    setPrevCurrentPageForInput(currentPage);
    setInputValue(String(currentPage));
  }

  const handlePageChange = (page) => {
    if (
      innerLoading ||
      page < 1 ||
      (totalPages && page > totalPages) ||
      page === currentPage
    ) {
      return;
    }
    setCurrentPage(page);
  };

  const commitInput = () => {
    if (!totalPages) return;
    const n = Number(inputValue);
    if (!isNaN(n) && Number.isInteger(n) && n >= 1 && n <= totalPages) {
      handlePageChange(n);
      setInputError(false);
    } else {
      setInputError(true);
      setTimeout(() => setInputError(false), 1000);
    }
  };

  const pageItems = buildPageItems(totalPages, currentPage, compactThreshold);

  return (
    <div className="flex flex-col items-center gap-3">
      <Pagination>
        <PaginationContent className="flex w-[90vw] items-center justify-center gap-2 px-[10%]">
          <PaginationItem>
            <PaginationPrevious
              href="#"
              onClick={(event) => {
                event.preventDefault();
                handlePageChange(currentPage - 1);
              }}
              className={
                currentPage <= 1 || innerLoading ? "pointer-events-none opacity-50" : ""
              }
            />
          </PaginationItem>

          {pageItems.map((item, idx) =>
            item === "ellipsis" ? (
              <PaginationItem key={`ellipsis-${idx}`}>
                <PaginationEllipsis />
              </PaginationItem>
            ) : (
              <PaginationItem key={item}>
                <PaginationLink
                  href="#"
                  isActive={currentPage === item}
                  onClick={(event) => {
                    event.preventDefault();
                    handlePageChange(item);
                  }}
                  className={`${
                    currentPage === item
                      ? "bg-primary text-primary-foreground border-primary shadow-xs hover:bg-primary-hover"
                      : "hover:bg-surface-muted hover:text-foreground"
                  } ${innerLoading ? "pointer-events-none opacity-60" : ""}`}
                >
                  {item}
                </PaginationLink>
              </PaginationItem>
            )
          )}

          <PaginationItem>
            <PaginationNext
              href="#"
              onClick={(event) => {
                event.preventDefault();
                handlePageChange(currentPage + 1);
              }}
              className={
                !hasNext || innerLoading ? "pointer-events-none opacity-50" : ""
              }
            />
          </PaginationItem>
        </PaginationContent>
      </Pagination>

      {showInput && totalPages !== null && totalPages >= compactThreshold && (
        <div className="mt-0.5 flex items-center justify-center gap-1.5">
          <input
            type="number"
            min={1}
            max={totalPages}
            value={inputValue}
            onChange={(e) => {
              setInputValue(e.target.value);
              setInputError(false);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitInput();
              }
            }}
            placeholder={`1–${totalPages}`}
            className={`h-8 w-20 rounded-lg border bg-surface px-2 text-center text-xs font-medium text-foreground shadow-xs transition-all focus:outline-none focus:ring-2 ${
              inputError
                ? "border-danger ring-2 ring-danger/30 text-danger"
                : "border-border focus:border-ring focus:ring-ring/30"
            }`}
          />
          <button
            type="button"
            onClick={commitInput}
            disabled={innerLoading}
            className="h-8 rounded-lg bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-xs transition-all hover:bg-primary-hover active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {t("go")}
          </button>
        </div>
      )}
    </div>
  );
};

export default function LinkedPagination(props) {
  return (
    <Suspense fallback={null}>
      <LinkedPaginationInner {...props} />
    </Suspense>
  );
}
