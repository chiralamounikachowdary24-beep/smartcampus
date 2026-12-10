/**
 * Builds pagination, sorting, and safe regex search options for MongoDB queries (Module 9).
 */
function buildQueryOptions(query = {}, allowedSortFields = ['createdAt'], defaultSort = 'createdAt') {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 10, 1), 100);
  const skip = (page - 1) * limit;

  const sortBy = allowedSortFields.includes(query.sortBy) ? query.sortBy : defaultSort;
  const order = query.order === 'asc' ? 1 : -1;

  return {
    page,
    limit,
    skip,
    sort: { [sortBy]: order },
  };
}

function buildCaseInsensitiveRegex(search) {
  if (!search || !search.trim()) return null;
  const escaped = search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  return new RegExp(escaped, 'i');
}

module.exports = {
  buildQueryOptions,
  buildCaseInsensitiveRegex,
};
