import {
  Paper,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow
} from "@mui/material";
import type { ReactNode } from "react";

export type DataTableColumn<T> = {
  key: string;
  header: string;
  width?: number | string;
  render: (row: T) => ReactNode;
};

type Props<T> = {
  rows: T[];
  columns: Array<DataTableColumn<T>>;
  page: number;
  rowsPerPage: number;
  total: number;
  loading?: boolean;
  emptyText?: string;
  onPageChange: (page: number) => void;
  onRowsPerPageChange: (rowsPerPage: number) => void;
};

export const DataTable = <T,>({
  rows,
  columns,
  page,
  rowsPerPage,
  total,
  loading,
  emptyText,
  onPageChange,
  onRowsPerPageChange
}: Props<T>) => {
  return (
    <TableContainer component={Paper} variant="outlined">
      <Table size="small">
        <TableHead>
          <TableRow>
            {columns.map((c) => (
              <TableCell key={c.key} sx={{ width: c.width }}>
                {c.header}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {loading
            ? Array.from({ length: Math.min(rowsPerPage, 10) }).map((_, idx) => (
                <TableRow key={idx}>
                  {columns.map((c) => (
                    <TableCell key={c.key}>
                      <Skeleton variant="text" />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            : rows.length
              ? rows.map((row, idx) => (
                  <TableRow key={idx} hover>
                    {columns.map((c) => (
                      <TableCell key={c.key}>{c.render(row)}</TableCell>
                    ))}
                  </TableRow>
                ))
              : (
                  <TableRow>
                    <TableCell colSpan={columns.length} sx={{ py: 6, textAlign: "center", color: "text.secondary" }}>
                      {emptyText ?? "No data"}
                    </TableCell>
                  </TableRow>
                )}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={total}
        page={page - 1}
        onPageChange={(_, p) => onPageChange(p + 1)}
        rowsPerPage={rowsPerPage}
        onRowsPerPageChange={(e) => onRowsPerPageChange(Number(e.target.value))}
        rowsPerPageOptions={[10, 20, 50, 100]}
      />
    </TableContainer>
  );
};

