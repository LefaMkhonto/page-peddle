"use client";

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  VisibilityState,
  useReactTable,
} from "@tanstack/react-table";

import React, { useEffect, useTransition, useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { deliveryUrlSchema } from "@/validation/delivery-url";
import { FormError } from "@/components/custom/customFormError";
import { FormSuccess } from "@/components/custom/customFormSuccess";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { sendNewBookDelivery } from "@/actions/send-new-book-delivery";
import CustomAlertDialog from "@/components/custom/CustomAlertDialogue";

interface DataTableProps<TData, TValue> {
  columns: ColumnDef<TData, TValue>[];
  data: TData[];
  searchableColumns?: string[];
}

export function DataTable<TData, TValue>({
  columns,
  data,
  searchableColumns = [],
}: DataTableProps<TData, TValue>) {
  const [isPending, startTransition] = useTransition();
  const [sorting, setSorting] = React.useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = React.useState<ColumnFiltersState>(
    [],
  );
  const [rowSelection, setRowSelection] = React.useState({});
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | undefined>("");
  const [success, setSuccess] = useState<string | undefined>("");
  const [columnVisibility, setColumnVisibility] =
    React.useState<VisibilityState>({
      bookTitles: false,
      bookIsbns: false,
    });

  const table = useReactTable({
    data,
    columns,
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    onSortingChange: setSorting,
    onColumnFiltersChange: setColumnFilters,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    state: {
      sorting,
      columnFilters,
      rowSelection,
      columnVisibility,
    },
  });

  useEffect(() => {
    fetchSelectedTables();
  }, [rowSelection]);

  const form = useForm<z.infer<typeof deliveryUrlSchema>>({
    defaultValues: {
      DeliveryUrl: "",
    },
    resolver: zodResolver(deliveryUrlSchema),
  });

  async function fetchSelectedTables() {
    try {
      const selectedRows = table.getFilteredSelectedRowModel().rows;
    } catch (error) {
      console.error("Can't get the row model", error);
    }
  }

  async function onSubmit(values: z.infer<typeof deliveryUrlSchema>) {
    setLoading(true);
    const order_id = (
      table.getFilteredSelectedRowModel().rows[0].original as {
        id: string;
      }
    ).id;

    const deliveryUrl = values.DeliveryUrl;

    startTransition(async () => {
      setError("");
      setSuccess("");
      sendNewBookDelivery(order_id, deliveryUrl).then(async (data) => {
        if (data.success === true) {
          setSuccess("Successfully sent for delivery");
          setLoading(false);
          setTimeout(() => window.location.reload(), 3000);
        } else {
          setError(data.error);
        }
        setTimeout(() => window.location.reload(), 3000);
      });
    });
  }

  const openDialog = () => {
    setLoading(false);
    setOpen(true);
  };

  const closeDialog = () => {
    if (!loading) {
      setOpen(false);
      setLoading(true);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters Section */}
      {searchableColumns.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {searchableColumns.map((column) => (
            <Input
              key={column}
              placeholder={`Filter by ${column}...`}
              value={
                (table.getColumn(column)?.getFilterValue() as string) ?? ""
              }
              onChange={(event) =>
                table.getColumn(column)?.setFilterValue(event.target.value)
              }
              className="w-full"
            />
          ))}
        </div>
      )}

      {/* Action Buttons */}
      {table.getFilteredSelectedRowModel().rows.length === 1 && (
        <div className="flex space-x-2">
          <Button disabled={isPending} onClick={openDialog} variant="default">
            Confirm sent for delivery
          </Button>
        </div>
      )}

      <CustomAlertDialog open={open} onClose={closeDialog} loading={loading}>
        <div className="p-4">
          <Form {...form}>
            <h3 className="text-lg font-medium">Confirm sent for delivery</h3>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <div className="w-full">
                <FormField
                  control={form.control}
                  name="DeliveryUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input placeholder="Delivery Url" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="mt-4 space-y-2">
                  <FormError message={error} />
                  <FormSuccess message={success} />
                </div>

                <Button
                  type="submit"
                  className="rounded-sm bg-green-600 hover:bg-green-400 w-full p-2 mt-2 text-white"
                  disabled={isPending}
                >
                  Confirm
                </Button>
              </div>
            </form>
          </Form>

          <div className="mt-4 flex justify-end space-x-2">
            <Button
              onClick={closeDialog}
              disabled={isPending}
              variant="outline"
            >
              Close
            </Button>
          </div>
        </div>
      </CustomAlertDialog>

      {/* Table */}
      <div className="rounded-md border">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <p className="text-sm font-medium">Rows per page</p>
          <Select
            value={`${table.getState().pagination.pageSize}`}
            onValueChange={(value) => {
              table.setPageSize(Number(value));
            }}
          >
            <SelectTrigger className="h-8 w-[70px]">
              <SelectValue placeholder={table.getState().pagination.pageSize} />
            </SelectTrigger>
            <SelectContent side="top">
              {[10, 20, 30, 40, 50].map((pageSize) => (
                <SelectItem key={pageSize} value={`${pageSize}`}>
                  {pageSize}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center space-x-6 lg:space-x-8">
          <div className="flex items-center justify-center text-sm font-medium">
            Page {table.getState().pagination.pageIndex + 1} of{" "}
            {table.getPageCount()}
          </div>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.setPageIndex(0)}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to first page</span>
              {"<<"}
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <span className="sr-only">Go to previous page</span>
              {"<"}
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to next page</span>
              {">"}
            </Button>
            <Button
              variant="outline"
              className="h-8 w-8 p-0"
              onClick={() => table.setPageIndex(table.getPageCount() - 1)}
              disabled={!table.getCanNextPage()}
            >
              <span className="sr-only">Go to last page</span>
              {">>"}
            </Button>
          </div>
        </div>
      </div>

      {/* Row Selection Info */}
      <div className="flex-1 text-sm text-muted-foreground">
        {table.getFilteredSelectedRowModel().rows.length} of{" "}
        {table.getFilteredRowModel().rows.length} row(s) selected.
      </div>
    </div>
  );
}
