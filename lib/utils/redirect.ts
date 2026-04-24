export function sanitizeNextPath(value?: string | null) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) {
    return null;
  }

  return value;
}

export function resolvePostAuthPath(username: string, nextPath?: string | null) {
  return sanitizeNextPath(nextPath) ?? `/profile/${username}`;
}

export function appendQueryParam(path: string, key: string, value: string) {
  const safePath = sanitizeNextPath(path);

  if (!safePath) {
    return path;
  }

  const url = new URL(safePath, "https://nerazzurri-hub.local");
  url.searchParams.set(key, value);

  return `${url.pathname}${url.search}${url.hash}`;
}
