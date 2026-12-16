'use client';

import type {
  ColumnDef,
  ColumnFiltersState,
  RowData,
} from '@tanstack/react-table';
import * as React from 'react';
import { toast } from 'sonner';
import { useDataTable, type UseDataTableProps } from '@/hooks/use-data-table';
import { SessionExpiredError } from '@/lib/api';
import { DEFAULT_PAGE_SIZE, SEARCH_DEBOUNCE_MS } from '@/lib/constants';
import type { DataTableConfigInput } from '@/lib/data-table-config';
import type { DataTableFeatures } from '@/lib/data-table-features';
import type { PaginatedResponse } from '@/types/api';

const EMPTY_FILTERS: ColumnFiltersState = [];

export interface ServerTableStateSnapshot {
  page: number;
  perPage: number;
  sort?: string;
  columnFilters: ColumnFiltersState;
}

interface UseServerTableFetchOptions<TData extends RowData, TParams> {
  columns: ColumnDef<DataTableFeatures, TData>[];
  config?: DataTableConfigInput;
  initialState?: UseDataTableProps<TData>['initialState'];
  getRowId: (row: TData) => string;
  buildParams: (state: ServerTableStateSnapshot) => {
    queryParams: TParams;
    textFilterKey: string;
  };
  fetcher: (params: TParams) => Promise<PaginatedResponse<TData>>;
  errorMessage: string;
}

export function useServerTableFetch<TData extends RowData, TParams>({
  columns,
  config,
  initialState,
  getRowId,
  buildParams,
  fetcher,
  errorMessage,
}: UseServerTableFetchOptions<TData, TParams>) {
  const [data, setData] = React.useState<TData[]>([]);
  const [pageCount, setPageCount] = React.useState(-1);
  const [total, setTotal] = React.useState<number | null>(null);
  const [initialLoading, setInitialLoading] = React.useState(true);
  const [fetching, setFetching] = React.useState(false);

  const { table } = useDataTable({
    mode: 'server',
    data,
    columns,
    pageCount,
    config: {
      defaultSorting: [{ id: 'id', desc: true }],
      defaultPageSize: DEFAULT_PAGE_SIZE,
      enableGlobalFilter: false,
      ...config,
    },
    initialState,
    getRowId,
  });

  const tableState = table.options.state;
  const page = (tableState?.pagination?.pageIndex ?? 0) + 1;
  const perPage = tableState?.pagination?.pageSize ?? DEFAULT_PAGE_SIZE;
  const sortParam = (tableState?.sorting ?? [])
    .map((item) => `${item.id}.${item.desc ? 'desc' : 'asc'}`)
    .join(',');
  const columnFilters = tableState?.columnFilters ?? EMPTY_FILTERS;

  const { queryParams, textFilterKey } = buildParams({
    page,
    perPage,
    sort: sortParam || undefined,
    columnFilters,
  });

  const paramsKey = JSON.stringify(queryParams);
  const prevTextFilterKeyRef = React.useRef(textFilterKey);
  const hasMountedRef = React.useRef(false);
  const requestIdRef = React.useRef(0);
  const fetcherRef = React.useRef(fetcher);
  const errorMessageRef = React.useRef(errorMessage);

  React.useEffect(() => {
    fetcherRef.current = fetcher;
    errorMessageRef.current = errorMessage;
  });

  const fetchData = React.useCallback(async (params: TParams) => {
    const requestId = ++requestIdRef.current;
    setFetching(true);

    try {
      const response = await fetcherRef.current(params);
      if (requestId !== requestIdRef.current) return;

      setData(response.data);
      setPageCount(response.meta.pageCount);
      setTotal(response.meta.total);
    } catch (err) {
      if (
        requestId !== requestIdRef.current ||
        err instanceof SessionExpiredError
      ) {
        return;
      }
      toast.error(err instanceof Error ? err.message : errorMessageRef.current);
    } finally {
      if (requestId === requestIdRef.current) {
        setInitialLoading(false);
        setFetching(false);
      }
    }
  }, []);

  React.useEffect(() => {
    const textChanged = prevTextFilterKeyRef.current !== textFilterKey;
    prevTextFilterKeyRef.current = textFilterKey;

    const shouldDebounce = hasMountedRef.current && textChanged;
    hasMountedRef.current = true;

    const parsedParams = JSON.parse(paramsKey) as TParams;
    const timer = window.setTimeout(
      () => {
        void fetchData(parsedParams);
      },
      shouldDebounce ? SEARCH_DEBOUNCE_MS : 0,
    );

    return () => {
      window.clearTimeout(timer);
    };
  }, [fetchData, paramsKey, textFilterKey]);

  const refetch = React.useCallback(
    () => fetchData(JSON.parse(paramsKey) as TParams),
    [fetchData, paramsKey],
  );

  return {
    table,
    data,
    total,
    initialLoading,
    fetching,
    refetch,
  };
}
