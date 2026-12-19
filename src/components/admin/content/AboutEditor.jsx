"use client";

import { Plus, Trash2, Briefcase } from "lucide-react";
import AdminImageUpload from "./AdminImageUpload";

/**
 * 2. About Bio & Work History Editor
 * Full-width 2-column layout:
 * - Left (sticky on desktop): Digital Signature upload + compact Bio Story preview
 * - Right (natural scroll): Bio Story paragraphs + Work History timeline cards
 */
export default function AboutEditor({ data = {}, onChange }) {
  const about = data || {};
  const paragraphs = Array.isArray(about.paragraphs) ? about.paragraphs : [];
  const workHistory = Array.isArray(about.workHistory) ? about.workHistory : [];
  const signatureSrc =
    typeof about.signature === "string"
      ? about.signature
      : about.signature?.src || "";

  const handleAddParagraph = () => {
    onChange({
      ...about,
      paragraphs: [...paragraphs, ""],
    });
  };

  const handleUpdateParagraph = (index, value) => {
    const next = [...paragraphs];
    next[index] = value;
    onChange({
      ...about,
      paragraphs: next,
    });
  };

  const handleRemoveParagraph = (index) => {
    onChange({
      ...about,
      paragraphs: paragraphs.filter((_, i) => i !== index),
    });
  };

  const handleAddWorkHistory = () => {
    onChange({
      ...about,
      workHistory: [
        ...workHistory,
        { id: `wh-${Date.now()}`, company: "", role: "", period: "" },
      ],
    });
  };

  const handleUpdateWorkHistory = (index, field, value) => {
    const next = [...workHistory];
    next[index] = {
      ...next[index],
      [field]: value,
    };
    onChange({
      ...about,
      workHistory: next,
    });
  };

  const handleRemoveWorkHistory = (index) => {
    onChange({
      ...about,
      workHistory: workHistory.filter((_, i) => i !== index),
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* ── Left Column: Signature & Live Bio Preview (sticky on desktop) ── */}
      <div className="lg:col-span-4 lg:sticky lg:top-6 self-start space-y-5">
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <h3 className="text-sm font-semibold text-white">
            Digital Signature
          </h3>

          <AdminImageUpload
            value={signatureSrc}
            onChange={(url) => onChange({ ...about, signature: url })}
            section="about"
            label=""
            description="Red handwritten signature PNG with transparent background."
            aspect="signature"
          />

          {/* Compact Live About Preview */}
          <div className="pt-4 border-t border-[#222225] space-y-2.5">
            <span className="text-[10px] font-mono uppercase tracking-wider text-white/40">
              Section Preview
            </span>
            <div className="p-3.5 rounded-xl bg-[#0e0e10] border border-[#222226] space-y-2.5">
              {paragraphs.some((p) => p?.trim()) ? (
                <div className="space-y-2">
                  {paragraphs
                    .filter((p) => p?.trim())
                    .slice(0, 2)
                    .map((p, idx) => (
                      <p
                        key={idx}
                        className="text-[11px] leading-relaxed text-white/65 line-clamp-3"
                      >
                        {p}
                      </p>
                    ))}
                  {paragraphs.filter((p) => p?.trim()).length > 2 && (
                    <p className="text-[10px] text-white/35">
                      +{paragraphs.filter((p) => p?.trim()).length - 2} more paragraph(s)
                    </p>
                  )}
                </div>
              ) : (
                <p className="text-[11px] text-white/35 italic">
                  Add a bio paragraph to preview it here.
                </p>
              )}

              {signatureSrc && (
                <div className="pt-2 border-t border-white/5">
                  <img
                    src={signatureSrc}
                    alt="Signature preview"
                    className="h-9 w-auto object-contain"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── Right Column: Bio Paragraphs & Work History ── */}
      <div className="lg:col-span-8 space-y-5">
        {/* Story Paragraphs */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              Bio Story Paragraphs ({paragraphs.length})
            </h3>
            <button
              type="button"
              onClick={handleAddParagraph}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add Paragraph</span>
            </button>
          </div>

          {paragraphs.length === 0 ? (
            <div className="py-6 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center">
              <p className="text-xs text-white/45">
                No bio paragraphs configured yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paragraphs.map((para, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-2.5 p-3 rounded-xl bg-[#0e0e10] border border-[#222226]"
                >
                  <span className="mt-1 px-1.5 py-0.5 rounded bg-[#1a1a1e] border border-[#2b2b30] font-mono text-[10px] text-white/50 shrink-0">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <textarea
                    rows={3}
                    value={para || ""}
                    onChange={(e) => handleUpdateParagraph(idx, e.target.value)}
                    placeholder="Write a paragraph about your background and craft..."
                    className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs sm:text-[13px] focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition leading-relaxed resize-y"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveParagraph(idx)}
                    aria-label={`Delete paragraph ${idx + 1}`}
                    className="p-2 rounded-lg text-white/40 hover:text-red-400 hover:bg-[#4c0519]/40 transition cursor-pointer shrink-0"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Work History Milestones */}
        <div className="p-4 sm:p-5 rounded-xl bg-[#141416] border border-[#222225] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold text-white">
              Work History ({workHistory.length})
            </h3>
            <button
              type="button"
              onClick={handleAddWorkHistory}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#e90c47]/15 hover:bg-[#e90c47]/25 border border-[#e90c47]/30 text-[#ff4d7c] text-xs font-semibold transition cursor-pointer"
            >
              <Plus size={13} />
              <span>Add Experience</span>
            </button>
          </div>

          {workHistory.length === 0 ? (
            <div className="py-6 px-4 rounded-xl border border-dashed border-[#2b2b30] text-center">
              <p className="text-xs text-white/45">
                No work history entries configured yet.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {workHistory.map((item, idx) => (
                <div
                  key={item.id || idx}
                  className="p-3.5 rounded-xl bg-[#0e0e10] border border-[#222226] space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-6 h-6 rounded-md bg-[#1a1a1e] border border-[#2b2b30] flex items-center justify-center text-white/50 shrink-0">
                        <Briefcase size={12} />
                      </span>
                      <span className="text-xs font-medium text-white/80 truncate">
                        {item.company || item.role
                          ? [item.role, item.company]
                              .filter(Boolean)
                              .join(" · ")
                          : `Experience #${idx + 1}`}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveWorkHistory(idx)}
                      aria-label={`Delete experience ${idx + 1}`}
                      className="p-1.5 rounded-lg text-white/40 hover:text-red-400 hover:bg-[#4c0519]/40 transition cursor-pointer shrink-0"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-[11px] font-medium text-white/65 mb-1">
                        Company / Org
                      </label>
                      <input
                        type="text"
                        value={item.company || ""}
                        onChange={(e) =>
                          handleUpdateWorkHistory(
                            idx,
                            "company",
                            e.target.value
                          )
                        }
                        placeholder="e.g. Studio Name"
                        className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-white/65 mb-1">
                        Role / Position
                      </label>
                      <input
                        type="text"
                        value={item.role || ""}
                        onChange={(e) =>
                          handleUpdateWorkHistory(idx, "role", e.target.value)
                        }
                        placeholder="e.g. Lead Editor"
                        className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-medium text-white/65 mb-1">
                        Duration / Period
                      </label>
                      <input
                        type="text"
                        value={item.period || ""}
                        onChange={(e) =>
                          handleUpdateWorkHistory(idx, "period", e.target.value)
                        }
                        placeholder="e.g. 2023 – Present"
                        className="w-full px-3 py-2 rounded-lg bg-[#141416] border border-[#2b2b30] text-white text-xs focus:outline-none focus:border-[#e90c47] placeholder:text-white/25 transition"
                      />
                    </div>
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
