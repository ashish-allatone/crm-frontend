
import React, { useEffect, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import { FaClipboardList } from "react-icons/fa";
import { getAuditLogs } from "../../services/auditService";
import "../../styles/allPatients.css";

const AuditLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);

  const [search, setSearch] = useState("");
  const [entries, setEntries] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [totalElements, setTotalElements] = useState(0);

  const [username, setUsername] = useState("");
  const [moduleName, setModuleName] = useState("");
  const [action, setAction] = useState("");
  const [status, setStatus] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");

  const [appliedFilters, setAppliedFilters] = useState({
    username: "",
    moduleName: "",
    action: "",
    status: "",
    fromDate: "",
    toDate: "",
  });

  const [sortColumn, setSortColumn] = useState("");
  const [sortDirection, setSortDirection] = useState("asc");

  // Load audit logs
  const loadAuditLogs = async () => {
    try {
      setLoading(true);

      const response = await getAuditLogs({
        page: currentPage - 1,
        size: entries,
        username: appliedFilters.username,
        moduleName: appliedFilters.moduleName,
        action: appliedFilters.action,
        status: appliedFilters.status,
        fromDate: appliedFilters.fromDate,
        toDate: appliedFilters.toDate,
      });

      setLogs(response.data.content || []);
      setTotalPages(response.data.totalPages || 0);
      setTotalElements(response.data.totalElements || 0);
    } catch (error) {
      console.error("Failed to load audit logs:", error);

      setLogs([]);
      setTotalPages(0);
      setTotalElements(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAuditLogs();
  }, [currentPage, entries, appliedFilters]);

  // Apply filters
  const applyFilters = () => {
    setAppliedFilters({
      username: username.trim(),
      moduleName,
      action,
      status,
      fromDate,
      toDate,
    });

    setCurrentPage(1);
  };

  // Reset filters
  const resetFilters = () => {
    setUsername("");
    setModuleName("");
    setAction("");
    setStatus("");
    setFromDate("");
    setToDate("");

    setAppliedFilters({
      username: "",
      moduleName: "",
      action: "",
      status: "",
      fromDate: "",
      toDate: "",
    });

    setSearch("");
    setCurrentPage(1);
  };

  // Table columns
  const columns = [
    ["createdAt", "Date & Time"],
    ["username", "Username"],
    ["roleName", "Role"],
    ["organizationId", "Organization ID"],
    ["moduleName", "Module"],
    ["action", "Action"],
    ["entityType", "Entity Type"],
    ["entityId", "Entity ID"],
    ["description", "Description"],
    ["ipAddress", "IP Address"],
    ["status", "Status"],
    ["userAgent", "User Agent"],
  ];

  // Search and sorting
  const displayedLogs = useMemo(() => {
    let result = [...logs];

    if (search.trim()) {
      const term = search.toLowerCase();

      result = result.filter((log) =>
        [
          log.username,
          log.roleName,
          log.moduleName,
          log.action,
          log.description,
          log.entityType,
          log.entityId,
          log.ipAddress,
          log.status,
          log.userAgent,
        ].some((value) =>
          String(value ?? "").toLowerCase().includes(term)
        )
      );
    }

    if (sortColumn) {
      result.sort((a, b) => {
        const first = a[sortColumn] ?? "";
        const second = b[sortColumn] ?? "";

        const comparison = String(first).localeCompare(
          String(second),
          undefined,
          {
            numeric: true,
            sensitivity: "base",
          }
        );

        return sortDirection === "asc"
          ? comparison
          : -comparison;
      });
    }

    return result;
  }, [logs, search, sortColumn, sortDirection]);

  // Column sorting
  const handleSort = (column) => {
    if (sortColumn === column) {
      setSortDirection((prev) =>
        prev === "asc" ? "desc" : "asc"
      );
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const getArrow = (column) => {
    if (sortColumn !== column) return "↕";

    return sortDirection === "asc" ? "↑" : "↓";
  };

  // Date formatting
  const formatDate = (value) => {
    if (!value) return "-";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return value;

    return date.toLocaleString("en-GB");
  };

  // Export Excel
  const exportToExcel = () => {
    const exportData = displayedLogs.map((log) => ({
      "Date & Time": formatDate(log.createdAt),
      Username: log.username,
      Role: log.roleName,
      "Organization ID": log.organizationId,
      Module: log.moduleName,
      Action: log.action,
      "Entity Type": log.entityType,
      "Entity ID": log.entityId,
      Description: log.description,
      "IP Address": log.ipAddress,
      Status: log.status,
      "User Agent": log.userAgent,
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();

    XLSX.utils.book_append_sheet(workbook, worksheet, "Audit Logs");

    XLSX.writeFile(workbook, "Audit_Logs.xlsx");
  };

  // Pagination
  const getPageNumbers = () => {
    const pages = [];

    const start = Math.max(1, currentPage - 2);
    const end = Math.min(totalPages, currentPage + 2);

    for (let page = start; page <= end; page++) {
      pages.push(page);
    }

    return pages;
  };

  return (
    <div className="container-fluid patients-report-page audit-logs-page">

      <style>{`

        /* =====================================
           AUDIT LOG PAGE
        ===================================== */

        .audit-logs-page {
          --pr-navy: #0e3d66;
          --pr-text: #18243a;
          --pr-muted: #718096;
          --pr-border: #e4eaf1;

          padding: 18px 18px 28px;
          color: var(--pr-text);
          font-family: Inter, -apple-system, BlinkMacSystemFont,
            "Segoe UI", sans-serif;
        }

        /* Main Card */

        .audit-logs-page .pr-card {
          overflow: hidden;
          border: 1px solid var(--pr-border);
          border-radius: 14px;
          background: #fff;
          box-shadow: 0 5px 20px rgba(20,43,70,.06);
        }

        /* Header */

        .audit-logs-page .pr-header {
          display: flex;
          align-items: center;
          gap: 13px;
          min-height: 76px;
          padding: 16px 24px;
          color: #fff;
          background: linear-gradient(
            120deg,
            #0e3d66 0%,
            #0a2d4a 60%,
            #061d30 100%
          );
        }

        .audit-logs-page .pr-header-icon {
          display: grid;
          width: 42px;
          height: 42px;
          flex: 0 0 42px;
          place-items: center;
          border-radius: 11px;
          background: rgba(255,255,255,.13);
        }

        .audit-logs-page .pr-header-icon svg {
          width: 22px;
          height: 22px;
        }

        .audit-logs-page .pr-title {
          margin: 0;
          font-size: 19px;
          font-weight: 700;
          line-height: 1.3;
        }

        .audit-logs-page .pr-subtitle {
          margin: 3px 0 0;
          color: #c7d8e8;
          font-size: 12px;
        }

        /* Body */

        .audit-logs-page .pr-body {
          padding: 21px 23px;
        }

        /* Filter Panel */

        .audit-logs-page .pr-filter-panel {
          margin-bottom: 19px;
          padding: 17px;
          border: 1px solid #e7edf3;
          border-radius: 11px;
          background: #fbfcfe;
        }

        .audit-logs-page .pr-section-title {
          margin: 0 0 14px;
          color: #293c52;
          font-size: 13px;
          font-weight: 750;
        }

        .audit-logs-page .pr-field {
          margin-bottom: 12px;
        }

        .audit-logs-page .pr-field label {
          display: block;
          margin-bottom: 6px;
          color: #4b5b70;
          font-size: 12px;
          font-weight: 650;
        }

        .audit-logs-page .pr-control {
          width: 100%;
          min-height: 40px;
          padding: 8px 10px;
          border: 1px solid #dce4ed;
          border-radius: 8px;
          outline: none;
          background: #fff;
          color: #26374b;
          font-size: 12.5px;
          box-shadow: none;
        }

        .audit-logs-page .pr-control:focus,
        .audit-logs-page .pr-search:focus {
          border-color: #6b9abd;
          box-shadow: 0 0 0 3px rgba(14,61,102,.09);
        }

        .audit-logs-page .pr-filter-panel .row {
          row-gap: 8px;
        }

        .audit-logs-page .pr-filter-actions {
          display: flex;
          gap: 8px;
          align-items: flex-end;
        }

        /* Buttons */

        .audit-logs-page .pr-btn {
          min-height: 38px;
          padding: 8px 14px;
          border: 0;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          transition: .18s ease;
          white-space: nowrap;
        }

        .audit-logs-page .pr-btn:disabled {
          opacity: .55;
          cursor: not-allowed;
        }

        .audit-logs-page .pr-btn-primary {
          color: #fff;
          background: #0e3d66;
        }

        .audit-logs-page .pr-btn-primary:hover {
          background: #092d4b;
        }

        .audit-logs-page .pr-btn-reset {
          color: #fff;
          background: #a94450;
        }

        .audit-logs-page .pr-btn-reset:hover {
          background: #8d3440;
        }

        .audit-logs-page .pr-btn-excel {
          color: #fff;
          background: #247a58;
        }

        .audit-logs-page .pr-btn-excel:hover {
          background: #1c6347;
        }

        /* Toolbar */

        .audit-logs-page .pr-toolbar {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 13px;
          margin-bottom: 14px;
        }

        .audit-logs-page .pr-entries,
        .audit-logs-page .pr-search-wrap {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #526176;
          font-size: 12px;
          font-weight: 550;
        }

        .audit-logs-page .pr-entries select,
        .audit-logs-page .pr-search {
          min-height: 38px;
          border: 1px solid #dce4ed;
          border-radius: 8px;
          outline: none;
          background: #fff;
          color: #26374b;
          font-size: 12.5px;
          box-shadow: none;
        }

        .audit-logs-page .pr-entries select {
          min-width: 70px;
          padding: 6px 24px 6px 9px;
        }

        .audit-logs-page .pr-search {
          width: 220px;
          padding: 8px 10px;
        }

        .audit-logs-page .pr-toolbar-actions {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        /* Table */

        .audit-logs-page .pr-table-wrap {
          width: 100%;
          max-height: 700px;
          overflow: auto;
          border: 1px solid var(--pr-border);
          border-radius: 10px;
        }

        .audit-logs-page .pr-table {
          width: 100%;
          min-width: 1900px;
          margin: 0;
          border-collapse: separate;
          border-spacing: 0;
          font-size: 12px;
        }

        .audit-logs-page .pr-table thead th {
          position: sticky;
          top: 0;
          z-index: 2;
          padding: 12px 11px;
          border: 0;
          border-bottom: 1px solid #dfe7ef;
          background: #f3f6fa;
          color: #526176;
          font-size: 10px;
          font-weight: 750;
          letter-spacing: .4px;
          text-transform: uppercase;
          white-space: nowrap;
        }

        .audit-logs-page .pr-table thead th.sortable {
          cursor: pointer;
          user-select: none;
        }

        .audit-logs-page .pr-table thead th.sortable:hover {
          color: var(--pr-navy);
        }

        .audit-logs-page .pr-table tbody td {
          padding: 11px;
          border: 0;
          border-bottom: 1px solid #edf1f5;
          color: #344256;
          vertical-align: middle;
          white-space: nowrap;
          max-width: 320px;
        }

        .audit-logs-page .pr-table tbody tr:last-child td {
          border-bottom: 0;
        }

        .audit-logs-page .pr-table tbody tr:hover {
          background: #f9fbfd;
        }

        /* Description */

        .audit-logs-page .audit-description {
          white-space: normal !important;
          min-width: 220px;
          max-width: 320px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        /* User Agent */

        .audit-logs-page .audit-user-agent {
          white-space: normal !important;
          min-width: 250px;
          max-width: 350px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        /* Status */

        .audit-logs-page .pr-status {
          display: inline-flex;
          align-items: center;
          max-width: 190px;
          padding: 5px 8px;
          border-radius: 20px;
          background: #edf3f8;
          color: #35536d;
          font-size: 10.5px;
          font-weight: 700;
          white-space: normal;
        }

        .audit-logs-page .audit-success {
          color: #24734d;
          background: #e8f5ee;
        }

        .audit-logs-page .audit-failed {
          color: #ad3945;
          background: #fff0f0;
        }

        /* Empty State */

        .audit-logs-page .pr-empty {
          padding: 35px 12px !important;
          color: #8995a4 !important;
          text-align: center;
        }

        /* Pagination */

        .audit-logs-page .pr-pagination {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 16px;
          color: #718096;
          font-size: 12px;
        }

        .audit-logs-page .pr-pagination .pagination {
          gap: 4px;
        }

        .audit-logs-page .pr-pagination .page-link {
          min-width: 32px;
          border: 1px solid #e0e7ef;
          border-radius: 7px !important;
          color: #36516a;
          background: #fff;
          font-size: 12px;
          text-align: center;
          box-shadow: none;
        }

        .audit-logs-page .pr-pagination .page-item.active .page-link {
          border-color: var(--pr-navy);
          color: #fff;
          background: var(--pr-navy);
        }

        .audit-logs-page .pr-pagination .page-item.disabled .page-link {
          color: #aab4c0;
        }

        /* Responsive */

        @media (max-width: 767px) {

          .audit-logs-page {
            padding: 12px 8px 22px;
          }

          .audit-logs-page .pr-body {
            padding: 14px 12px;
          }

          .audit-logs-page .pr-header {
            padding: 15px;
          }

          .audit-logs-page .pr-toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .audit-logs-page .pr-toolbar-actions,
          .audit-logs-page .pr-search-wrap {
            width: 100%;
          }

          .audit-logs-page .pr-search {
            flex: 1;
            width: 100%;
          }

          .audit-logs-page .pr-filter-actions {
            padding-top: 3px;
          }

          .audit-logs-page .pr-pagination {
            align-items: flex-start;
            flex-direction: column;
          }
        }

      `}</style>

      {/* Main Card */}

      <div className="pr-card">

        {/* Header */}

        <div className="pr-header">

          <div className="pr-header-icon" aria-hidden="true">
            <FaClipboardList />
          </div>

          <div>
            <h1 className="pr-title">Audit Logs</h1>

            <p className="pr-subtitle">
              Monitor user activities, authentication events and system actions
            </p>
          </div>

        </div>

        <div className="pr-body">

          {/* Filter Section */}

          <section className="pr-filter-panel">

            <h2 className="pr-section-title">
              Audit Log Filters
            </h2>

            <div className="row">

              {/* Username */}

              <div className="col-md-3 pr-field">
                <label htmlFor="audit-username">
                  Username
                </label>

                <input
                  id="audit-username"
                  type="text"
                  className="pr-control"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                />
              </div>

              {/* Module */}

              <div className="col-md-3 pr-field">
                <label htmlFor="audit-module">
                  Module
                </label>

                <select
                  id="audit-module"
                  className="pr-control"
                  value={moduleName}
                  onChange={(e) => setModuleName(e.target.value)}
                >
                  <option value="">All Modules</option>
                  <option value="AUTHENTICATION">
                    Authentication
                  </option>
                </select>
              </div>

              {/* Action */}

              <div className="col-md-3 pr-field">
                <label htmlFor="audit-action">
                  Action
                </label>

                <select
                  id="audit-action"
                  className="pr-control"
                  value={action}
                  onChange={(e) => setAction(e.target.value)}
                >
                  <option value="">All Actions</option>
                  <option value="LOGIN_SUCCESS">Login Success</option>
                  <option value="LOGIN_FAILED">Login Failed</option>
                  <option value="OTP_SENT">OTP Sent</option>
                  <option value="OTP_VERIFIED">OTP Verified</option>
                  <option value="OTP_VERIFICATION_FAILED">
                    OTP Verification Failed
                  </option>
                  <option value="LOGOUT">Logout</option>
                  <option value="SESSION_EXPIRED">
                    Session Expired
                  </option>
                </select>
              </div>

              {/* Status */}

              <div className="col-md-3 pr-field">
                <label htmlFor="audit-status">
                  Status
                </label>

                <select
                  id="audit-status"
                  className="pr-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="SUCCESS">Success</option>
                  <option value="FAILED">Failed</option>
                </select>
              </div>

              {/* From Date */}

              <div className="col-md-3 pr-field">
                <label htmlFor="audit-from-date">
                  From Date
                </label>

                <input
                  id="audit-from-date"
                  type="date"
                  className="pr-control"
                  value={fromDate}
                  onChange={(e) => {
                    setFromDate(e.target.value);

                    if (toDate && e.target.value > toDate) {
                      setToDate("");
                    }
                  }}
                />
              </div>

              {/* To Date */}

              <div className="col-md-3 pr-field">
                <label htmlFor="audit-to-date">
                  To Date
                </label>

                <input
                  id="audit-to-date"
                  type="date"
                  className="pr-control"
                  value={toDate}
                  min={fromDate || undefined}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </div>

            </div>

            {/* Filter Buttons */}

            <div className="pr-filter-actions">

              <button
                type="button"
                className="pr-btn pr-btn-primary"
                onClick={applyFilters}
              >
                Show
              </button>

              <button
                type="button"
                className="pr-btn pr-btn-reset"
                onClick={resetFilters}
              >
                Reset
              </button>

            </div>

          </section>

          {/* Toolbar */}

          <div className="pr-toolbar">

            <label className="pr-entries">

              Show

              <select
                value={entries}
                onChange={(e) => {
                  setEntries(Number(e.target.value));
                  setCurrentPage(1);
                }}
                aria-label="Entries per page"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>

              entries

            </label>

            <div className="pr-toolbar-actions">

              <label className="pr-search-wrap">

                Search

                <input
                  type="search"
                  className="pr-search"
                  placeholder="Search audit logs..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

              </label>

              <button
                type="button"
                className="pr-btn pr-btn-excel"
                onClick={exportToExcel}
                disabled={displayedLogs.length === 0}
              >
                Export Excel
              </button>

            </div>

          </div>

          {/* Audit Logs Table */}

          <div className="pr-table-wrap">

            <table className="table pr-table">

              <thead>
                <tr>

                  {columns.map(([key, label]) => (
                    <th
                      key={key}
                      className="sortable"
                      onClick={() => handleSort(key)}
                    >
                      {label}{" "}
                      <span aria-hidden="true">
                        {getArrow(key)}
                      </span>
                    </th>
                  ))}

                </tr>
              </thead>

              <tbody>

                {loading ? (

                  <tr>
                    <td colSpan={12} className="pr-empty">
                      Loading audit logs...
                    </td>
                  </tr>

                ) : displayedLogs.length === 0 ? (

                  <tr>
                    <td colSpan={12} className="pr-empty">
                      No Record Found
                    </td>
                  </tr>

                ) : (

                  displayedLogs.map((log) => (

                    <tr key={log.id}>

                      <td>
                        {formatDate(log.createdAt)}
                      </td>

                      <td>
                        {log.username || "-"}
                      </td>

                      <td>
                        {log.roleName || "-"}
                      </td>

                      <td>
                        {log.organizationId ?? "-"}
                      </td>

                      <td>
                        {log.moduleName || "-"}
                      </td>

                      <td>
                        {log.action || "-"}
                      </td>

                      <td>
                        {log.entityType || "-"}
                      </td>

                      <td>
                        {log.entityId || "-"}
                      </td>

                      <td className="audit-description">
                        {log.description || "-"}
                      </td>

                      <td>
                        {log.ipAddress || "-"}
                      </td>

                      <td>

                        <span
                          className={`pr-status ${
                            log.status === "SUCCESS"
                              ? "audit-success"
                              : log.status === "FAILED"
                                ? "audit-failed"
                                : ""
                          }`}
                        >
                          {log.status || "-"}
                        </span>

                      </td>

                      <td className="audit-user-agent">
                        {log.userAgent || "-"}
                      </td>

                    </tr>

                  ))

                )}

              </tbody>

            </table>

          </div>

          {/* Pagination */}

          <div className="pr-pagination">

            <div>
              Showing{" "}
              {totalElements === 0
                ? 0
                : (currentPage - 1) * entries + 1}
              {" - "}
              {Math.min(currentPage * entries, totalElements)}
              {" of "}
              {totalElements} records
            </div>

            <nav aria-label="Audit log pagination">

              <ul className="pagination mb-0">

                {/* Previous */}

                <li
                  className={`page-item ${
                    currentPage === 1 ? "disabled" : ""
                  }`}
                >

                  <button
                    type="button"
                    className="page-link"
                    disabled={currentPage === 1}
                    onClick={() =>
                      setCurrentPage((p) => p - 1)
                    }
                  >
                    Previous
                  </button>

                </li>

                {/* Page Numbers */}

                {getPageNumbers().map((number) => (

                  <li
                    key={number}
                    className={`page-item ${
                      currentPage === number ? "active" : ""
                    }`}
                  >

                    <button
                      type="button"
                      className="page-link"
                      onClick={() => setCurrentPage(number)}
                    >
                      {number}
                    </button>

                  </li>

                ))}

                {/* Next */}

                <li
                  className={`page-item ${
                    currentPage === totalPages || totalPages === 0
                      ? "disabled"
                      : ""
                  }`}
                >

                  <button
                    type="button"
                    className="page-link"
                    disabled={
                      currentPage === totalPages || totalPages === 0
                    }
                    onClick={() =>
                      setCurrentPage((p) => p + 1)
                    }
                  >
                    Next
                  </button>

                </li>

              </ul>

            </nav>

          </div>

        </div>

      </div>

    </div>
  );
};

export default AuditLogs;

// import React, { useEffect, useMemo, useState } from "react";
// import * as XLSX from "xlsx";
// import { FaClipboardList } from "react-icons/fa";
// import { getAuditLogs } from "../../services/auditService";
// import "../../styles/allPatients.css";

// const AuditLogs = () => {
//   const [logs, setLogs] = useState([]);
//   const [loading, setLoading] = useState(false);

//   const [search, setSearch] = useState("");
//   const [entries, setEntries] = useState(10);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(0);
//   const [totalElements, setTotalElements] = useState(0);

//   const [username, setUsername] = useState("");
//   const [moduleName, setModuleName] = useState("");
//   const [action, setAction] = useState("");
//   const [status, setStatus] = useState("");
//   const [fromDate, setFromDate] = useState("");
//   const [toDate, setToDate] = useState("");

//   const [appliedFilters, setAppliedFilters] = useState({
//     username: "",
//     moduleName: "",
//     action: "",
//     status: "",
//     fromDate: "",
//     toDate: "",
//   });

//   const [sortColumn, setSortColumn] = useState("");
//   const [sortDirection, setSortDirection] = useState("asc");

//   const loadAuditLogs = async () => {
//     try {
//       setLoading(true);

//       const response = await getAuditLogs({
//         page: currentPage - 1,
//         size: entries,
//         username: appliedFilters.username,
//         moduleName: appliedFilters.moduleName,
//         action: appliedFilters.action,
//         status: appliedFilters.status,
//         fromDate: appliedFilters.fromDate,
//         toDate: appliedFilters.toDate,
//       });

//       setLogs(response.data.content || []);
//       setTotalPages(response.data.totalPages || 0);
//       setTotalElements(response.data.totalElements || 0);
//     } catch (error) {
//       console.error("Failed to load audit logs:", error);
//       setLogs([]);
//       setTotalPages(0);
//       setTotalElements(0);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     loadAuditLogs();
//   }, [currentPage, entries, appliedFilters]);

//   const applyFilters = () => {
//     setAppliedFilters({
//       username: username.trim(),
//       moduleName,
//       action,
//       status,
//       fromDate,
//       toDate,
//     });
//     setCurrentPage(1);
//   };

//   const resetFilters = () => {
//     setUsername("");
//     setModuleName("");
//     setAction("");
//     setStatus("");
//     setFromDate("");
//     setToDate("");

//     setAppliedFilters({
//       username: "",
//       moduleName: "",
//       action: "",
//       status: "",
//       fromDate: "",
//       toDate: "",
//     });

//     setSearch("");
//     setCurrentPage(1);
//   };

//   const columns = [
//     ["createdAt", "Date & Time"],
//     ["username", "Username"],
//     ["roleName", "Role"],
//     ["organizationId", "Organization ID"],
//     ["moduleName", "Module"],
//     ["action", "Action"],
//     ["entityType", "Entity Type"],
//     ["entityId", "Entity ID"],
//     ["description", "Description"],
//     ["ipAddress", "IP Address"],
//     ["status", "Status"],
//     ["userAgent", "User Agent"],
//   ];

//   const displayedLogs = useMemo(() => {
//     let result = [...logs];

//     if (search.trim()) {
//       const term = search.toLowerCase();

//       result = result.filter((log) =>
//         [
//           log.username,
//           log.roleName,
//           log.moduleName,
//           log.action,
//           log.description,
//           log.entityType,
//           log.entityId,
//           log.ipAddress,
//           log.status,
//           log.userAgent,
//         ].some((value) =>
//           String(value ?? "").toLowerCase().includes(term)
//         )
//       );
//     }

//     if (sortColumn) {
//       result.sort((a, b) => {
//         const first = a[sortColumn] ?? "";
//         const second = b[sortColumn] ?? "";

//         const comparison = String(first).localeCompare(
//           String(second),
//           undefined,
//           { numeric: true, sensitivity: "base" }
//         );

//         return sortDirection === "asc" ? comparison : -comparison;
//       });
//     }

//     return result;
//   }, [logs, search, sortColumn, sortDirection]);

//   const handleSort = (column) => {
//     if (sortColumn === column) {
//       setSortDirection((prev) => prev === "asc" ? "desc" : "asc");
//     } else {
//       setSortColumn(column);
//       setSortDirection("asc");
//     }
//   };

//   const getArrow = (column) => {
//     if (sortColumn !== column) return "↕";
//     return sortDirection === "asc" ? "↑" : "↓";
//   };

//   const formatDate = (value) => {
//     if (!value) return "-";

//     const date = new Date(value);
//     if (Number.isNaN(date.getTime())) return value;

//     return date.toLocaleString("en-GB");
//   };

//   const exportToExcel = () => {
//     const exportData = displayedLogs.map((log) => ({
//       "Date & Time": formatDate(log.createdAt),
//       Username: log.username,
//       Role: log.roleName,
//       "Organization ID": log.organizationId,
//       Module: log.moduleName,
//       Action: log.action,
//       "Entity Type": log.entityType,
//       "Entity ID": log.entityId,
//       Description: log.description,
//       "IP Address": log.ipAddress,
//       Status: log.status,
//       "User Agent": log.userAgent,
//     }));

//     const worksheet = XLSX.utils.json_to_sheet(exportData);
//     const workbook = XLSX.utils.book_new();

//     XLSX.utils.book_append_sheet(workbook, worksheet, "Audit Logs");
//     XLSX.writeFile(workbook, "Audit_Logs.xlsx");
//   };

//   const getPageNumbers = () => {
//     const pages = [];
//     const start = Math.max(1, currentPage - 2);
//     const end = Math.min(totalPages, currentPage + 2);

//     for (let page = start; page <= end; page++) {
//       pages.push(page);
//     }

//     return pages;
//   };

//   return (
//     <div className="container-fluid patients-report-page audit-logs-page">
//       <style>{`
//         .audit-logs-page .pr-table { min-width: 1900px; }
//         .audit-logs-page .pr-table td { max-width: 320px; }
//         .audit-logs-page .audit-description {
//           white-space: normal !important;
//           min-width: 220px;
//         }
//         .audit-logs-page .audit-user-agent {
//           white-space: normal !important;
//           min-width: 250px;
//           max-width: 350px;
//         }
//         .audit-logs-page .audit-success {
//           color: #24734d;
//           background: #e8f5ee;
//         }
//         .audit-logs-page .audit-failed {
//           color: #ad3945;
//           background: #fff0f0;
//         }
//         .audit-logs-page .pr-filter-panel .row {
//           row-gap: 8px;
//         }
//       `}</style>

//       <div className="pr-card">
//         <div className="pr-header">
//           <div className="pr-header-icon">
//             <FaClipboardList />
//           </div>
//           <div>
//             <h1 className="pr-title">Audit Logs</h1>
//             <p className="pr-subtitle">
//               Monitor user activities, authentication events and system actions
//             </p>
//           </div>
//         </div>

//         <div className="pr-body">
//           <section className="pr-filter-panel">
//             <h2 className="pr-section-title">Audit Log Filters</h2>

//             <div className="row">
//               <div className="col-md-3 pr-field">
//                 <label>Username</label>
//                 <input
//                   className="pr-control"
//                   value={username}
//                   onChange={(e) => setUsername(e.target.value)}
//                   placeholder="Enter username"
//                 />
//               </div>

//               <div className="col-md-3 pr-field">
//                 <label>Module</label>
//                 <select
//                   className="pr-control"
//                   value={moduleName}
//                   onChange={(e) => setModuleName(e.target.value)}
//                 >
//                   <option value="">All Modules</option>
//                   <option value="AUTHENTICATION">Authentication</option>
//                 </select>
//               </div>

//               <div className="col-md-3 pr-field">
//                 <label>Action</label>
//                 <select
//                   className="pr-control"
//                   value={action}
//                   onChange={(e) => setAction(e.target.value)}
//                 >
//                   <option value="">All Actions</option>
//                   <option value="LOGIN_SUCCESS">Login Success</option>
//                   <option value="LOGIN_FAILED">Login Failed</option>
//                   <option value="OTP_SENT">OTP Sent</option>
//                   <option value="OTP_VERIFIED">OTP Verified</option>
//                   <option value="OTP_VERIFICATION_FAILED">OTP Verification Failed</option>
//                   <option value="LOGOUT">Logout</option>
//                   <option value="SESSION_EXPIRED">Session Expired</option>
//                 </select>
//               </div>

//               <div className="col-md-3 pr-field">
//                 <label>Status</label>
//                 <select
//                   className="pr-control"
//                   value={status}
//                   onChange={(e) => setStatus(e.target.value)}
//                 >
//                   <option value="">All Status</option>
//                   <option value="SUCCESS">Success</option>
//                   <option value="FAILED">Failed</option>
//                 </select>
//               </div>

//               <div className="col-md-3 pr-field">
//                 <label>From Date</label>
//                 <input
//                   type="date"
//                   className="pr-control"
//                   value={fromDate}
//                   onChange={(e) => setFromDate(e.target.value)}
//                 />
//               </div>

//               <div className="col-md-3 pr-field">
//                 <label>To Date</label>
//                 <input
//                   type="date"
//                   className="pr-control"
//                   value={toDate}
//                   min={fromDate || undefined}
//                   onChange={(e) => setToDate(e.target.value)}
//                 />
//               </div>
//             </div>

//             <div className="pr-filter-actions">
//               <button
//                 className="pr-btn pr-btn-primary"
//                 onClick={applyFilters}
//                 type="button"
//               >
//                 Show
//               </button>
//               <button
//                 className="pr-btn pr-btn-reset"
//                 onClick={resetFilters}
//                 type="button"
//               >
//                 Reset
//               </button>
//             </div>
//           </section>

//           <div className="pr-toolbar">
//             <label className="pr-entries">
//               Show
//               <select
//                 value={entries}
//                 onChange={(e) => {
//                   setEntries(Number(e.target.value));
//                   setCurrentPage(1);
//                 }}
//               >
//                 <option value={5}>5</option>
//                 <option value={10}>10</option>
//                 <option value={25}>25</option>
//                 <option value={50}>50</option>
//                 <option value={100}>100</option>
//               </select>
//               entries
//             </label>

//             <div className="pr-toolbar-actions">
//               <label className="pr-search-wrap">
//                 Search
//                 <input
//                   type="search"
//                   className="pr-search"
//                   placeholder="Search audit logs..."
//                   value={search}
//                   onChange={(e) => setSearch(e.target.value)}
//                 />
//               </label>

//               <button
//                 type="button"
//                 className="pr-btn pr-btn-excel"
//                 onClick={exportToExcel}
//                 disabled={displayedLogs.length === 0}
//               >
//                 Export Excel
//               </button>
//             </div>
//           </div>

//           <div className="pr-table-wrap">
//             <table className="table pr-table">
//               <thead>
//                 <tr>
//                   {columns.map(([key, label]) => (
//                     <th
//                       key={key}
//                       className="sortable"
//                       onClick={() => handleSort(key)}
//                     >
//                       {label} <span>{getArrow(key)}</span>
//                     </th>
//                   ))}
//                 </tr>
//               </thead>

//               <tbody>
//                 {loading ? (
//                   <tr>
//                     <td colSpan={12} className="pr-empty">
//                       Loading audit logs...
//                     </td>
//                   </tr>
//                 ) : displayedLogs.length === 0 ? (
//                   <tr>
//                     <td colSpan={12} className="pr-empty">
//                       No Record Found
//                     </td>
//                   </tr>
//                 ) : (
//                   displayedLogs.map((log) => (
//                     <tr key={log.id}>
//                       <td>{formatDate(log.createdAt)}</td>
//                       <td>{log.username || "-"}</td>
//                       <td>{log.roleName || "-"}</td>
//                       <td>{log.organizationId ?? "-"}</td>
//                       <td>{log.moduleName || "-"}</td>
//                       <td>{log.action || "-"}</td>
//                       <td>{log.entityType || "-"}</td>
//                       <td>{log.entityId || "-"}</td>
//                       <td className="audit-description">
//                         {log.description || "-"}
//                       </td>
//                       <td>{log.ipAddress || "-"}</td>
//                       <td>
//                         <span className={`pr-status ${
//                           log.status === "SUCCESS"
//                             ? "audit-success"
//                             : "audit-failed"
//                         }`}>
//                           {log.status || "-"}
//                         </span>
//                       </td>
//                       <td className="audit-user-agent">
//                         {log.userAgent || "-"}
//                       </td>
//                     </tr>
//                   ))
//                 )}
//               </tbody>
//             </table>
//           </div>

//           <div className="pr-pagination">
//             <div>
//               Showing {totalElements === 0 ? 0 : (currentPage - 1) * entries + 1}
//               {" - "}
//               {Math.min(currentPage * entries, totalElements)}
//               {" of "}
//               {totalElements} records
//             </div>

//             <nav aria-label="Audit log pagination">
//               <ul className="pagination mb-0">
//                 <li className={`page-item ${currentPage === 1 ? "disabled" : ""}`}>
//                   <button
//                     className="page-link"
//                     disabled={currentPage === 1}
//                     onClick={() => setCurrentPage((p) => p - 1)}
//                   >
//                     Previous
//                   </button>
//                 </li>

//                 {getPageNumbers().map((number) => (
//                   <li
//                     key={number}
//                     className={`page-item ${currentPage === number ? "active" : ""}`}
//                   >
//                     <button
//                       className="page-link"
//                       onClick={() => setCurrentPage(number)}
//                     >
//                       {number}
//                     </button>
//                   </li>
//                 ))}

//                 <li className={`page-item ${
//                   currentPage === totalPages || totalPages === 0 ? "disabled" : ""
//                 }`}>
//                   <button
//                     className="page-link"
//                     disabled={currentPage === totalPages || totalPages === 0}
//                     onClick={() => setCurrentPage((p) => p + 1)}
//                   >
//                     Next
//                   </button>
//                 </li>
//               </ul>
//             </nav>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default AuditLogs;
