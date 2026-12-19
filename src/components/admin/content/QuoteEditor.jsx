"use client";

import Image from "next/image";
import { Info, User, Quote } from "lucide-react";
import AdminImageUpload from "./AdminImageUpload";

/**
 * 9. Philosophy Quote Editor
 * Full-width 2-column layout:
 * - Left: Quote input + segmented attribution mode toggle + optional guest fields
 * - Right (sticky on desktop): Live quote highlight preview
 */
export default function QuoteEditor({ data = {}, onChange }) {
  const quote = data || {};
  const isSelf = quote.type !== "testimonial";

  const updateField = (field, value) => {
    onChange({ ...quote, [field]: value });
  };

  const formattedQuote = quote.quote?.trim()
    ? quote.quote.trim().startsWith("“") || quote.quote.trim().startsWith('"')
      ? quote.quote.trim()
      : `“${quote.quote.trim()}”`
    : "“Your quote statement will appear here.”";

  const guestSubtitle = [quote.role, quote.company].filter(Boolean).join(" · ");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* ── Left Column: Editor Controls ── */}
      <div className="lg:col-span-7">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-5">
          <h3 className="text-sm font-semibold text-white">
            Philosophy Quote Highlight
          </h3>

          <div>
            <label className="block text-[11px] font-medium text-white/75 mb-1.5">
              Quote Statement
            </label>
            <textarea
              rows={4}
              value={quote.quote || ""}
              onChange={(e) => updateField("quote", e.target.value)}
              placeholder="Write your creative philosophy or a standout client quote..."
              className="w-full px-3 py-2.5 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition resize-y leading-relaxed"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-[11px] font-medium text-white/75">
              Attribution Mode
            </label>
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#0e0e10] border border-[#222226] gap-1">
              <button
                type="button"
                onClick={() => updateField("type", "self")}
                aria-pressed={isSelf}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  isSelf
                    ? "bg-[#222227] text-white border border-[#34343c] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_6px_rgba(0,0,0,0.45)]"
                    : "text-white/55 border border-transparent hover:text-white/85"
                }`}
              >
                <User size={13} />
                <span>Self Statement</span>
              </button>
              <button
                type="button"
                onClick={() => updateField("type", "testimonial")}
                aria-pressed={!isSelf}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer ${
                  !isSelf
                    ? "bg-[#222227] text-white border border-[#34343c] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_2px_6px_rgba(0,0,0,0.45)]"
                    : "text-white/55 border border-transparent hover:text-white/85"
                }`}
              >
                <Quote size={13} />
                <span>Guest / Client</span>
              </button>
            </div>
          </div>

          {isSelf ? (
            <div className="p-3.5 rounded-xl bg-[#0e0e10] border border-[#222226] flex items-start gap-2.5 text-xs text-white/55">
              <Info size={15} className="text-white/45 shrink-0 mt-0.5" />
              <span>
                Automatically reuses your name, role, and avatar from{" "}
                <strong className="text-white/80 font-medium">
                  Profile &amp; Identity
                </strong>
                .
              </span>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-[#0e0e10] border border-[#222226] space-y-4">
              <h4 className="text-xs font-semibold text-white/80">
                Custom Guest Attribution
              </h4>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-medium text-white/65 mb-1">
                    Author Name
                  </label>
                  <input
                    type="text"
                    value={quote.author || ""}
                    onChange={(e) => updateField("author", e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-white/65 mb-1">
                    Role / Title
                  </label>
                  <input
                    type="text"
                    value={quote.role || ""}
                    onChange={(e) => updateField("role", e.target.value)}
                    placeholder="e.g. Producer"
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-white/65 mb-1">
                    Company
                  </label>
                  <input
                    type="text"
                    value={quote.company || ""}
                    onChange={(e) => updateField("company", e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-white/5">
                <AdminImageUpload
                  value={quote.avatar || ""}
                  onChange={(url) => updateField("avatar", url)}
                  section="quote"
                  label="Guest Avatar (Optional)"
                  aspect="square"
                />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Right Column: Live Quote Highlight Preview (sticky on desktop) ── */}
      <div className="lg:col-span-5 lg:sticky lg:top-6 self-start">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-3">
          <span className="block text-[10px] font-mono uppercase tracking-wider text-white/40">
            Live Preview
          </span>

          <div className="p-6 rounded-2xl bg-[#0e0e10] border border-[#222226] flex flex-col items-center text-center gap-5">
            <blockquote
              className={`font-sans text-base sm:text-[1.1rem] leading-relaxed tracking-tight ${
                quote.quote?.trim() ? "text-white/80" : "text-white/30 italic"
              }`}
            >
              {formattedQuote}
            </blockquote>

            {isSelf ? (
              <div className="text-[11px] text-white/45 px-3 py-1.5 rounded-full bg-[#1a1a1e] border border-[#2b2b30]">
                Attributed to your Profile &amp; Identity
              </div>
            ) : (
              <div className="flex items-center gap-3 text-left">
                {quote.avatar && (
                  <div className="relative w-9 h-9 rounded-full overflow-hidden border border-white/10 shrink-0 bg-[#1a1a1e]">
                    <Image
                      src={quote.avatar}
                      alt=""
                      fill
                      sizes="36px"
                      className="object-cover"
                      unoptimized={quote.avatar.startsWith("http")}
                    />
                  </div>
                )}
                <div>
                  <div className="text-xs font-semibold text-white/85">
                    {quote.author || "Guest Author"}
                  </div>
                  {guestSubtitle && (
                    <div className="text-[11px] text-white/45">
                      {guestSubtitle}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
