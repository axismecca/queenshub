"use client";

import { useEffect, useState } from "react";

export default function CopyLink({ label = "Copy link to this district" }: { label?: string }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(() => setCopied(false), 2400);
    return () => clearTimeout(timer);
  }, [copied]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
    } catch {
      // Clipboard access is denied over plain HTTP and in some embedded browsers.
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="btn btn--sm w-full justify-center"
    >
      {copied ? "✓ Copied" : label}
    </button>
  );
}
