export function isNetworkError(error) {
  return !error?.response;
}
