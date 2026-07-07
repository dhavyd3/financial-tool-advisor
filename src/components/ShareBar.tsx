"use client";

import { useEffect, useState } from "react";
import {
  nativeShare,
  platformShareUrl,
  type SharePlatform,
} from "@/lib/share";

const PLATFORMS: { id: SharePlatform; label: string; color: string }[] = [
  { id: "whatsapp", label: "WhatsApp", color: "#25D366" },
  { id: "telegram", label: "Telegram", color: "#2AABEE" },
  { id: "facebook", label: "Facebook", color: "#4267B2" },
  { id: "x", label: "X", color: "#E7E7EA" },
];

export function ShareBar({
  url,
  text,
  title,
}: {
  url: string;
  text: string;
  title: string;
}) {
  const [canNative, setCanNative] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCanNative(
      typeof navigator !== "undefined" && typeof navigator.share === "function",
    );
  }, []);

  const openPlatform = (p: SharePlatform) => {
    window.open(platformShareUrl(p, { text, url }), "_blank", "noopener,noreferrer");
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* ignore */
    }
  };

  return (
    <div>
      {canNative && (
        <button
          type="button"
          onClick={() => nativeShare({ title, text, url })}
          className="btn-gold mb-3 w-full"
        >
          Share my Report Card
        </button>
      )}

      <div className="grid grid-cols-4 gap-2">
        {PLATFORMS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => openPlatform(p.id)}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-hairline bg-white/[0.04] py-3 text-[11px] text-muted transition hover:bg-white/[0.08]"
          >
            <span
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: p.color }}
            />
            {p.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={copy}
        className="mt-2 w-full rounded-2xl border border-hairline bg-white/[0.04] py-2.5 text-sm text-ink transition hover:bg-white/[0.08]"
      >
        {copied ? "Link copied ✓" : "Copy link"}
      </button>

      <p className="mt-3 text-center text-[11px] leading-relaxed text-muted">
        Tapping a platform opens it with your message ready — you choose who to
        send it to. We never auto-send or access your contacts.
      </p>
    </div>
  );
}
