import { NextResponse } from "next/server";
import createMiddleware from "next-intl/middleware";
import { routing } from "./lib/i18n/routing";
import { EUserRole, ROLE_PATHS, getRoleRedirectPath } from "./lib/enums";

const intlMiddleware = createMiddleware(routing);

/**
 * Public path prefixes that bypass authentication and locale redirection.
 * Includes PDFs, API routes, Next.js internals, and public assets/images.
 */
const PUBLIC_PREFIXES = [
  "/apis/pdf",
  "/api",
  "/_next",
  "/_vercel",
  "/placeholder",
  "/images",
  "/favicon.ico",
];

/**
 * App pages (without locale prefix) that are accessible without login.
 */
const PUBLIC_PAGE_PATHS = ["/", "/login"];

/**
 * Role-protected route prefixes mapped to the role allowed to access them.
 */
const ROLE_ROUTE_PREFIXES = Object.freeze({
  "/admin": EUserRole.ADMIN,
  "/stocker": EUserRole.STOCKER,
  "/customer": EUserRole.CUSTOMER,
});

function isPublicPrefix(pathname) {
  if (PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix))) {
    return true;
  }
  // Allow any static asset with a file extension (images, icons, fonts, etc.)
  return /\.[^/]+$/.test(pathname);
}

function getLocaleAndPath(pathname) {
  for (const locale of routing.locales) {
    if (pathname === `/${locale}`) {
      return { locale, pathWithoutLocale: "/" };
    }
    if (pathname.startsWith(`/${locale}/`)) {
      return {
        locale,
        pathWithoutLocale: pathname.slice(locale.length + 1),
      };
    }
  }
  return { locale: routing.defaultLocale, pathWithoutLocale: pathname };
}

function getRoleFromToken(token) {
  if (!token || typeof token !== "string") return null;
  try {
    const parts = token.split(".");
    if (parts.length < 2) return null;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );
    const payload = JSON.parse(atob(padded));
    if (payload?.exp && Date.now() >= payload.exp * 1000) {
      return null;
    }
    return payload?.role ? String(payload.role).toLowerCase() : null;
  } catch {
    return null;
  }
}

export default function proxy(request) {
  const { pathname } = request.nextUrl;

  // 1. Always allow public prefixes (PDFs, APIs, images, static assets)
  if (isPublicPrefix(pathname)) {
    return NextResponse.next();
  }

  const { locale, pathWithoutLocale } = getLocaleAndPath(pathname);

  // 2. Allow public pages (landing page & login)
  if (
    PUBLIC_PAGE_PATHS.some(
      (page) =>
        pathWithoutLocale === page ||
        (page !== "/" && pathWithoutLocale.startsWith(`${page}/`))
    )
  ) {
    return intlMiddleware(request);
  }

  // 3. Enforce role-based access on protected prefixes
  const matchedPrefix = Object.keys(ROLE_ROUTE_PREFIXES).find(
    (prefix) =>
      pathWithoutLocale === prefix || pathWithoutLocale.startsWith(`${prefix}/`)
  );

  if (matchedPrefix) {
    const token = request.cookies.get("token")?.value;
    const role = getRoleFromToken(token);
    const expectedRole = ROLE_ROUTE_PREFIXES[matchedPrefix];

    // Not logged in or expired/invalid token -> redirect to login
    if (!role || !getRoleRedirectPath(role)) {
      // const loginUrl = new URL(`/${locale}/login`, request.url);
      // return NextResponse.redirect(loginUrl);
      console.log(locale, "locale");
      console.log(ROLE_PATHS[role], "role");
    }

    // Wrong role trying to access another role's routes -> redirect to own dashboard
    if (role !== expectedRole) {
      const targetUrl = new URL(`/${locale}${ROLE_PATHS[role]}`, request.url);
      return NextResponse.redirect(targetUrl);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  // Match all pathnames except for
  // - … if they start with `/api`, `/_next` or `/_vercel`
  // - … the ones containing a dot (e.g. `favicon.ico`, images)
  matcher: ["/((?!api|_next|_vercel|.*\\..*).*)"],
};
