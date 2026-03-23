import { NextRequest, NextResponse } from "next/server"
import { TOKEN_COOKIE, ADMIN_TOKEN_COOKIE } from "./lib/cookies"


// Routes
const PRIVATE_PREFIX = "/app"
const PRIVATE_ADMIN_ROUTER = "/admin"

const AUTH_ROUTES = ["/auth/sign-in", "/auth/sign-up"]
const PUBLIC_AUTH_ROUTES = ["/auth/setup-password"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  const token = request.cookies.get(TOKEN_COOKIE)?.value
  const adminVerified = request.cookies.get(ADMIN_TOKEN_COOKIE)?.value

  const isPrivate = pathname.startsWith(PRIVATE_PREFIX)
  const isAdminRoute = pathname.startsWith(PRIVATE_ADMIN_ROUTER)
  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r))
  const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.some((r) =>
    pathname.startsWith(r)
  )

  // Redirect root
  if (pathname === "/") {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url))
  }

  if (pathname === "/admin") {
    return NextResponse.redirect(new URL("/auth/admin", request.url))
  }

  // 1. Not authenticated
  if ((isPrivate || isAdminRoute) && !token) {
    const signInUrl = new URL("/auth/sign-in", request.url)
    signInUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(signInUrl)
  }

  // 🔐 2. ADMIN precisa de OTP
  if (isAdminRoute && token && !adminVerified) {
    return NextResponse.redirect(new URL("/auth/admin", request.url))
  }

  // 🔒 3. Bloquear acesso ao OTP se já validado
  if (pathname.startsWith("/auth/admin") && adminVerified) {
    return NextResponse.redirect(new URL("/admin/dashboard", request.url))
  }

  // 4. Already logged in → block auth pages
  if (isAuthRoute && !isPublicAuthRoute && token) {
    return NextResponse.redirect(new URL("/app/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}