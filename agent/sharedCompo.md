# Shared Components Guide

> **Mandatory Rule for Agents:** Always reuse the shared components in `src/components/custom/shared/` instead of building custom confirmation modals, pagination, navigation bars, or language switchers.

---

## 1. `ConfirmButton`

**Import:** `import ConfirmButton from "@/components/custom/shared/ConfirmButton";`

Wraps an icon or button trigger and opens a confirmation modal before executing an async `onConfirm` action. Automatically handles loading and error states inside the modal.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `type` | `"button" \| "icon"` | `"button"` | Trigger style (`"icon"` renders a Lucide icon button; `"button"` renders `children`). |
| `icon` | `string` | `undefined` | Lucide icon name (required when `type="icon"`, e.g. `"Trash2"`). |
| `children` | `ReactNode` | `undefined` | Button content (used when `type="button"`). |
| `onConfirm` | `async () => any` | **Required** | Async function executed when the user confirms. |
| `title` | `string` | Translated default | Modal heading text. |
| `description` | `string` | Translated default | Modal body/confirmation message. |
| `confirmLabel` | `string` | Translated default | Confirm button label. |
| `cancelLabel` | `string` | Translated default | Cancel button label. |
| `variant` | `"danger" \| "warning" \| "primary"` | `"danger"` | Controls modal icon and confirm button color scheme. |
| `disabled` | `boolean` | `false` | Disables the trigger button. |
| `className` | `string` | `""` | Extra CSS classes applied to the trigger button. |
| `style` | `object` | `{}` | Extra inline styles applied to the trigger button. |

---

## 2. `LanguageSwitcher`

**Import:** `import LanguageSwitcher from "@/components/custom/shared/LanguageSwitcher";`

Renders the bilingual (`fr` / `ar`) locale switcher using `next-intl` and `@/lib/i18n/navigation`.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `compact` | `boolean` | `false` | Optional compact mode for tight spaces (e.g., mobile header). |

---

## 3. `LinkedPagination`

**Import:** `import LinkedPagination from "@/components/custom/shared/LinkedPagination";`

Fetches a paginated API endpoint via `@/lib/api/api`, syncs the current page with `localStorage`, and renders shadcn pagination + optional page-jump input.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `endPoint` | `string` | `""` | API endpoint URL to fetch paginated data from. |
| `setList` | `(items: any[]) => void` | **Required** | State setter receiving the fetched list of items. |
| `storageKey` | `string` | **Required** | `localStorage` key used to persist the current page across reloads. |
| `setLoading` | `(loading: boolean) => void` | **Required** | State setter for parent loading indicator. |
| `itemsPerPage` | `number` | `20` | Number of items requested per page. |
| `compactThreshold` | `number` | `5` | Page count threshold before collapsing into ellipsis and showing jump input. |
| `pageQueryParam` | `string` | `"page"` | Query param name for page number. |
| `itemsPerPageQueryParam` | `string` | `"limit"` | Query param name for page size. |
| `allowCache` | `boolean` | `false` | If `false`, appends `&t=${Date.now()}` to bypass caching. |
| `onSuccess` | `(() => void) \| null` | `null` | Callback invoked after a page loads successfully. |
| `setTotal` | `((total: number) => void) \| null` | `null` | Callback receiving total item count from `pagination.total` or `resData.total`. |
| `refresh` | `any` | `null` | Dependency value; changing it triggers a re-fetch. |
| `showInput` | `boolean` | `true` | Shows/hides the page-jump number input when `totalPages >= compactThreshold`. |

---

## 4. `ResponsiveNavBar`

**Import:** `import ResponsiveNavBar from "@/components/custom/shared/ResponsiveNavBar";`

Renders a responsive navigation layout: fixed desktop sidebar, mobile top header, slide-out mobile drawer (RTL-aware), and mobile bottom bar, with built-in `LanguageSwitcher`, settings link, user role card, and logout action.

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `navItems` | `Array<{ label: string, route: string, icon: string }>` | Translated default items | Navigation links with Lucide icon names. |
| `roleTitle` | `string` | Translated default role | Display title shown in the user info card. |
| `mobileItemCount` | `number` | `4` | Maximum number of nav items shown in the mobile bottom bar. |

---

## 5. `SortSelect`

**Import:** `import SortSelect from "@/components/custom/shared/SortSelect";`

Generic sort dropdown that appends `?sortby=<value>` to a list endpoint (omitting `sortby` when `null` so the backend defaults to sorting by `id`).

| Prop | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `endPoint` | `string` | **Required** | Base API endpoint (may already contain other query params). |
| `options` | `Array<{ label: string, value: string }>` | `[]` | Translated label/value pairs for sortable fields. |
| `onEndpointChange` | `(nextEndPoint: string) => void` | **Required** | Callback receiving the updated endpoint with or without `sortby`. |
| `defaultValue` | `string \| null` | `null` | Initial sort field (`null` = default sort by `id`). |
| `className` | `string` | `""` | Extra CSS classes for the wrapper. |
