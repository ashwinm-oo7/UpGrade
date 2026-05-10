import React, { useState, useMemo, useRef, useEffect } from "react";
import { useDebounce } from "./useDebounce";
import "./ColumnFilterDropdown.css";

const normalize = (val) => {
  if (val === null || val === undefined) return "";
  if (typeof val === "string") return val.toLowerCase();
  if (typeof val === "number") return val.toString();
  if (val instanceof Date) return val.toISOString().toLowerCase();
  return String(val).toLowerCase();
};

const extractSearchableText = (val) => {
  const str = normalize(val);
  if (str.includes("@")) {
    const [username] = str.split("@");
    return `${str} ${username}`;
  }
  return str;
};

const ColumnFilterDropdown = ({
  columnKey,
  data,
  selected = [],
  onChange,
  disabled = false,
  setSelected,
}) => {
  const [open, setOpen] = useState(false);

  // 🔥 TWO STATES
  const [instantSearch, setInstantSearch] = useState(""); // TOP INPUT
  const [search, setSearch] = useState(""); // DROPDOWN INPUT

  // const [selected, setSelected] = useState([]);

  const ref = useRef(null);
  const debouncedSearch = useDebounce(search, 300);

  // close dropdown
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const uniqueValues = useMemo(() => {
    const set = new Set();
    data.forEach((d) => {
      const val = typeof d === "object" ? d?.[columnKey] : d;

      if (val !== undefined && val !== null && val !== "") {
        set.add(val);
      }
    });
    return Array.from(set);
  }, [data, columnKey]);

  const filteredOptions = useMemo(() => {
    const searchText = normalize(debouncedSearch);

    return uniqueValues.filter((val) =>
      extractSearchableText(val).includes(searchText),
    );
  }, [uniqueValues, debouncedSearch]);

  if (disabled) return null;

  // 🔥 COMMON EMIT
  const emitChange = (updatedSelected, instantVal = instantSearch) => {
    onChange(columnKey, {
      search: normalize(instantVal), // ALWAYS instant search
      selected: updatedSelected,
    });
  };

  // ✅ INSTANT SEARCH (TOP INPUT)
  const handleInstantSearch = (val) => {
    setInstantSearch(val);

    emitChange(selected, val); // 🔥 immediate filter
  };

  // ✅ DROPDOWN SEARCH (debounced only for options list)
  const handleDropdownSearch = (val) => {
    setSearch(val);
  };

  const toggleSelect = (value) => {
    const v = String(value);

    const updated = selected.includes(v)
      ? selected.filter((x) => x !== v)
      : [...selected, v];

    onChange(columnKey, {
      search: instantSearch,
      selected: updated,
    });
  };
  const handleSelectAll = () => {
    const all = filteredOptions.map((v) => String(v));

    onChange(columnKey, {
      search: instantSearch,
      selected: all,
    });
  };
  const handleClearAll = () => {
    onChange(columnKey, {
      search: instantSearch,
      selected: [],
    });
  };
  return (
    <div ref={ref} className="filterWrapper">
      {/* 🔥 TOP INPUT = INSTANT */}

      <div
        className="filterHeader"
        style={{ display: "flex", alignItems: "center", gap: "6px" }}
      >
        <input
          value={instantSearch}
          onChange={(e) => handleInstantSearch(e.target.value)}
          placeholder="Search..."
          className="filterInput"
        />

        <button className="filterBtn" onClick={() => setOpen((p) => !p)}>
          ⏷
        </button>
      </div>

      {open && (
        <div className="filterDropdown">
          <div className="filterActions">
            {/* 🔽 DROPDOWN SEARCH (debounced) */}
            <input
              value={search}
              onChange={(e) => handleDropdownSearch(e.target.value)}
              placeholder="Filter options..."
              className="filterInput"
            />

            <button onClick={handleSelectAll}>All</button>
            <button onClick={handleClearAll}>Clear</button>
          </div>

          <div className="filterList">
            {filteredOptions.length === 0 ? (
              <div className="noData">No results</div>
            ) : (
              filteredOptions.map((val, i) => (
                <label key={i} className="filterItem">
                  <input
                    type="checkbox"
                    checked={selected.includes(String(val))}
                    onChange={() => toggleSelect(val)}
                  />
                  {String(val)}
                </label>
              ))
            )}
            {columnKey === "createdAt" && (
              <div className="dateRange">
                <input
                  type="date"
                  onChange={(e) =>
                    onChange(columnKey, {
                      search: instantSearch,
                      selected,
                      from: e.target.value,
                    })
                  }
                />
                <input
                  type="date"
                  onChange={(e) =>
                    onChange(columnKey, {
                      search: instantSearch,
                      selected,
                      to: e.target.value,
                    })
                  }
                />
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ColumnFilterDropdown;
