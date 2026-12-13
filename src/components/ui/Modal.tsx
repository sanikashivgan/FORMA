"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import type { ReactNode } from "react";
import { useDialog } from "@/hooks/useDialog";
import { cn } from "@/lib/cn";

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  /** `sheet` renders as a bottom sheet on small screens. */
  className?: string;
}

function ModalPanel({ onClose, title, children, className }: Omit<ModalProps, "open">) {
  const ref = useDialog<HTMLDivElement>(true, onClose);
  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <motion.div aria-hidden="true" className="absolute inset-0 bg-black/70" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }} onClick={onClose} />
      <motion.div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={cn("relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl border border-line bg-surface shadow-lift outline-none sm:max-w-4xl sm:rounded-3xl", className)}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 24 }}
        transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
      >
        <button type="button" onClick={onClose} aria-label={`Close ${title}`} className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full bg-bg/70 text-muted transition-colors hover:text-ink">
          <X className="size-5" aria-hidden="true" />
        </button>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
      </motion.div>
    </div>
  );
}

export function Modal({ open, ...rest }: ModalProps) {
  return <AnimatePresence>{open ? <ModalPanel key="modal" {...rest} /> : null}</AnimatePresence>;
}
