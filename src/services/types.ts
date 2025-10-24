type FilterOperator = "$eq" | "$containsi" | "$gte" | "$lte";

export interface FilterFieldConfig {
  operator: FilterOperator;
  fieldName?: string; 
}

export type FilterConfig<T> = {
  [K in keyof T]?: FilterFieldConfig;
};

export interface Pagination {
  page: number;
  pageSize: number;
}

export function buildGenericQueryString<T>(
  filters: Partial<T> | undefined | null,
  filterConfig: FilterConfig<T>,
  pagination: Pagination,
  orderBy?: keyof T,
  orderDirection: 'asc' | 'desc' = 'asc'
): string {
  const params = new URLSearchParams();

  if (filters) {
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && filterConfig[key as keyof T]) {
        const config = filterConfig[key as keyof T]!;
        const fieldName = config.fieldName || key;
        params.append(`filters[${fieldName}][${config.operator}]`, String(value));
      }
    });
  }

  if (orderBy) {
    params.append('sort[0]', `${String(orderBy)}:${orderDirection}`);
  }

  params.append('pagination[page]', String(pagination.page));
  params.append('pagination[pageSize]', String(pagination.pageSize));

  return params.toString();
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    pagination: {
      page: number;
      pageSize: number;
      pageCount: number;
      total: number;
    }
  }
}
