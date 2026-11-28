const LOCAL_API_URL = "http://localhost:3000";

function normalizeBaseUrl(value: string) {
  return value.replace(/\/$/, "");
}

export function getApiBaseUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_URL?.trim();

  if (configuredUrl) {
    return normalizeBaseUrl(configuredUrl);
  }

  return LOCAL_API_URL;
}

function getFileBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_FILE_BASE_URL?.trim();

  if (configuredUrl) {
    return normalizeBaseUrl(configuredUrl);
  }

  return `${getApiBaseUrl()}/uploads`;
}

export function buildApiUrl(path: string) {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${getApiBaseUrl()}${normalizedPath}`;
}

export function buildUploadUrl(path?: string | null) {
  if (!path) return null;

  const value = String(path).trim();
  if (!value) return null;

  if (
    value.startsWith("http://") ||
    value.startsWith("https://") ||
    value.startsWith("blob:")
  ) {
    return value;
  }

  return `${getFileBaseUrl()}/${value.replace(/^\/+/, "")}`;
}
