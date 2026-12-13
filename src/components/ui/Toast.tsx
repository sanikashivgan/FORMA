"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect } from "react";
import { useUIStore } from "@/store/ui";

export function Toast() {
  const toast = useUIStore((s) => s.toast);
  const dismiss = useUIStore((s) => s.dismissToast);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(dismiss, 2800);
    return () => window.clearTimeout(t);
  }, [toast, dismiss]);

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[100] flex justify-center px-4" role="status" aria-live="polite">
      <AnimatePresence>
        {toast ? (
          <motion.p key={toast.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: 0.2 }} className="pointer-events-auto max-w-sm rounded-full border border-line bg-surface2 px-5 py-2.5 text-sm font-medium shadow-lift">
            {toast.message}
          </motion.p>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
