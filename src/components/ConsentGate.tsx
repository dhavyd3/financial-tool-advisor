"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { GlassPanel } from "@/components/GlassPanel";

/**
 * Consent checkpoint shown BEFORE any personal data is stored (Uganda Data
 * Protection & Privacy Act, 2019): explicit opt-in + a short notice with a link
 * to the full privacy page. The quiz cannot start until this is accepted.
 */
export function ConsentGate({ onAccept }: { onAccept: () => void }) {
  const [checked, setChecked] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-auto w-full max-w-md py-10 md:max-w-lg"
    >
      <GlassPanel strong className="p-6">
        <h2 className="font-display text-xl font-semibold">
          Before we start — your data
        </h2>
        <p className="mt-3 text-[14px] leading-relaxed text-muted">
          WealthConnect stores your answers and score only to show your report
          and let you share it. We ask for your consent first, as required by
          Uganda&apos;s Data Protection &amp; Privacy Act (2019). We never sell
          your data, and there&apos;s no sign-up.
        </p>

        <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border border-hairline bg-white/[0.03] p-4">
          <input
            type="checkbox"
            checked={checked}
            onChange={(e) => setChecked(e.target.checked)}
            className="mt-0.5 h-5 w-5 shrink-0 accent-violet"
          />
          <span className="text-[14px] leading-relaxed text-ink">
            I consent to WealthConnect storing my answers to generate my
            Financial Health report.
          </span>
        </label>

        <button
          type="button"
          disabled={!checked}
          onClick={onAccept}
          className="btn-gold mt-5 w-full disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          Start my check →
        </button>

        <p className="mt-4 text-center text-xs text-muted">
          Read the full{" "}
          <Link href="/privacy" className="text-violet-soft underline">
            privacy notice
          </Link>
          .
        </p>
      </GlassPanel>
    </motion.div>
  );
}
