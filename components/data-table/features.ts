import {
  columnVisibilityFeature,
  createColumnHelper,
  metaHelper,
  rowExpandingFeature,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  type ColumnDef,
  type RowData,
} from "@tanstack/react-table";

export type DataTableColumnMeta = {
  /** Right-align numeric columns. */
  align?: "end";
  /** Label used by the column visibility menu. */
  label?: string;
  /** Group heading in the column picker. */
  section?: string;
  headClassName?: string;
  cellClassName?: string;
};

/**
 * Feature registry shared by every table. Processing (sorting, pagination,
 * filtering) happens in the data layer; the table only renders the page it gets.
 */
export const dataTableFeatures = tableFeatures({
  columnVisibilityFeature,
  rowSortingFeature,
  rowExpandingFeature,
  rowSelectionFeature,
  columnMeta: metaHelper<DataTableColumnMeta>(),
});

export type DataTableFeatures = typeof dataTableFeatures;
export type DataTableColumn<TData extends RowData> = ColumnDef<DataTableFeatures, TData>;

export const columnHelper = <TData extends RowData>() => createColumnHelper<DataTableFeatures, TData>();
