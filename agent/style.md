# Style & Design System Guide

> **Mandatory Rule for Agents:** Never hardcode hex/RGB colors or Tailwind palette classes (such as `bg-blue-600`, `text-gray-900`, `border-zinc-200`). Always use the semantic CSS/Tailwind tokens defined in `src/app/globals.css`.

## 1. Color Tokens (`src/app/globals.css`)

All theme colors are defined as semantic CSS variables in `:root` and mapped in `@theme inline` so changing `src/app/globals.css` updates the entire application.

| Token (Tailwind class) | CSS Variable | Where to Use |
| :--- | :--- | :--- |
| `bg-primary` / `text-primary` | `--primary` | Primary CTAs (submit buttons, main action buttons), active navigation items, active pagination page, brand icon badges. |
| `hover:bg-primary-hover` | `--primary-hover` | Hover state for primary buttons and interactive primary elements. |
| `text-primary-foreground` | `--primary-foreground` | Text and icons placed **on top of** `bg-primary` (guarantees contrast regardless of what `--primary` is set to). |
| `bg-secondary` / `text-secondary` | `--secondary` | Secondary actions, brand/header links, secondary badges, and supporting UI emphasis. |
| `hover:bg-secondary-hover` / `hover:text-secondary-hover` | `--secondary-hover` | Hover state for secondary buttons and links. |
| `text-secondary-foreground` | `--secondary-foreground` | Text and icons placed **on top of** `bg-secondary`. |
| `bg-accent` / `text-accent` | `--accent` | Highlights, notification dots/pills, promotional or attention-drawing accents. |
| `text-accent-foreground` | `--accent-foreground` | Text and icons placed **on top of** `bg-accent`. |
| `bg-background` | `--background` | Page-level canvas / outer viewport background (`<body>` and `<main>`). |
| `bg-surface` | `--surface` | Cards, modals, drawers, sidebars, dropdowns, and elevated content containers. |
| `bg-surface-muted` | `--surface-muted` | Form inputs, subtle container backgrounds, inactive segmented controls, user info cards, and table headers. |
| `text-foreground` | `--foreground` | Primary headings, body copy, active tab labels, and primary input text. |
| `text-muted-foreground` | `--muted-foreground` | Subtitles, form labels, placeholders, helper text, inactive nav items, and metadata. |
| `border-border` | `--border` | Card borders, input borders, dividers, sidebar/header edges. |
| `focus:border-ring` / `focus:ring-ring` | `--ring` | Focus outlines and focus rings on inputs, buttons, and interactive controls. |
| `text-success` / `bg-success` | `--success` | Online/connected status dots, completed/delivered states, positive confirmations. |
| `text-warning` / `bg-warning` | `--warning` | Warning banners, pending/attention states, `ConfirmButton` `warning` variant. |
| `text-danger` / `bg-danger` | `--danger` | Error messages, destructive action triggers (delete, logout), `ConfirmButton` `danger` variant. |
| `bg-danger-surface` | `--danger-surface` | Background for error alert boxes and destructive hover states. |

## 2. Typography & RTL

- **Latin (`fr`):** `Plus Jakarta Sans` (`--font-latin`), automatically applied when `dir="ltr"`.
- **Arabic (`ar`):** `Cairo` (`--font-arabic`), automatically applied when `dir="rtl"`.
- **Logical CSS Properties:** Always use RTL-safe logical utilities (`ps-*`, `pe-*`, `ms-*`, `me-*`, `start-0`, `end-0`, `border-e`, `text-start`) instead of `left`/`right` (`pl-*`, `pr-*`, `ml-*`, `mr-*`, `left-0`, `right-0`).
