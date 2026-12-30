/**
 * The backend returns lists in four shapes. toPaged() turns all of them into one `Paged<T>`,
 * so tables and the <Pagination> component only ever deal with this type.
 *
 * 1. PageResponse (most lists):  { content, page, size, totalElements, totalPages, first, last }
 * 2. Spring PageImpl (product search, stock movements): { content, number, size, totalElements, totalPages, first, last, ... }
 *    VERIFIED against the running backend on 2026-12-27 for GET /api/products and
 *    GET /api/inventory/{id}/movements: top-level `number`/`size`/`totalElements`/`totalPages`/`first`/`last`.
 * 3. Metal-rate history:          { content, page, size, totalElements, totalPages }   (no first/last)
 * 4. Plain arrays (customers, notifications, payments, low stock, invoices by order): T[]
 *
 * Also accepted defensively: Spring Data's VIA_DTO page shape
 *    { content, page: { number, size, totalElements, totalPages } }
 * in case the backend ever enables `spring.data.web.pageable.serialization-mode=via_dto`.
 */
export interface Paged<T> {
  content: T[];
  /** Zero-based page index. */
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

/** Page metadata nested under `page` in Spring's VIA_DTO serialization. */
interface PageMetadata {
  number?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
}

interface RawPage<T> {
  content?: T[];
  /** A number (PageResponse, metal-rate history) or a metadata object (VIA_DTO). */
  page?: number | PageMetadata;
  number?: number;
  size?: number;
  totalElements?: number;
  totalPages?: number;
  first?: boolean;
  last?: boolean;
}

export function toPaged<T>(raw: T[] | RawPage<T> | null | undefined): Paged<T> {
  if (Array.isArray(raw)) {
    return {
      content: raw,
      page: 0,
      size: raw.length,
      totalElements: raw.length,
      totalPages: raw.length > 0 ? 1 : 0,
      first: true,
      last: true,
    };
  }
  const content = raw?.content ?? [];
  const meta: PageMetadata | undefined =
    raw?.page !== null && typeof raw?.page === 'object' ? raw.page : undefined;
  const pageNumber = typeof raw?.page === 'number' ? raw.page : undefined;
  const page = pageNumber ?? raw?.number ?? meta?.number ?? 0;
  const size = raw?.size ?? meta?.size ?? content.length;
  const totalElements = raw?.totalElements ?? meta?.totalElements ?? content.length;
  const totalPages = raw?.totalPages ?? meta?.totalPages ?? (size > 0 ? Math.ceil(totalElements / size) : 0);
  return {
    content,
    page,
    size,
    totalElements,
    totalPages,
    first: raw?.first ?? page === 0,
    last: raw?.last ?? page >= totalPages - 1,
  };
}

/**
 * Client-side paging for endpoints that return a plain array (e.g. GET /api/customers).
 * Filter/sort the array first, then call this with the current page.
 */
export function paginateArray<T>(items: T[], page: number, size: number): Paged<T> {
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const safePage = Math.min(Math.max(page, 0), totalPages - 1);
  return {
    content: items.slice(safePage * size, safePage * size + size),
    page: safePage,
    size,
    totalElements: items.length,
    totalPages,
    first: safePage === 0,
    last: safePage >= totalPages - 1,
  };
}

/** An empty page, handy as a default while data is loading. */
export function emptyPage<T>(size = 20): Paged<T> {
  return { content: [], page: 0, size, totalElements: 0, totalPages: 0, first: true, last: true };
}
