"use client";

import Image from "next/image";
import { Plus, Trash2, Star, Info } from "lucide-react";
import { formatClientCount } from "@/lib/formatClientCount";
import AdminImageUpload from "./AdminImageUpload";

const HARDCODED_AVATARS = [
  "/avatars/avatar1.jpg",
  "/avatars/avatar2.jpg",
  "/avatars/avatar3.jpg",
  "/avatars/avatar4.jpg",
  "/avatars/avatar5.jpg",
];

/**
 * 7. Social Proof & Brand Logos Editor
 * Full-width 2-column layout:
 * - Left (sticky on desktop): Summary Metrics + live Social Proof badge preview
 * - Right (natural scroll): Client Brand Logos grid
 */
export default function SocialProofEditor({ data = {}, onChange }) {
  const content = data || {};
  const clientBrandLogos = Array.isArray(content.clientBrandLogos)
    ? content.clientBrandLogos
    : [];

  const handleChange = (field, value) => {
    onChange({
      ...content,
      [field]: value,
    });
  };

  const handleAddLogo = () => {
    onChange({
      ...content,
      clientBrandLogos: [...clientBrandLogos, { src: "", alt: "" }],
    });
  };

  const handleUpdateLogo = (index, field, value) => {
    const next = [...clientBrandLogos];
    next[index] = {
      ...next[index],
      [field]: value,
    };
    onChange({
      ...content,
      clientBrandLogos: next,
    });
  };

  const handleRemoveLogo = (index) => {
    onChange({
      ...content,
      clientBrandLogos: clientBrandLogos.filter((_, i) => i !== index),
    });
  };

  const previewRating = content.rating || 5;
  const previewLabel = formatClientCount(content.satisfiedClients || "20+");

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* ── Left Column: Summary Metrics & Live Badge Preview (sticky on desktop) ── */}
      <div className="lg:col-span-4 lg:sticky lg:top-6 self-start space-y-5">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <h3 className="text-sm font-semibold text-white">Summary Badge</h3>

          {/* Live Social Proof Badge Preview */}
          <div className="p-3.5 rounded-xl bg-[#0e0e10] border border-[#222226] space-y-2">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
              Live Preview
            </span>
            <div className="flex items-center gap-3 pt-1">
              <div className="flex items-center -space-x-2">
                {HARDCODED_AVATARS.map((src, idx) => (
                  <div
                    key={src}
                    className="relative w-7 h-7 rounded-full overflow-hidden border-2 border-[#0e0e10] shrink-0"
                  >
                    <Image
                      src={src}
                      alt={`Client ${idx + 1}`}
                      fill
                      sizes="28px"
                      className="object-cover"
                    />
                  </div>
                ))}
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <div className="flex items-center gap-0.5 text-accent">
                  {[...Array(previewRating)].map((_, i) => (
                    <Star key={i} size={12} fill="currentColor" />
                  ))}
                </div>
                <span className="text-xs font-medium text-white/85 truncate">
                  {previewLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Satisfied Clients Count
              </label>
              <input
                type="text"
                value={content.satisfiedClients || ""}
                onChange={(e) =>
                  handleChange("satisfiedClients", e.target.value)
                }
                placeholder="e.g. 20+"
                className="w-full px-3 py-2 rounded-lg bg-[#111113] border border-[#2b2b30] text-white text-xs sm:text-sm focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
              />
            </div>

            <div>
              <label className="block text-[11px] font-medium text-white/75 mb-1.5">
                Star Rating (1 – 5)
              </label>
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() =>
                      handleChange(
                        "rating",
                        content.rating === star ? undefined : star
                      )
                    }
                    className={`p-1.5 rounded-md transition cursor-pointer ${
                      content.rating && content.rating >= star
                        ? "text-accent bg-[#e90c47]/10"
                        : "text-white/20 hover:text-white/45"
                    }`}
                  >
                    <Star
                      size={16}
                      fill={
                        content.rating && content.rating >= star
                          ? "currentColor"
                          : "none"
                      }
                    />
                  </button>
                ))}
                <span className="text-xs text-white/50 ml-1.5">
                  {content.rating ? `${content.rating} / 5` : "Default (5)"}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-[#222225] flex items-start gap-2 text-[11px] text-white/50">
            <Info size={14} className="text-white/40 shrink-0 mt-0.5" />
            <span>
              The 5-avatar stack is static in code (
              <code className="text-white/70 font-mono">
                /avatars/avatar1–5.jpg
              </code>
              ).
            </span>
          </div>
        </div>
      </div>

      {/* ── Right Column: Client Brand Logos Grid ── */}
      <div className="lg:col-span-8">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              Client Brand Logos ({clientBrandLogos.length})
            </h3>
            <button
              type="button"
              onClick={handleAddLogo}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add Brand Logo</span>
            </button>
          </div>

          {clientBrandLogos.length === 0 ? (
            <div className="py-10 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center">
              <p className="text-xs text-white/45">
                No client brand logos configured yet.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {clientBrandLogos.map((item, idx) => (
                <div
                  key={idx}
                  className="p-3.5 rounded-xl bg-[#0e0e10] border border-[#222226] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-white/80 truncate">
                      {item.alt || `Logo #${idx + 1}`}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRemoveLogo(idx)}
                      aria-label={`Delete logo ${item.alt || idx + 1}`}
                      className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-[#4c0519]/40 transition cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div>
                    <label className="block text-[11px] font-medium text-white/65 mb-1">
                      Brand Name / Alt Text
                    </label>
                    <input
                      type="text"
                      value={item.alt || ""}
                      onChange={(e) =>
                        handleUpdateLogo(idx, "alt", e.target.value)
                      }
                      placeholder="e.g. Acme Studio"
                      className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                    />
                  </div>

                  <div className="pt-2 border-t border-white/5">
                    <AdminImageUpload
                      value={item.src || ""}
                      onChange={(url) => handleUpdateLogo(idx, "src", url)}
                      section="social-proof"
                      label="Logo File"
                      description="Transparent PNG or SVG."
                      aspect="wide"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
