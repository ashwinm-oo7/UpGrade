import { useState, useMemo } from "react";

export const useTableFilter = (data, config) => {
  const [filters, setFilters] = useState({});

  const updateFilter = (column, value) => {
    setFilters((prev) => ({
      ...prev,
      [column]: value,
    }));
  };

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      return Object.entries(filters).every(([key, filter]) => {
        const colConfig = config[key];
        if (colConfig?.disabled) return true;

        const value = row[key];
        // if (!value) return false;

        // 🚀 SAFE STRING CONVERSION
        const normalizedValue =
          value === null || value === undefined
            ? ""
            : value.toString().toLowerCase();

        // 🔍 text search (FIXED)
        if (filter?.search && filter.search.trim() !== "") {
          if (!normalizedValue.includes(filter.search.toLowerCase())) {
            return false;
          }
        }

        // 🔽 dropdown multi-select
        if (filter?.selected?.length > 0) {
          if (!filter.selected.includes(value)) {
            return false;
          }
        }

        return true;
      });
    });
  }, [data, filters, config]);

  return { filteredData, updateFilter, filters };
};
