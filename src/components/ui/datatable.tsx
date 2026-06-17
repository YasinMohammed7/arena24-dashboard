import * as React from "react";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from "./table";
import type { DataTableProps } from "@/types/dataTable";

function DataTable<T>({ data, columns, rowExpansion }: DataTableProps<T>) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column.accessor as string}>
              {column.header}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row, rowIndex) => (
          <React.Fragment key={rowIndex}>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={column.accessor as string}>
                  {column.render
                    ? column.render((row as any)[column.accessor], row)
                    : ((row as any)[column.accessor] as React.ReactNode)}
                </TableCell>
              ))}
            </TableRow>
            {rowExpansion ? (
              <TableRow>
                <TableCell colSpan={columns.length}>
                  {rowExpansion(row)}
                </TableCell>
              </TableRow>
            ) : null}
          </React.Fragment>
        ))}
      </TableBody>
    </Table>
  );
}

export default DataTable;
