export const TOKEN_COOKIE         = "accountability_token"
export const REFRESH_TOKEN_COOKIE = "accountability_refresh_token"
export const ADMIN_TOKEN_COOKIE = "accountability_admin_token"


const COOKIE_OPTIONS = {
  path: "/",
  maxAge: 60 * 15,               // 15 min — mesmo do JWT access (900s)
  refreshMaxAge: 60 * 60 * 24 * 7, // 7 dias — mesmo do JWT refresh
  sameSite: "lax" as const,
}

/** Write a value into a browser cookie */
export function setCookie(name: string, value: string, maxAge = COOKIE_OPTIONS.refreshMaxAge) {
  const secure =
    typeof window !== "undefined" && window.location.protocol === "https:"
      ? "; Secure"
      : ""
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=${COOKIE_OPTIONS.path}; SameSite=${COOKIE_OPTIONS.sameSite}${secure}`
}

/** Read a cookie value by name (client-side only) */
export function getCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined
  return document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`))
    ?.split("=")[1]
    .split(";")[0]
    .trim()
    ? decodeURIComponent(
        document.cookie
          .split("; ")
          .find((row) => row.startsWith(`${name}=`))!
          .split("=")
          .slice(1)
          .join("=")
      )
    : undefined
}

/** Remove a cookie by name */
export function removeCookie(name: string) {
  document.cookie = `${name}=; Max-Age=0; Path=/`
}
