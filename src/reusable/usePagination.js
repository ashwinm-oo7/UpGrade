import { useState, useMemo, useEffect } from "react";

export const usePagination = ({ data = [] }) => {
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(1);

  // reset page when data changes
  useEffect(() => {
    setCurrentPage((prev) => {
      if (prev > Math.ceil(data.length / perPage)) {
        return 1;
      }
      return prev;
    });
  }, [data.length, perPage]);
  // ✅ ALWAYS at least 1 page
  const totalPages = Math.max(1, Math.ceil(data.length / perPage));

  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * perPage;
    return data.slice(start, start + perPage);
  }, [data, currentPage, perPage]);
  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [totalPages]);
  const nextPage = () => {
    setCurrentPage((prev) => {
      if (prev >= totalPages) return prev;
      return prev + 1;
    });
  };

  const prevPage = () => {
    setCurrentPage((prev) => {
      if (prev <= 1) return prev;
      return prev - 1;
    });
  };
  const goToPage = (page) => {
    if (!page) return;
    const safePage = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(safePage);
  };

  return {
    currentPage,
    perPage,
    totalPages,
    paginatedData,
    setPerPage,
    nextPage,
    prevPage,
    goToPage,
  };
};
