# Agent Rules & Project Conventions

> **Mandatory:** Every agent working in this repository MUST read and follow everything inside `/agent` before writing any code:
> - [style.md](./style.md) — Semantic color tokens, typography, and RTL rules.
> - [sharedCompo.md](./sharedCompo.md) — Required shared UI components and their props.
> - [schema_api.md](./schema_api.md) — Expected request and response payloads for API endpoints.
> - [product_api.md](./product_api.md) — Product quantity & price history endpoints and schemas.
> - [product_history_api.md](./product_history_api.md) — Product price (`?type=buy|sell`) & quantity history endpoints.
> - [change_api.md](./change_api.md) — Stock endpoints, customer invoices by ID, and 10-min client cache.
> - [dash_api.md](./dash_api.md) — Admin & Stocker dashboard endpoints and schemas.
> - [customer_dash_api.md](./customer_dash_api.md) — Customer dashboard endpoints and schemas.
> - [sortBy_api.md](./sortBy_api.md) — `sortby` query parameter specification for list endpoints.
> - [visit1_api.md](./visit1_api.md) — Delivery companies, invoice `isPaid`/`publicId`, public PDF lookup, and customer route removal.
> - [visit2_api.md](./visit2_api.md) — Unpaid invoices PDF, QR code lookup, and delivery company filtering.
> - [toast.md](./toast.md) — Sonner toast loading/dismiss/success/error pattern.

## 1. Reuse Shared Components
- Always use components from `src/components/custom/shared/` (`ConfirmButton`, `LanguageSwitcher`, `LinkedPagination`, `ResponsiveNavBar` ...) instead of creating duplicate modals, pagination, navbars, or locale switchers.
- Never hardcode text visible to the user; add keys to both `src/lib/i18n/messages/fr.json` and `src/lib/i18n/messages/ar.json` and use `next-intl` (`useTranslations` / `getTranslations`).

## 2. Reuse Shared Utilities & Enums
- **API Client:** Always import `request` from `@/lib/api/api` (never create raw `axios` instances).
- **Roles & Status Badges:** Always import `EUserRole`, `ROLE_PATHS`, `getRoleRedirectPath`, `EOrderStatus`, and `getOrderStatus` from `@/lib/api/enums`. Never hardcode role strings, role paths, or status badge colors.
- **Formatting & Helpers:** Always use `formatDate`, `formatDateTime`, `timeAgo`, `truncate`, and `getStatusBadgeClasses` from `@/lib/helper`.
- **URL Search Query Params:** Always use `useUrlParams` or `UrlParamsManager` from `@/lib/UrlParamsManager` when reading, updating, or removing URL query parameters so existing params are preserved.

## 3. Routing & Architecture
- Keep `src/proxy.js` as the locale routing entry point.
- Keep `page.jsx` files as Server Components that render `"use client"` feature components when interactivity is needed.
- Role routes live under `src/app/[lang]/<role>/` (`admin`, `stocker`, `customer`), each with its own `layout.jsx` using `ResponsiveNavBar`.
