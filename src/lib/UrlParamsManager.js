// @/lib/UrlParamsManager.js
"use client";

import { useCallback, useMemo, useRef } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";

/**
 * UrlParamsManager
 * Generic wrapper around the current URL's query string.
 * Every write method clones the CURRENT params first, so setting/removing
 * one key never touches the others (fixes the "?invoiceId=X" overwrite bug).
 *
 * Usage (see useUrlParams hook below for the React-friendly version):
 *   const params = new UrlParamsManager(searchParams, pathname, router);
 *   params.get("invoiceId");           // read
 *   params.set("invoiceId", id);       // insert/edit (kept if truthy)
 *   params.remove("invoiceId");        // delete
 */
export class UrlParamsManager {
  constructor(searchParams, pathname, router, { replace = true } = {}) {
    this.searchParams = searchParams;
    this.pathname = pathname;
    this.router = router;
    this.replace = replace;
  }

  // ── Read ──────────────────────────────────────────────────────────────
  get(name) {
    return this.searchParams.get(name);
  }

  has(name) {
    return this.searchParams.has(name);
  }

  getAll(name) {
    return this.searchParams.getAll(name);
  }

  // ── Write: single key ─────────────────────────────────────────────────
  // Setting to null/undefined/"" removes the key instead of writing an
  // empty param — handy for "clear this filter" callers.
  set(name, value) {
    const params = new URLSearchParams(this.searchParams.toString());
    if (value === null || value === undefined || value === "") {
      params.delete(name);
    } else {
      params.set(name, value);
    }
    this._apply(params);
    return this;
  }

  // ── Write: many keys at once (one URL update instead of several) ──────
  setMany(entries) {
    const params = new URLSearchParams(this.searchParams.toString());
    Object.entries(entries).forEach(([name, value]) => {
      if (value === null || value === undefined || value === "") {
        params.delete(name);
      } else {
        params.set(name, value);
      }
    });
    this._apply(params);
    return this;
  }

  // ── Remove ──────────────────────────────────────────────────────────────
  remove(name) {
    const params = new URLSearchParams(this.searchParams.toString());
    params.delete(name);
    this._apply(params);
    return this;
  }

  removeMany(names) {
    const params = new URLSearchParams(this.searchParams.toString());
    names.forEach((name) => params.delete(name));
    this._apply(params);
    return this;
  }

  clear() {
    this._apply(new URLSearchParams());
    return this;
  }

  // ── Internal: push the built params to the URL ─────────────────────────
  _apply(params) {
    console.log("_apply called");
    
    const qs = params.toString();
    const url = `${this.pathname}${qs ? `?${qs}` : ""}`;
    if (this.replace) {
      this.router.replace(url);
    } else {
      this.router.push(url);
    }
  }
}

/**
 * useUrlParams
 * React hook wiring UrlParamsManager to the current route automatically.
 * Pass { replace: false } if you want push() instead of replace() (adds a
 * new history entry — useful when the change should be back-button-able).
 */
export function useUrlParams({ replace = true } = {}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // ✅ Use refs to always have access to latest values (avoid stale closures)
  const routerRef = useRef(router);
  const pathnameRef = useRef(pathname);
  const searchParamsRef = useRef(searchParams);

  // Keep refs updated on every render
  routerRef.current = router;
  pathnameRef.current = pathname;
  searchParamsRef.current = searchParams;

  // ✅ Create a stable callback that reads from refs (always fresh!)
  const getUrlParamsManager = useCallback(() => {
    return new UrlParamsManager(
      searchParamsRef.current,
      pathnameRef.current,
      routerRef.current,
      { replace }
    );
  }, [replace]); // Only recreate when replace option changes

  return getUrlParamsManager();
}