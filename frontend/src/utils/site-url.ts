export const SITE_URL = new URL(
  process.env.NEXT_PUBLIC_SITE_URL || "https://hchousing.com",
).origin;

export function siteUrl(path: string) {
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}
