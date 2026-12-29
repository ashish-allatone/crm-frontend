import api from "./api";

export const getAuditLogs = (params) =>
  api.get("/audit-logs", {
    params: {
      page: params.page,
      size: params.size,
      username: params.username || undefined,
      moduleName: params.moduleName || undefined,
      action: params.action || undefined,
      status: params.status || undefined,
      fromDate: params.fromDate || undefined,
      toDate: params.toDate || undefined,
    },
  });