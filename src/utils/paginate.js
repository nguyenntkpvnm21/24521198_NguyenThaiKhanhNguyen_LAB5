export function paginate(items, page, pageSize) {
  const size = Math.max(1, Math.trunc(pageSize) || 1);
  const totalPages = Math.max(1, Math.ceil(items.length / size));
  const safePage = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages);
  const start = (safePage - 1) * size;
  return {
    totalPages,
    page: safePage,
    visibleItems: items.slice(start, start + size),
  };
}