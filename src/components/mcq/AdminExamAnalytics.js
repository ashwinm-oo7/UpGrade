import React, { useEffect, useState } from "react";
import api from "../../auth/axiosInstance";
import { useNavigate } from "react-router-dom";
import "./AdminExamAnalytics.css";
import { useAuth } from "../../auth/AuthContext";
// import { useTableFilter } from "../../reusable/useTableFilter";
import ColumnFilterDropdown from "../../reusable/ColumnFilterDropdown";
// import { usePagination } from "../../reusable/usePagination";
import Pagination from "../../reusable/Pagination";
export default function AdminExamAnalytics() {
  const [domains, setDomains] = useState([]);
  const [levels, setLevels] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const isAdmin = user?.role === "admin";

  const BASE_URL = isAdmin ? "/api/admin/exams" : "/api/user/exams";
  const examPath = isAdmin ? "/admin/exam" : "/user/exam";

  const [domain, setDomain] = useState("");
  const [level, setLevel] = useState("");
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(20);
  const [totalPages, setTotalPages] = useState(1);
  const filtersRef = React.useRef({});
  const [filterMeta, setFilterMeta] = useState(null);
  const [filters, setFilters] = useState({});
  const [sortConfig, setSortConfig] = useState({
    sortBy: "createdAt",
    order: "desc",
  });
  // const [filters, setFilters] = useState({
  //   userName: { selected: [], search: "" },
  //   email: { selected: [], search: "" },
  //   score: { selected: [], search: "" },
  //   createdAt: { selected: [], search: "" },
  // });
  const buildQueryFilters = (filters) => {
    const query = {};

    Object.keys(filters).forEach((key) => {
      const f = filters[key];

      if (!f) return;

      if (f.search || (f.selected && f.selected.length > 0) || f.from || f.to) {
        query[key] = JSON.stringify(f);
      }
    });

    return query;
  };
  useEffect(() => {
    if (!domain || !level) return;

    const init = async () => {
      try {
        setLoading(true);

        // 1. reset filters
        filtersRef.current = {};

        // 2. load meta FIRST (important)
        if (isAdmin) {
          const metaRes = await api.get(`${BASE_URL}/attempts/meta`, {
            params: { domain, level },
          });

          setFilterMeta(metaRes.data);
        }

        // 3. then load data
        const res = await api.get(`${BASE_URL}/attempts`, {
          params: {
            domain,
            level,
            page: 1,
            limit: perPage,
            sortBy: sortConfig.sortBy,
            order: sortConfig.order,
          },
        });

        setAttempts(res.data.data);
        setTotalPages(Math.ceil(res.data.total / perPage));
        setCurrentPage(1);
      } catch (err) {
        console.error(err);
        setFilterMeta({});
      } finally {
        setLoading(false);
      }
    };

    init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, level, perPage, isAdmin]);

  useEffect(() => {
    if (!domain || !level) return;

    const fetchMeta = async () => {
      try {
        const res = await api.get(`${BASE_URL}/attempts/meta`, {
          params: { domain, level },
        });

        setFilterMeta(res.data);
      } catch (err) {
        console.error("Meta fetch failed:", err);
        setFilterMeta({});
      }
    };
    if (isAdmin) {
      fetchMeta();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, level, BASE_URL]);
  useEffect(() => {
    loadDomains();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // useEffect(() => {
  //   if (domain && level) {
  //     loadAttempts();
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [domain, level]);
  const loadDomains = async () => {
    try {
      setLoading(true);

      const res = await api.get(`${BASE_URL}/domains`);
      setDomains(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadLevels = async (d) => {
    try {
      setLoading(true);

      const res = await api.get(`${BASE_URL}/levels/${d}`);

      setLevels(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadAttempts = async (page = 1, limit = perPage, extraFilters = {}) => {
    try {
      setLoading(true);

      const finalFilters = buildQueryFilters({
        ...filtersRef.current,
        ...extraFilters,
      });

      const res = await api.get(`${BASE_URL}/attempts`, {
        params: {
          domain,
          level,
          page,
          limit,
          sortBy: sortConfig.sortBy,
          order: sortConfig.order,
          ...finalFilters, // ✅ CLEAN FILTERS
        },
      });

      setAttempts(res.data.data);
      setTotalPages(Math.ceil(res.data.total / limit));
      setCurrentPage(page);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (domain && level) {
      loadAttempts(1, perPage);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [domain, level, perPage]);
  const columnConfig = {
    userName: { label: "User" },
    email: { label: "Email" },
    score: { label: "Score", disabled: false },
    createdAt: { label: "Date" },

    // 🚫 Example disable
    // score: { label: "Score", disabled: true }
  };
  const handleFilterChange = (column, value) => {
    setFilters((prev) => {
      const updated = {
        ...prev,
        [column]: {
          search: value.search || "",
          selected: value.selected || [],
          from: value.from || prev?.[column]?.from || "",
          to: value.to || prev?.[column]?.to || "",
        },
      };

      filtersRef.current = updated;

      loadAttempts(1, perPage, updated); // backend hit
      return updated;
    });
  };
  const formattedAttempts = attempts.map((a) => ({
    id: a._id,
    userName: a.user?.name || "",
    email: a.user?.email || "",
    score: a.score,
    createdAt: new Date(a.createdAt).toLocaleString(),
  }));
  // const { filteredData, updateFilter } = useTableFilter(
  //   formattedAttempts,
  //   columnConfig,
  // );
  // const {
  //   paginatedData,
  //   currentPage,
  //   totalPages,
  //   perPage,
  //   setPerPage,
  //   nextPage,
  //   prevPage,
  //   goToPage, // 🔥 ADD THIS
  // } = usePagination({
  //   data: filteredData,
  // });
  const nextPage = () => {
    if (currentPage < totalPages) {
      loadAttempts(currentPage + 1);
    }
  };

  const prevPage = () => {
    if (currentPage > 1) {
      loadAttempts(currentPage - 1);
    }
  };

  const goToPage = (page) => {
    loadAttempts(page);
  };
  return (
    <div className="AdminExamAnalytics-container">
      <h2 className="AdminExamAnalytics-title">
        Exam Attempts {isAdmin ? "All User" : user.name}
      </h2>
      <div className="AdminExamAnalytics-filters">
        <select
          value={domain}
          onChange={(e) => {
            setDomain(e.target.value);
            loadLevels(e.target.value);
          }}
        >
          <option value="">Select Domain</option>

          {domains.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
        <select value={level} onChange={(e) => setLevel(e.target.value)}>
          <option value="">Select Level</option>

          {levels.map((l) => (
            <option key={l} value={l}>
              Level {l}
            </option>
          ))}
        </select>
        <button
          className="AdminExamAnalytics-btn"
          onClick={loadAttempts}
          disabled={loading || !domain || !level}
        >
          {loading ? "Loading..." : "Load Attempts"}
        </button>{" "}
      </div>
      <div className="AdminExamAnalytics-tableWrapper">
        <table className="AdminExamAnalytics-table">
          <thead>
            <tr>
              {Object.keys(columnConfig).map((key) => (
                <th
                  onClick={() => {
                    setSortConfig((prev) => ({
                      sortBy: key,
                      order: prev.order === "asc" ? "desc" : "asc",
                    }));
                    loadAttempts(1);
                  }}
                >
                  {columnConfig[key].label}
                </th>
              ))}
              <th>Action</th>
            </tr>
            {/* 🔍 Search Row */}
            {isAdmin && (
              <tr>
                {Object.keys(columnConfig).map((key) => (
                  <th key={key}>
                    <ColumnFilterDropdown
                      columnKey={key}
                      data={
                        Array.isArray(filterMeta?.[key]) ? filterMeta[key] : []
                      }
                      selected={filters?.[key]?.selected || []}
                      search={filters?.[key]?.search || ""}
                      onChange={handleFilterChange}
                      disabled={columnConfig[key].disabled}
                    />
                  </th>
                ))}
                <th></th>
              </tr>
            )}
          </thead>
          <tbody>
            {formattedAttempts.map((a, i) => (
              <tr key={a.id}>
                <td data-label="User">{a?.userName}</td>
                <td data-label="Email">{a?.email}</td>
                <td data-label="Score">{a?.score}</td>
                <td data-label="Date">{a?.createdAt}</td>

                <td data-label="Action">
                  <button
                    className="AdminExamAnalytics-viewBtn"
                    onClick={() =>
                      navigate(`${examPath}/${a.id}`, {
                        state: { domain, level },
                      })
                    }
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {formattedAttempts.length === 0 && !loading && (
          <div className="AdminExamAnalytics-empty">No attempts found</div>
        )}
        {formattedAttempts && formattedAttempts.length > 0 && (
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            perPage={perPage}
            setPerPage={(n) => {
              setPerPage(n);
              loadAttempts(1, n);
            }}
            nextPage={nextPage}
            prevPage={prevPage}
            goToPage={goToPage} // 🔥 ADD THIS
          />
        )}
      </div>
    </div>
  );
}
