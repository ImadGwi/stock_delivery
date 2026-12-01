# Toast (Sonner) Usage Rules

> **Mandatory Rule for Agents:** Always use Sonner (`@/components/ui/sonner` + `toast` from `"sonner"`) for asynchronous action feedback (create, update, delete). Do NOT build custom toast banners or alerts for mutations.

## 1. Setup

`<Toaster richColors position="top-center" />` is mounted once in `src/app/[lang]/layout.jsx`.

## 2. Standard Mutation Pattern (Loading -> Dismiss -> Success / Error)

Always show a loading toast when a mutation starts, store its `toastId`, explicitly call `toast.dismiss(toastId)` when the response arrives, and then display a short-lived `toast.success(...)` or `toast.error(...)`.

```js
import { toast } from "sonner";

const toastId = toast.loading(t("toast.updating"));
try {
  await updateInvoice(invoiceId, payload);
  toast.dismiss(toastId);
  toast.success(t("updateSuccess"));
} catch (err) {
  toast.dismiss(toastId);
  toast.error(err?.response?.data?.message || err?.message || t("errors.generic"));
}
```

## 3. Rules

- **Always store `toastId`:** `const toastId = toast.loading(...)`.
- **Always dismiss on settle:** Call `toast.dismiss(toastId)` in both `try` (after `await`) and `catch` before showing the result toast.
- **No `toast.promise()`:** Use explicit `toast.loading` + `toast.dismiss` + `toast.success`/`toast.error` so error extraction from `err?.response?.data?.message` works reliably with i18n messages.
- **Translated messages:** All toast strings must come from `next-intl` (`fr.json` / `ar.json`).
