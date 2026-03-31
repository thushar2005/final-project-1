import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
const API_BASE = "https://76pd12y747.execute-api.ap-south-1.amazonaws.com";

const TODAY = new Date().toISOString().split("T")[0];

const STATUS_STYLE = {
  pending:     { bg: "#FEF3C7", text: "#92400E", dot: "#F59E0B", label: "Pending" },
  in_progress: { bg: "#DBEAFE", text: "#1E40AF", dot: "#3B82F6", label: "In Progress" },
  resolved:    { bg: "#D1FAE5", text: "#065F46", dot: "#10B981", label: "Resolved" },
};

// ── Reusable Components ───────────────────────────────────────

function StatusBadge({ status }) {
  const s = STATUS_STYLE[status] || STATUS_STYLE.pending;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      background: s.bg, color: s.text,
      padding: "3px 10px", borderRadius: 20,
      fontSize: 11, fontWeight: 700, letterSpacing: 0.5,
    }}>
      <span style={{ width: 6, height: 6, borderRadius: "50%", background: s.dot }} />
      {s.label.toUpperCase()}
    </span>
  );
}

function StatCard({ label, value, color }) {
  return (
    <div style={{
      flex: 1, minWidth: 130,
      background: "#fff",
      border: "1px solid #e2e8f0",
      borderTop: `4px solid ${color}`,
      borderRadius: 8, padding: "16px 20px",
      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
    }}>
      <div style={{ fontSize: 24, fontWeight: 800, color: "#1e293b", lineHeight: 1 }}>{value}</div>
      <div style={{ fontSize: 12, fontWeight: 600, color: "#64748b", marginTop: 4 }}>{label}</div>
    </div>
  );
}

