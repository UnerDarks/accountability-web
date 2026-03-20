import { NextRequest, NextResponse } from "next/server"
import { TOKEN_COOKIE } from "./lib/cookies"

// Routes that require authentication
const PRIVATE_PREFIX = "/app"

// Routes that authenticated users should not access (e.g. login page)
const AUTH_ROUTES = ["/auth/sign-in", "/auth/sign-up"]

// Public auth routes that bypass the "already logged in" redirect
// (setup-password must remain accessible even with a token, e.g. admin setting up another account)
const PUBLIC_AUTH_ROUTES = ["/auth/setup-password"]

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const token = request.cookies.get(TOKEN_COOKIE)?.value

  const isPrivate = pathname.startsWith(PRIVATE_PREFIX)
  const isAuthRoute = AUTH_ROUTES.some((r) => pathname.startsWith(r))

  if (pathname === "/") {
    return NextResponse.redirect(new URL("/auth/sign-in", request.url));
  }

  // 1. Unauthenticated user trying to access a private route → redirect to login
  if (isPrivate && !token) {
    const signInUrl = new URL("/auth/sign-in", request.url)
    // Pass the original destination so we can redirect back after login
    signInUrl.searchParams.set("callbackUrl", pathname)
    return NextResponse.redirect(signInUrl)
  }

  // 2. Authenticated user trying to access auth routes → redirect to app
  // (skip for public auth routes like setup-password)
  const isPublicAuthRoute = PUBLIC_AUTH_ROUTES.some((r) => pathname.startsWith(r))
  if (isAuthRoute && !isPublicAuthRoute && token) {
    return NextResponse.redirect(new URL("/app/dashboard", request.url))
  }

  return NextResponse.next()
}

export const config = {
  /*
   * Run middleware on all routes EXCEPT:
   *  - Next.js internals (_next/static, _next/image)
   *  - favicon, public assets
   *  - API routes (if any)
   */
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
