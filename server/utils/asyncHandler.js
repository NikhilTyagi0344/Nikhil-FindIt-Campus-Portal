/**
 * Express async route wrapper that forwards rejected promises directly to the
 * centralized error middleware, eliminating repetitive try/catch boilerplate.
 */
export function asyncHandler(fn) {
  return (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
}