function TabBar({ options, value, onChange, activeColor = "#1e293b" }) {
  return (
    <div style={{
      display: "flex", gap: 4, flexWrap: "wrap",
      background: "#f1f5f9", borderRadius: 8, padding: 4,
    }}>
      {options.map(opt => (
        <button key={opt.value} onClick={() => onChange(opt.value)} style={{
          padding: "7px 14px", borderRadius: 6, border: "none",
          cursor: "pointer", fontSize: 13, fontWeight: 600,
          whiteSpace: "nowrap",
          background: value === opt.value ? activeColor : "transparent",
          color:      value === opt.value ? "#fff" : "#64748b",
        }}>
          {opt.label}
        </button>
      ))}
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────
export default function IncidentsFilterView() {
  const navigate = useNavigate();
  const [incidents, setIncidents]         = useState([]);
  const [stats, setStats]                 = useState({ total: 0, pending: 0, in_progress: 0, resolved: 0 });
  const [filterOptions, setFilterOptions] = useState({ categories: [], departments: [] });
  const [loading, setLoading]             = useState(false);
  const [error, setError]                 = useState(null);
  const [expandedRow, setExpandedRow]     = useState(null);

  const [filters, setFilters] = useState({
    status:     "all",
    category:   "all",
    department: "all",
    dateFrom:   "",
    dateTo:     "",
    sortBy:     "recent",
    limit:      "50",
  });

  const fetchIncidents = useCallback(async (f) => {
    setLoading(true);
    setError(null);
    try {
      const qs = new URLSearchParams(
        Object.fromEntries(Object.entries(f).filter(([, v]) => v !== "all" && v !== ""))
      ).toString();
      const res  = await fetch(`${API_BASE}/api/incidents/filter${qs ? "?" + qs : ""}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      setIncidents(data.incidents || []);
      setStats(data.stats || {});
      if (data.filter_options) setFilterOptions(data.filter_options);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchIncidents(filters); }, []);

  const applyFilter = (key, value) => {
    const next = { ...filters, [key]: value };
    setFilters(next);
    fetchIncidents(next);
  };

  const applyPreset = (preset) => {
    const today = new Date();
    let dateFrom = "";
    let dateTo   = TODAY;

    if (preset === "today") {
      dateFrom = TODAY;
    } else if (preset === "week") {
      const d = new Date(today);
      d.setDate(d.getDate() - 7);
      dateFrom = d.toISOString().split("T")[0];
    } else if (preset === "month") {
      const d = new Date(today);
      d.setMonth(d.getMonth() - 1);
      dateFrom = d.toISOString().split("T")[0];
    } else {
      dateFrom = "";
      dateTo   = "";
    }

    const next = { ...filters, dateFrom, dateTo };
    setFilters(next);
    fetchIncidents(next);
  };

  const resetAll = () => {
    const def = {
      status: "all", category: "all", department: "all",
      dateFrom: "", dateTo: "", sortBy: "recent", limit: "50",
    };
    setFilters(def);
    fetchIncidents(def);
  };

  const activeFilterCount = [
    filters.status !== "all",
    filters.category !== "all",
    filters.department !== "all",
    filters.dateFrom !== "",
    filters.dateTo !== "",
  ].filter(Boolean).length;

  const dateRangeLabel = filters.dateFrom || filters.dateTo
    ? `${filters.dateFrom || "..."} to ${filters.dateTo || "..."}`
    : null;

  return (
    <div style={{ minHeight: "100vh", background: "#f1f5f9", fontFamily: "'Segoe UI', sans-serif" }}>

      {/* Header */}
      <div style={{
        background: "#1e293b",
        padding: "16px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        flexWrap: "wrap", gap: 12,
      }}>
        <div>
          <div style={{ fontSize: 10, letterSpacing: 2, color: "#94a3b8", fontWeight: 700, marginBottom: 4 }}>
            MANGALURU CITY PORTAL · ADMIN DASHBOARD
          </div>
          <h1 style={{ margin: 0, fontSize: 20, fontWeight: 700, color: "#fff" }}>
            Complaints & Incidents
          </h1>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {activeFilterCount > 0 && (
            <button onClick={resetAll} style={{
              background: "transparent",
              border: "1.5px solid rgba(255,255,255,0.3)",
              color: "#fff", borderRadius: 8, padding: "7px 14px",
              cursor: "pointer", fontSize: 12, fontWeight: 600,
            }}>
              Clear {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""}
            </button>
          )}
          <button onClick={() => fetchIncidents(filters)} style={{
            background: "#3b82f6", border: "none", color: "#fff",
            borderRadius: 8, padding: "7px 16px",
            cursor: "pointer", fontSize: 12, fontWeight: 700,
          }}>
            Refresh
          </button>
        </div>
      </div>
      <div className="sr-topbar">
        <button className="sr-back-btn" onClick={() => navigate("/super-admin")}>
          ← Back to Dashboard
          </button>
          </div>
      <div style={{ padding: "24px 32px", maxWidth: 1400, margin: "0 auto" }}>

        {/* Stat Cards */}
        <div style={{ display: "flex", gap: 16, marginBottom: 24, flexWrap: "wrap" }}>
          <StatCard label="Total"       value={stats.total || 0}       color="#3b82f6" />
          <StatCard label="Pending"     value={stats.pending || 0}     color="#f59e0b" />
          <StatCard label="In Progress" value={stats.in_progress || 0} color="#6366f1" />
          <StatCard label="Resolved"    value={stats.resolved || 0}    color="#10b981" />
        </div>

        {/* Filter Panel */}
        <div style={{
          background: "#fff", borderRadius: 10, padding: "20px 24px",
          marginBottom: 20, border: "1px solid #e2e8f0",
          display: "flex", flexDirection: "column", gap: 16,
        }}>

          {/* Status */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={filterLabelStyle}>STATUS</span>
            <TabBar
              value={filters.status}
              onChange={v => applyFilter("status", v)}
              activeColor="#1e293b"
              options={[
                { value: "all",         label: "All" },
                { value: "pending",     label: "Pending" },
                { value: "in_progress", label: "In Progress" },
                { value: "resolved",    label: "Resolved" },
              ]}
            />
          </div>

          {/* Category */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span style={filterLabelStyle}>CATEGORY</span>
            <TabBar
              value={filters.category}
              onChange={v => applyFilter("category", v)}
              activeColor="#3b82f6"
              options={[
                { value: "all", label: "All" },
                ...filterOptions.categories.map(c => ({ value: c, label: c }))
              ]}
            />
          </div>

          {/* Department + Sort + Limit */}
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
            <span style={filterLabelStyle}>DEPARTMENT</span>
            <select value={filters.department} onChange={e => applyFilter("department", e.target.value)}
              style={selectStyle}>
              <option value="all">All Departments</option>
              {filterOptions.departments.map(d => <option key={d} value={d}>{d}</option>)}
            </select>

            <div style={{ flex: 1 }} />

            <select value={filters.sortBy} onChange={e => applyFilter("sortBy", e.target.value)}
              style={selectStyle}>
              <option value="recent">Most Recent</option>
              <option value="oldest">Oldest First</option>
              <option value="most_complaints">Most Complaints</option>
            </select>

            <select value={filters.limit} onChange={e => applyFilter("limit", e.target.value)}
              style={selectStyle}>
              <option value="10">Show 10</option>
              <option value="25">Show 25</option>
              <option value="50">Show 50</option>
              <option value="100">Show 100</option>
              <option value="all">Show All</option>
            </select>
          </div>

          {/* Date Range */}
          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            flexWrap: "wrap", paddingTop: 12,
            borderTop: "1px solid #f1f5f9",
          }}>
            <span style={filterLabelStyle}>DATE RANGE</span>

            <div style={{ display: "flex", gap: 6 }}>
              {[
                { key: "today", label: "Today" },
                { key: "week",  label: "Last 7 Days" },
                { key: "month", label: "Last Month" },
                { key: "all",   label: "All Time" },
              ].map(p => (
                <button key={p.key} onClick={() => applyPreset(p.key)} style={{
                  padding: "6px 12px", borderRadius: 6,
                  border: "1px solid #e2e8f0",
                  background: "#f8fafc", color: "#475569",
                  cursor: "pointer", fontSize: 12, fontWeight: 600,
                }}>
                  {p.label}
                </button>
              ))}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <input
                type="date"
                value={filters.dateFrom}
                max={filters.dateTo || TODAY}
                onChange={e => applyFilter("dateFrom", e.target.value)}
                style={dateInputStyle}
              />
              <span style={{ color: "#94a3b8", fontWeight: 700 }}>--</span>
              <input
                type="date"
                value={filters.dateTo}
                min={filters.dateFrom || ""}
                max={TODAY}
                onChange={e => applyFilter("dateTo", e.target.value)}
                style={dateInputStyle}
              />

              {(filters.dateFrom || filters.dateTo) && (
                <button onClick={() => {
                  const next = { ...filters, dateFrom: "", dateTo: "" };
                  setFilters(next);
                  fetchIncidents(next);
                }} style={{
                  background: "#fee2e2", border: "none", color: "#dc2626",
                  borderRadius: 6, padding: "6px 10px",
                  cursor: "pointer", fontSize: 12, fontWeight: 700,
                }}>
                  Clear
                </button>
              )}
            </div>

            {dateRangeLabel && (
              <span style={{
                background: "#eff6ff", color: "#1d4ed8",
                borderRadius: 6, padding: "4px 12px",
                fontSize: 12, fontWeight: 600,
              }}>
                {dateRangeLabel}
              </span>
            )}
          </div>
        </div>

        {/* Results Count */}
        <div style={{ marginBottom: 12, fontSize: 13, color: "#64748b", fontWeight: 500 }}>
          {loading
            ? "Fetching incidents..."
            : `Showing ${incidents.length} result${incidents.length !== 1 ? "s" : ""}`
          }
          {activeFilterCount > 0 && (
            <span style={{ color: "#3b82f6", marginLeft: 8, fontWeight: 700 }}>
              · {activeFilterCount} filter{activeFilterCount > 1 ? "s" : ""} active
            </span>
          )}
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background: "#fee2e2", border: "1px solid #fca5a5",
            borderRadius: 8, padding: "14px 20px", color: "#991b1b",
            marginBottom: 16, fontWeight: 600, fontSize: 13,
          }}>
            Error: {error}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {[1,2,3,4,5].map(i => (
              <div key={i} style={{
                height: 52, borderRadius: 8,
                background: "#e2e8f0",
              }} />
            ))}
          </div>
        )}

        {/* Table */}
        {!loading && incidents.length > 0 && (
          <div style={{
            background: "#fff", borderRadius: 10, overflow: "hidden",
            border: "1px solid #e2e8f0",
          }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr>
                  {["#", "Category", "Description", "Location", "Reported By", "Department", "Status", "Date Filed"].map(h => (
                    <th key={h} style={{
                      padding: "10px 14px", textAlign: "left",
                      fontSize: 11, fontWeight: 700,
                      background: "#1e293b", color: "#fff",
                      whiteSpace: "nowrap",
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {incidents.map((inc, idx) => {
                  const isExpanded = expandedRow === inc.id;
                  return (
                    <tr key={inc.id}
                      onClick={() => setExpandedRow(isExpanded ? null : inc.id)}
                      style={{
                        borderBottom: "1px solid #f1f5f9",
                        background: isExpanded ? "#eff6ff" : idx % 2 === 0 ? "#fff" : "#f8fafc",
                        cursor: "pointer",
                      }}
                    >
                      <td style={tdStyle}>
                        <span style={{ color: "#cbd5e1", fontSize: 11 }}>{idx + 1}</span>
                      </td>
                      <td style={tdStyle}>
                        <span style={{ fontWeight: 600, color: "#1e293b" }}>{inc.category}</span>
                      </td>
                      <td style={{ ...tdStyle, maxWidth: 240 }}>
                        <span style={{
                          fontSize: 13, color: "#475569",
                          display: "block",
                          whiteSpace: isExpanded ? "normal" : "nowrap",
                          overflow: "hidden",
                          textOverflow: isExpanded ? "clip" : "ellipsis",
                        }}>
                          {inc.description}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <span style={{
                          background: "#f1f5f9", borderRadius: 6,
                          padding: "2px 8px", fontSize: 12, color: "#334155",
                        }}>
                          {inc.address}
                        </span>
                      </td>
                      <td style={tdStyle}>
                        <div style={{ fontWeight: 600, fontSize: 13, color: "#1e293b" }}>{inc.user_name}</div>
                        <div style={{ fontSize: 11, color: "#94a3b8" }}>{inc.user_phone}</div>
                      </td>
                      <td style={tdStyle}>
                        <span style={{ fontSize: 12, color: "#64748b" }}>{inc.department}</span>
                      </td>
                      <td style={tdStyle}>
                        <StatusBadge status={inc.status} />
                      </td>
                      <td style={tdStyle}>
                        <span style={{ fontSize: 11, color: "#94a3b8" }}>
                          {inc.created_at
                            ? new Date(inc.created_at).toLocaleDateString("en-IN", {
                                day: "2-digit", month: "short", year: "numeric"
                              })
                            : "--"}
                        </span>
                        <div style={{ fontSize: 10, color: "#cbd5e1" }}>
                          {inc.created_at
                            ? new Date(inc.created_at).toLocaleTimeString("en-IN", {
                                hour: "2-digit", minute: "2-digit"
                              })
                            : ""}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Empty State */}
        {!loading && !error && incidents.length === 0 && (
          <div style={{
            background: "#fff", borderRadius: 10,
            padding: "60px 40px", textAlign: "center",
            border: "1px solid #e2e8f0",
          }}>
            <div style={{ fontSize: 18, fontWeight: 700, color: "#1e293b", marginBottom: 8 }}>
              No incidents found
            </div>
            <div style={{ color: "#94a3b8", fontSize: 14 }}>
              Try adjusting your filters or clearing the date range.
            </div>
            <button onClick={resetAll} style={{
              marginTop: 20, background: "#3b82f6", color: "#fff",
              border: "none", borderRadius: 8, padding: "10px 24px",
              cursor: "pointer", fontWeight: 700, fontSize: 13,
            }}>
              Clear All Filters
            </button>
          </div>
        )}

      </div>
    </div>
  );
}

// Shared Styles
const filterLabelStyle = {
  fontSize: 11, fontWeight: 700,
  color: "#94a3b8", letterSpacing: 1,
  minWidth: 80,
};

const selectStyle = {
  padding: "7px 12px", borderRadius: 6,
  border: "1px solid #e2e8f0",
  background: "#f8fafc", color: "#334155",
  fontSize: 13, fontWeight: 600, cursor: "pointer",
};

const dateInputStyle = {
  padding: "7px 12px",
  border: "1px solid #e2e8f0",
  borderRadius: 6, background: "#f8fafc",
  fontSize: 13, color: "#334155",
  cursor: "pointer",
};

const tdStyle = {
  padding: "12px 14px",
  verticalAlign: "middle",
};