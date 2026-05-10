import React, { useMemo } from "react";
import "./Pagination.css";

const Pagination = ({
  currentPage,
  totalPages,
  perPage,
  setPerPage,
  nextPage,
  prevPage,
  goToPage,
}) => {
  const pages = useMemo(() => {
    const maxVisible = 5;

    if (totalPages <= maxVisible) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }

    const half = Math.floor(maxVisible / 2);

    let start = currentPage - half;
    let end = currentPage + half;

    if (start < 1) {
      start = 1;
      end = maxVisible;
    }

    if (end > totalPages) {
      end = totalPages;
      start = totalPages - maxVisible + 1;
    }

    return Array.from({ length: maxVisible }, (_, i) => start + i);
  }, [currentPage, totalPages]);

  return (
    <div className="paginationContainer">
      {/* LEFT */}
      <div className="paginationLeft">
        <span>Rows per page:</span>
        <select
          value={perPage}
          onChange={(e) => setPerPage(Number(e.target.value))}
        >
          {[1, 2, 5, 10, 20, 50, 100].map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>
      </div>

      {/* RIGHT */}
      <div className="paginationRight">
        {/* FIRST */}
        <button onClick={() => goToPage(1)} disabled={currentPage === 1}>
          ⏮
        </button>

        {/* PREV */}
        <button onClick={prevPage} disabled={currentPage === 1}>
          ◀
        </button>

        {/* 5 PAGE WINDOW */}
        {pages.map((page) => (
          <button
            key={page}
            onClick={() => goToPage(page)}
            className={page === currentPage ? "activePage" : ""}
          >
            {page}
          </button>
        ))}

        {/* NEXT */}
        <button onClick={nextPage} disabled={currentPage === totalPages}>
          ▶
        </button>

        {/* LAST */}
        <button
          onClick={() => goToPage(totalPages)}
          disabled={currentPage === totalPages}
        >
          ⏭
        </button>
      </div>
    </div>
  );
};

export default Pagination;
