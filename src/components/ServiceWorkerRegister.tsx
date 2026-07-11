"use client";

import { useEffect } from "react";

/**
 * Registers the app-shell service worker so the PWA is installable + offline-ish
 * — but ONLY in production. In development the SW's cache-first handling of
 * static assets serves stale JS chunks after a recompile (dev chunk names are
 * stable but their module IDs change), which crashes the app with
 * "__webpack_modules__[moduleId] is not a function". So in dev we instead
 * unregister any existing worker and clear its caches, letting devices that
 * already cached a broken dev shell self-heal on their next visit.
 */
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) {
      return;
    }

    if (process.env.NODE_ENV !== "production") {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((r) => r.unregister()))
        .catch(() => {});
      if (typeof caches !== "undefined") {
        caches
          .keys()
          .then((keys) => keys.forEach((k) => caches.delete(k)))
          .catch(() => {});
      }
      return;
    }

    const register = () => {
      navigator.serviceWorker.register("/sw.js").catch(() => {
        /* SW is a progressive enhancement; ignore failures. */
      });
    };
    if (document.readyState === "complete") register();
    else window.addEventListener("load", register, { once: true });
  }, []);

  return null;
}
