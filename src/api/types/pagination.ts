export interface SortInfo {
  sorted: boolean;
  unsorted: boolean;
  empty: boolean;
}

export interface PageableInfo {
  pageNumber: number;
  pageSize: number;
  offset: number;
  paged: boolean;
  unpaged: boolean;
  sort: SortInfo;
}

export interface PageResponse<T> {
  content: T[];

  pageable: PageableInfo;
  sort: SortInfo;

  totalElements: number;
  totalPages: number;

  number: number;
  size: number;
  numberOfElements: number;

  first: boolean;
  last: boolean;
  empty: boolean;
}

export interface PaginationParams {
  page?: number;
  size?: number;
  sort?: string | string[];
}
