"use client";

import { useState, useRef, useEffect } from "react";
import { Info, Loader2 } from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "motion/react";

/**
 * Compact left-to-right rail visibility toggle with accessible (i) tooltip.
 * Works with hover/focus on desktop and tap/click on mobile.
 */
export default function RailVisibilityToggle({
  id,
  label = "Rail",
  tooltip,
  checked,
  loading = false,
  onChange,
}) {
  const [showTooltip, setShowTooltip] = useState(false);
  const tooltipRef = useRef(null);
  const shouldReduceMotion = useReducedMotion();

  useEffect(() => {
    if (!showTooltip) return;
    const handleOutside = (e) => {
      if (tooltipRef.current && !tooltipRef.current.contains(e.target)) {
        setShowTooltip(false);
      }
    };
    document.addEventListener("pointerdown", handleOutside);
    return () => document.removeEventListener("pointerdown", handleOutside);
  }, [showTooltip]);

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1a1a1e] border border-[#2b2b30] shrink-0">
      <div
        ref={tooltipRef}
        className="relative inline-flex items-center gap-1"
        onMouseEnter={() => setShowTooltip(true)}
        onMouseLeave={() => setShowTooltip(false)}
      >
        <label
          htmlFor={id}
          className="text-xs font-medium text-white/85 select-none cursor-pointer"
        >
          {label}
        </label>

        <button
          type="button"
          onClick={() => setShowTooltip((prev) => !prev)}
          onFocus={() => setShowTooltip(true)}
          onBlur={() => setShowTooltip(false)}
          aria-label={tooltip}
          aria-expanded={showTooltip}
          className="p-0.5 rounded-full text-white/45 hover:text-white/90 focus:text-white/90 focus:outline-hidden transition cursor-pointer"
        >
          <Info size={13} />
        </button>

        <AnimatePresence>
          {showTooltip && (
            <motion.div
              role="tooltip"
              initial={
                shouldReduceMotion
                  ? { opacity: 1 }
                  : { opacity: 0, y: 4, scale: 0.97 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                shouldReduceMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 4, scale: 0.97 }
              }
              transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
              className="absolute right-0 sm:left-1/2 sm:-translate-x-1/2 sm:right-auto top-full mt-2 w-60 p-2.5 rounded-lg bg-[#18181a] border border-[#333338] text-[11px] leading-relaxed text-[#d1d1d6] z-30 pointer-events-none"
              style={{
                boxShadow:
                  "0 12px 28px -4px rgba(0, 0, 0, 0.8), 0 0 0 1px #262628",
              }}
            >
              {tooltip}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={`Toggle ${label}`}
        disabled={loading}
        onClick={onChange}
        className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-hidden focus:ring-1 focus:ring-[#e90c47]/50 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed ${
          checked ? "bg-[#e90c47]" : "bg-[#2b2b30]"
        }`}
      >
        <span
          className={`pointer-events-none inline-block h-3.5 w-3.5 rounded-full bg-white shadow-sm transform transition-transform duration-200 ${
            checked ? "translate-x-[19px]" : "translate-x-[3px]"
          }`}
        />
      </button>

      {loading && (
        <Loader2 size={12} className="animate-spin text-white/60 shrink-0" />
      )}
    </div>
  );
}

