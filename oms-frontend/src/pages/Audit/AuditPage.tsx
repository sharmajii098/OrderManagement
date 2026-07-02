import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Chip, TextField, MenuItem, Select, FormControl,
  InputLabel, CircularProgress, Alert, Button, Tooltip, IconButton,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { getAllAuditLogs, getAuditLogsByUser, getAuditLogsByService } from "../../services/auditService";
import type { AuditLog } from "../../types/audit";

const SERVICE_COLORS: Record<string, "default" | "primary" | "secondary" | "info" | "warning" | "success" | "error"> = {
  "order-service": "primary",
  "user-service": "secondary",
  "auth-service": "info",
  "notification-service": "warning",
};

type FilterType = "ALL" | "USER" | "SERVICE";

const AuditPage = () => {
  const [filterType, setFilterType] = useState<FilterType>("ALL");
  const [filterValue, setFilterValue] = useState("");
  const [submittedFilter, setSubmittedFilter] = useState<{ type: FilterType; value: string }>({
    type: "ALL", value: "",
  });

  const queryFn = () => {
    if (submittedFilter.type === "USER" && submittedFilter.value)
      return getAuditLogsByUser(submittedFilter.value);
    if (submittedFilter.type === "SERVICE" && submittedFilter.value)
      return getAuditLogsByService(submittedFilter.value);
    return getAllAuditLogs();
  };

  const { data: logs = [], isLoading, isError, refetch } = useQuery<AuditLog[]>({
    queryKey: ["audit", submittedFilter],
    queryFn,
  });

  const handleApply = () => setSubmittedFilter({ type: filterType, value: filterValue });

  return (
    <Box>
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 3 }}>
        <Typography variant="h5">Audit Logs</Typography>
        <Tooltip title="Refresh">
          <IconButton onClick={() => refetch()}><RefreshIcon /></IconButton>
        </Tooltip>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Box sx={{ display: "flex", gap: 2, alignItems: "center", flexWrap: "wrap" }}>
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Filter By</InputLabel>
            <Select
              value={filterType} label="Filter By"
              onChange={(e) => { setFilterType(e.target.value as FilterType); setFilterValue(""); }}
            >
              <MenuItem value="ALL">All Logs</MenuItem>
              <MenuItem value="USER">By User</MenuItem>
              <MenuItem value="SERVICE">By Service</MenuItem>
            </Select>
          </FormControl>

          {filterType !== "ALL" && (
            <TextField
              size="small"
              placeholder={filterType === "USER" ? "Enter username" : "e.g. order-service"}
              value={filterValue}
              onChange={(e) => setFilterValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleApply()}
              sx={{ width: 240 }}
            />
          )}

          <Button variant="contained" onClick={handleApply}>Apply</Button>
          {submittedFilter.type !== "ALL" && (
            <Button variant="outlined" onClick={() => {
              setFilterType("ALL");
              setFilterValue("");
              setSubmittedFilter({ type: "ALL", value: "" });
            }}>
              Clear
            </Button>
          )}
        </Box>
      </Paper>

      {isLoading && <Box sx={{ display: "flex", justifyContent: "center", mt: 4 }}><CircularProgress /></Box>}
      {isError && <Alert severity="error">Failed to load audit logs. Make sure Audit Service is running on port 8088.</Alert>}

      {!isLoading && !isError && (
        <TableContainer component={Paper} elevation={2}>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ bgcolor: "primary.main" }}>
                {["ID", "Service", "Action", "User", "Details", "Timestamp"].map((h) => (
                  <TableCell key={h} sx={{ color: "white", fontWeight: 600 }}>{h}</TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {logs.length === 0 ? (
                <TableRow><TableCell colSpan={6} align="center">No audit logs found</TableCell></TableRow>
              ) : (
                logs.map((log) => (
                  <TableRow key={log.id} hover>
                    <TableCell>{log.id}</TableCell>
                    <TableCell>
                      <Chip label={log.serviceName} color={SERVICE_COLORS[log.serviceName] ?? "default"} size="small" />
                    </TableCell>
                    <TableCell sx={{ fontWeight: 500 }}>{log.action}</TableCell>
                    <TableCell>{log.username}</TableCell>
                    <TableCell sx={{ maxWidth: 300, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      <Tooltip title={log.details}><span>{log.details}</span></Tooltip>
                    </TableCell>
                    <TableCell>{log.timestamp?.replace("T", " ").slice(0, 19)}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
    </Box>
  );
};

export default AuditPage;
